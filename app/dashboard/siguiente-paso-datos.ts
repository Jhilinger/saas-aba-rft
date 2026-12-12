import type { createClient } from '@/utils/supabase/server'
import { siguientesPasos, type BloquePaso, type DatosPaso, type DominioPaso, type Forma, type Paso } from './siguiente-paso'
import { secuenciaDelGrupo } from './secuencia-rft'
import { grupoCerrado, gruposDeAbstraccion } from './tomar-datos/rft/[programaId]/relaciones-rft'
import { coerceNivelRft } from './niveles-rft'
import { faseDeNivel, leerActividadConceptos } from './conceptos'
import { leerSinError } from './sin-error'
import { claveTemporal, ordenMencion } from './claves-temporales'
import { etiquetaClave } from './etiqueta-clave'

type Supabase = Awaited<ReturnType<typeof createClient>>

const AVISO_PUNTOS = 20
const AVISO_MINIMO = 5

type Cuenta = { aciertos: number; total: number }
const pct = (c: Cuenta) => (c.aciertos / c.total) * 100

// Una cuenta por etiqueta; devuelve la etiqueta que queda ≥20 puntos por debajo de otra
function claveBaja(filas: { etiqueta: string; correcto: boolean }[]): string | null {
  const cuentas = new Map<string, Cuenta>()
  for (const f of filas) {
    const c = cuentas.get(f.etiqueta) ?? { aciertos: 0, total: 0 }
    c.total++
    if (f.correcto) c.aciertos++
    cuentas.set(f.etiqueta, c)
  }
  const fiables = [...cuentas.entries()].filter(([, c]) => c.total >= AVISO_MINIMO).sort(([, a], [, b]) => pct(a) - pct(b))
  if (fiables.length < 2) return null
  return pct(fiables.at(-1)![1]) - pct(fiables[0][1]) >= AVISO_PUNTOS ? fiables[0][0] : null
}

// Siguientes pasos de un programa RFT del alumno, calculados con sus datos

// Programas «Abstraer Claves Relacionales…» (nivel 3), por id y no por nombre: el nombre
// cambia con el idioma
const PROGRAMAS_ABSTRAER_CLAVES = new Set([
  'cfff1375-643f-4040-a754-565ab5d073f1', // causales
  '7cd75954-92aa-4da9-955f-99e3f1572f67', // analogía
  '1e1b60a2-ffe0-40e4-9a3a-045447a76347', // clasificación
  'd6680743-c869-464d-8097-945f18a94b56', // comparación
  '70054cb6-74a5-49ce-9703-904f80ca5a6d', // distinción
  '9c613ddf-41d1-471b-8608-881d385185b9', // oposición
  'a57b144a-4652-4d27-9854-5e160dba9c5b', // espaciales
  '444372a0-e02b-4406-b577-c468f7f60e65', // temporales
])

export async function cargarSiguientesPasos(supabase: Supabase, programaAlumnoId: string): Promise<Paso[]> {
  const { data: programa } = await supabase
    .from('programas_alumno')
    .select('id, alumno_id, nivel_rft, secuencia_rft, porcentaje_dominio, sin_error, actividad_tablet, programa_base_id, programas_base(nombre, tipo_relacion, dominio_id, orden, dominios_curriculo(nivel, numero))')
    .eq('id', programaAlumnoId)
    .single()
  if (!programa) return []

  const actividad = leerActividadConceptos(programa.actividad_tablet)
  const base = programa.programas_base
  const temporal = base?.tipo_relacion === 'temporal' && !actividad

  const [{ data: clases }, { data: bloques }, { data: dominio }, { data: requisitos }, { data: anteriores }] = await Promise.all([
    supabase.from('clases_rft').select('grupo, estimulos_rft(posicion)').eq('programa_alumno_id', programaAlumnoId),
    supabase
      .from('bloques_ensayo_rft')
      .select('fecha, fase, grupo, posicion_origen, posicion_destino, forma_respuesta, porcentaje, apoyo_visual, ensayos_rft_detalle(correcto, ayuda, tipo_ensayo, pregunta, generado)')
      .eq('programa_alumno_id', programaAlumnoId)
      .order('fecha', { ascending: true })
      .limit(500),
    supabase
      .from('dominio_rft_fases')
      .select('grupo, fase, posicion_origen, posicion_destino, forma_respuesta, dominado, via_entrenamiento')
      .eq('programa_alumno_id', programaAlumnoId),
    programa.programa_base_id
      ? supabase.from('requisitos_programa').select('requisito_id, programas_base!requisitos_programa_requisito_id_fkey(nombre)').eq('programa_base_id', programa.programa_base_id)
      : Promise.resolve({ data: [] as { requisito_id: string; programas_base: { nombre: string } | null }[] }),
    base?.dominio_id != null && base.orden != null
      ? supabase
          .from('programas_base')
          .select('nombre, orden')
          .eq('dominio_id', base.dominio_id)
          .eq('activo', true)
          .lt('orden', base.orden)
          .order('orden', { ascending: false })
          .limit(1)
      : Promise.resolve({ data: [] as { nombre: string; orden: number | null }[] }),
  ])

  // Requisitos sin dominar: los que el alumno no tiene en su PEI como dominados o en mantenimiento
  let requisitosPendientes: string[] = []
  if (requisitos?.length) {
    const { data: delAlumno } = await supabase
      .from('programas_alumno')
      .select('programa_base_id, estado')
      .eq('alumno_id', programa.alumno_id)
      .in(
        'programa_base_id',
        requisitos.map((r) => r.requisito_id)
      )
    const hechos = new Set((delAlumno ?? []).filter((p) => p.estado === 'dominado' || p.estado === 'mantenimiento').map((p) => p.programa_base_id))
    requisitosPendientes = requisitos.filter((r) => !hechos.has(r.requisito_id)).map((r) => r.programas_base?.nombre ?? '').filter(Boolean)
  }

  // Grupos y su secuencia
  const posiciones = new Map<string, string[]>()
  for (const c of clases ?? []) {
    if (!c.grupo) continue
    const lista = posiciones.get(c.grupo) ?? []
    lista.push(...c.estimulos_rft.flatMap((e) => (e.posicion ? [e.posicion] : [])))
    posiciones.set(c.grupo, lista)
  }
  const nivel = coerceNivelRft(programa.nivel_rft)
  const dominioCierre = dominio ?? []
  const clasesPaso0 = (clases ?? []).map((c) => ({ grupo: c.grupo ?? '', posiciones: c.estimulos_rft.flatMap((e) => (e.posicion ? [e.posicion] : [])) }))
  const programaPorMarco = gruposDeAbstraccion(clasesPaso0).length > 0 && clasesPaso0.some((c) => !gruposDeAbstraccion(clasesPaso0).includes(c.grupo))
  const secuencias = actividad
    ? actividad.niveles.map((n) => ({ grupo: n.nombre, pasos: [{ fase: faseDeNivel(actividad, n.nombre), origen: 'A', destino: 'A' }] }))
    : [...posiciones.entries()]
        // Paso 0: los grupos relacionales no cuentan hasta abstraer la clave
        .filter(([grupo]) => !grupoCerrado(grupo, clasesPaso0, dominioCierre, programa.secuencia_rft, nivel))
        // Paso 0 de un programa por marco: sus sets ya llevan su propio test con estímulos
        // nuevos; no se sugieren sondas ni hablante (la hoja de ruta dice qué toca)
        .filter(([grupo]) => !(programaPorMarco && gruposDeAbstraccion(clasesPaso0).includes(grupo)))
        .map(([grupo, pos]) => ({ grupo, pasos: secuenciaDelGrupo(programa.secuencia_rft, nivel, pos, grupo) }))

  const forma = (f: string): Forma => (f === 'hablante' ? 'hablante' : 'oyente')
  const conGrupo = (bloques ?? []).filter((b) => b.grupo && b.porcentaje !== null)
  const bloquesPaso: BloquePaso[] = conGrupo.map((b) => ({
    fecha: b.fecha,
    fase: b.fase,
    grupo: b.grupo as string,
    origen: b.posicion_origen ?? '',
    destino: b.posicion_destino ?? '',
    forma: forma(b.forma_respuesta),
    porcentaje: Math.round(Number(b.porcentaje)),
    apoyoVisual: b.apoyo_visual,
    conAyudas: b.ensayos_rft_detalle.some((e) => e.tipo_ensayo === 'principal' && e.correcto && e.ayuda !== 'independiente'),
  }))
  const dominioPaso: DominioPaso[] = (dominio ?? []).map((x) => ({
    grupo: x.grupo,
    fase: x.fase,
    origen: x.posicion_origen,
    destino: x.posicion_destino,
    forma: forma(x.forma_respuesta),
    dominado: x.dominado,
    viaEntrenamiento: x.via_entrenamiento,
  }))

  // Patrones de error: clave más baja (abstracción generada: por nivel; temporales:
  // antes/después por grupo) y orden de mención inverso en los temporales
  const clavesBajas: { grupo: string; clave: string }[] = []
  const ordenInversoBajo: string[] = []
  for (const { grupo } of secuencias) {
    for (const f of ['oyente', 'hablante'] as const) {
      const delGrupo = conGrupo.filter((b) => b.grupo === grupo && forma(b.forma_respuesta) === f && !b.apoyo_visual && b.fase !== 'generalizacion' && b.fase !== 'mantenimiento')
      const ensayos = delGrupo.flatMap((b) => b.ensayos_rft_detalle.filter((e) => e.tipo_ensayo === 'principal'))
      const sufijo = f === 'hablante' ? ' (como hablante)' : ''
      if (actividad) {
        const baja = claveBaja(ensayos.map((e) => ({ etiqueta: (e.generado as { clave?: string } | null)?.clave ?? '', correcto: e.correcto })).filter((x) => x.etiqueta))
        if (baja) clavesBajas.push({ grupo, clave: `«${etiquetaClave(baja)}»${sufijo}` })
      } else if (temporal) {
        const texto = (e: (typeof ensayos)[number]) => e.pregunta ?? (e.generado as { consigna?: string } | null)?.consigna
        const baja = claveBaja(ensayos.flatMap((e) => (claveTemporal(texto(e)) ? [{ etiqueta: claveTemporal(texto(e))!, correcto: e.correcto }] : [])))
        if (baja) clavesBajas.push({ grupo, clave: `«${baja === 'despues' ? 'después' : 'antes'}»${sufijo}` })
        const orden = claveBaja(ensayos.flatMap((e) => (ordenMencion(texto(e)) ? [{ etiqueta: ordenMencion(texto(e))!, correcto: e.correcto }] : [])))
        if (orden === 'inverso') ordenInversoBajo.push(grupo)
      }
    }
  }

  const datos: DatosPaso = {
    bloques: bloquesPaso,
    dominio: dominioPaso,
    secuencias,
    porcentajeDominio: programa.porcentaje_dominio,
    // Verbales de los marcos (bloque 3, sin coordinación ni deícticos, que antes no eran del
    // nivel 3; no la abstracción generada): admiten fichas iguales
    conFichas: base?.dominios_curriculo?.nivel === 3 && ![1, 9].includes(base?.dominios_curriculo?.numero ?? 0) && !actividad && !PROGRAMAS_ABSTRAER_CLAVES.has(programa.programa_base_id ?? ''),
    sinErrorActivo: !!leerSinError(programa.sin_error)?.activo,
    requisitosPendientes,
    programaAnterior: anteriores?.[0]?.nombre ?? null,
    clavesBajas,
    ordenInversoBajo: [...new Set(ordenInversoBajo)],
  }
  const pasos = siguientesPasos(datos)
  // En la abstracción generada el bloque se prepara en su propia pantalla
  return actividad ? pasos.map((p) => ({ ...p, accion: undefined })) : pasos
}
