import { asegurarSetClave, usaClaveGenerada } from '../../clave-generada-servidor'
import { FASES_NAMING, fasesDe } from '../../naming-programas'
import { etapasClave } from '../../clave-generada'
import { estadoNaming, leerNaming, usaNamingGenerado } from '../../naming-generado'
import { asegurarNaming, bancoConFotos, GRUPO_PROPIOS, palabraDe } from '../../naming-generado-servidor'
import { asegurarOposicion } from '../../oposicion-generada-servidor'
import { estadoOposicion, usaOposicionGenerada } from '../../oposicion-generada'
import { asegurarComparacion } from '../../comparacion-generada-servidor'
import { estadoComparacion, usaComparacionGenerada } from '../../comparacion-generada'
import { asegurarDistincion } from '../../distincion-generada-servidor'
import { estadoDistincion, usaDistincionGenerada } from '../../distincion-generada'
import { asegurarEspaciales } from '../../espaciales-generada-servidor'
import { estadoEspaciales, usaEspacialesGenerada } from '../../espaciales-generada'
import { asegurarTemporales } from '../../temporales-generada-servidor'
import { estadoTemporales, usaTemporalesGenerada } from '../../temporales-generada'
import { asegurarCausales } from '../../causales-generada-servidor'
import { estadoCausales, usaCausalesGenerada } from '../../causales-generada'
import { asegurarJerarquia } from '../../jerarquia-generada-servidor'
import { asegurarDeicticos } from '../../deicticos-generada-servidor'
import { estadoDeicticos, leerPersonas, usaDeicticosGenerada } from '../../deicticos-generada'
import FichaPersonas from './ficha-personas'
import { asegurarComprension, fasesBaseTerminadas, usaComprensionGenerada } from '../../comprension-generada-servidor'
import { estadoComprension, FASES_COMPRENSION } from '../../comprension-generada'
import { estadoFlex, FASES_FLEX, usaFlexGenerada } from '../../flexibilidad-generada'
import { asegurarFlex } from '../../flexibilidad-generada-servidor'
import { estadoLenguaje, usaLenguajeGenerado } from '../../lenguaje-generado'
import { asegurarLenguaje } from '../../lenguaje-generado-servidor'
import { esGrupoRed as esRedLenguaje, estadoRed as estadoRedLenguaje } from '../../red-generada'
import { estadoJerarquia, usaJerarquiaGenerada } from '../../jerarquia-generada'
import ObjetosAlumno from './objetos-alumno'
import { asegurarGrupoVinculo, usaVinculoGenerado } from '../../vinculo-generado-servidor'
import HojaDeRuta from './hoja-de-ruta'
import GraficoRecorrido from './grafico-recorrido'
import TablaGruposClases from '../../tabla-grupos-clases'
import AjustesRefuerzo from '../../ajustes-refuerzo'
import { textosServidor } from '../../textos/servidor'
import { asegurarRed, usaRedGenerada } from '../../red-generada-servidor'
import Link from 'next/link'
import { claveTemporal, ordenMencion, type FilaClave } from '../../claves-temporales'
import { tienePlantilla } from '../../generador-rft/plantillas'
import { createClient } from '@/utils/supabase/server'
import { puedeDisenar } from '../../permisos'
import { redirect, notFound } from 'next/navigation'
import ProgramaRftClient from './programa-rft-client'
import { obtenerEvolucionRft } from './evolucion-actions'
import EstadoProgramaSelector from '../../programas/[id]/estado-programa-selector'
import VideoDiferido from '../../video-diferido'
import AvisoPlantilla from '../../programas/aviso-plantilla'
import { avisoPlantilla } from '../../programas/plantilla'
import { usaRespuestasSinSeleccion } from '../../respuestas-rft'
import { Breadcrumb, Panel } from '../../../ui'
import type { Enums, Tables } from '@/database.types'
import PanelAlertas from '../../panel-alertas'
import { cargarAlertas } from '../../cargar-alertas'
import { cargarSiguientesPasos } from '../../siguiente-paso-datos'
import PanelSiguientePaso from '../../panel-siguiente-paso'
import { cargarImagenes } from '../../imagenes-estimulo'
import SinErrorPanel from './sin-error-panel'
import ConsignasPanel from './consignas-panel'
import { consignaPara, leerConsignasClase, leerConsignasPrograma } from '../../consignas-rft'
import { leerSecuencia, secuenciaDelGrupo, secuenciaGenerica } from '../../secuencia-rft'
import type { PasoGrupo } from './pasos-grupo'
import { abstraccionPendiente, gruposDeAbstraccion } from '../../tomar-datos/rft/[programaId]/relaciones-rft'
import { coerceNivelRft } from '../../niveles-rft'
import { leerSinError } from '../../sin-error'
import { conceptosDePantalla, parsearEstimuloPantalla } from '../../estimulo-pantalla'
import { actividadTerminada, leerActividadConceptos, SUFIJO_HABLANTE } from '../../conceptos'
import { construirRecorrido, etapaDe } from './recorrido'
import { leerRefuerzoAlumno } from '../../refuerzo-tablet'
import { nombreGrupo } from '../../nombres-grupos'

// Orden de las fases de los programas por marco (por el nombre interno de sus grupos)
const ORDEN_FASES = ['Clave ', 'Vínculo ', 'Red ', 'Naming ']
// Dentro de cada número, el grupo nuevo antes que lo que se enseña después de él
const claveOrden = (g: string) => g.replace(/ · nuev[oa]$/, ' · 0')
import type { BloqueNivel, FilaClaveNivel } from '../../evolucion-niveles'

const NOMBRE_FASE: Record<string, string> = {
  entrenamiento: 'Entrenamiento',
  test_mutuo: 'Test mutuo',
  test_combinatorio: 'Test combinatorio',
  transformacion_funciones: 'Transformación',
  generalizacion: 'Sonda de generalización',
  mantenimiento: 'Sonda de mantenimiento',
}

type TestBloque = {
  fase: Enums<'fase_rft'>
  posicionOrigen: string | null
  posicionDestino: string | null
  fecha: string
  porcentaje: number | null
  conTexto: boolean
}

export default async function ProgramaRftPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const t = await textosServidor()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('rol, clinica_id')
    .eq('id', user.id)
    .single()

  if (!perfil || !['superadmin', 'clinica_admin', 'terapeuta'].includes(perfil.rol)) {
    redirect('/dashboard')
  }
  const disena = await puedeDisenar(supabase)

    const { data: programa } = await supabase
    .from('programas_alumno')
    .select(
      'id, nombre, tipo, estado, alumno_id, programa_base_id, area, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles, porcentaje_dominio, nivel_rft, tipo_respuesta, respuesta_por_fase, sin_error, consignas, secuencia_rft, alternar_ejemplares, actividad_tablet, deicticos_personas, alumnos(nombre_anonimizado, refuerzo_tableta), programas_base(video_url, nombre, tipo_relacion)'
    )
    .eq('id', id)
    .single()

  if (!programa) notFound()
  if (programa.tipo !== 'rft') redirect(`/dashboard/alumnos/${programa.alumno_id}`)

  const alumno = programa.alumnos as unknown as Pick<Tables<'alumnos'>, 'nombre_anonimizado'> | null
  const programaBase = programa.programas_base as unknown as Pick<Tables<'programas_base'>, 'video_url' | 'nombre' | 'tipo_relacion'> | null
  const alumnoNombre = alumno?.nombre_anonimizado ?? ''
  // Refuerzo de la tableta de este alumno
  const refuerzoAlumno = leerRefuerzoAlumno((programa.alumnos as { refuerzo_tableta?: unknown } | null)?.refuerzo_tableta)
  // Programa por marco: la app genera los grupos y lleva el recorrido; su página solo
  // enseña lo que el terapeuta necesita (decidido con el usuario el 2026-12-03)
  const esNaming = usaNamingGenerado(programa.secuencia_rft)
  const esOposicion = usaOposicionGenerada(programa.secuencia_rft)
  const esComparacion = usaComparacionGenerada(programa.secuencia_rft)
  const esDistincion = usaDistincionGenerada(programa.secuencia_rft)
  const esEspaciales = usaEspacialesGenerada(programa.secuencia_rft)
  const esTemporales = usaTemporalesGenerada(programa.secuencia_rft)
  const esCausales = usaCausalesGenerada(programa.secuencia_rft)
  const esJerarquia = usaJerarquiaGenerada(programa.secuencia_rft)
  const esDeicticos = usaDeicticosGenerada(programa.secuencia_rft)
  const esFlex = usaFlexGenerada(programa.secuencia_rft)
  const porMarco = esFlex || esDeicticos || esNaming || esOposicion || esComparacion || esDistincion || esEspaciales || esTemporales || esCausales || esJerarquia || usaClaveGenerada(programa.secuencia_rft) || usaVinculoGenerado(programa.secuencia_rft) || usaRedGenerada(programa.secuencia_rft)
  // Solo la clave de coordinación (sin vínculos ni redes): es el programa de igualdad (2026-12-04)
  const soloClave = usaClaveGenerada(programa.secuencia_rft) && !usaVinculoGenerado(programa.secuencia_rft) && !usaRedGenerada(programa.secuencia_rft)
  const nombreMarco = !porMarco
    ? null
    : esFlex
      ? programa.area
    : esNaming
      ? t.programaMarco.naming
      : soloClave && programaBase?.tipo_relacion === 'coordinacion'
      ? t.programaMarco.igualdad
      : t.programaMarco.marcos[programaBase?.tipo_relacion ?? '']
  const tieneInfo =
    programa.objetivo || programa.materiales || programa.instrucciones_terapeuta || programa.ayudas_posibles

  const cabecera = (
    <div>
      <Breadcrumb items={[perfil.rol === 'terapeuta' ? { label: 'Mis alumnos', href: '/dashboard/mis-alumnos' } : { label: 'Alumnos', href: '/dashboard/alumnos' }, { label: alumnoNombre, href: `/dashboard/alumnos/${programa.alumno_id}/inicio` }, { label: programa.nombre }]} />
      <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">{programa.nombre}</h1>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
        {nombreMarco ? <span>{nombreMarco}</span> : programa.area && <span>{programa.area}</span>}
        <EstadoProgramaSelector
          programaAlumnoId={programa.id}
          alumnoId={programa.alumno_id}
          estadoActual={programa.estado}
          soloLectura={!disena}
        />
      </div>
    </div>
  )

  const infoPanel = (
    <Panel className="space-y-3 p-4 text-sm sm:p-5">
      <div>
        <span className="font-semibold text-slate-700">% de acierto para dominio</span>
        <p className="text-slate-700">{programa.porcentaje_dominio}%</p>
      </div>

      {programa.objetivo && (
        <div>
          <span className="font-semibold text-slate-700">Objetivo / habilidad</span>
          <p className="text-slate-700 whitespace-pre-wrap">{programa.objetivo}</p>
        </div>
      )}
      {programa.materiales && (
        <div>
          <span className="font-semibold text-slate-700">Materiales</span>
          <p className="text-slate-700 whitespace-pre-wrap">{programa.materiales}</p>
        </div>
      )}
      {programa.instrucciones_terapeuta && (
        <div>
          <span className="font-semibold text-slate-700">Instrucciones para el terapeuta</span>
          <p className="text-slate-700 whitespace-pre-wrap">{programa.instrucciones_terapeuta}</p>
        </div>
      )}
      {programa.ayudas_posibles && (
        <div>
          <span className="font-semibold text-slate-700">Ayudas posibles</span>
          <p className="text-slate-700 whitespace-pre-wrap">{programa.ayudas_posibles}</p>
        </div>
      )}
      {programaBase?.video_url && (
        <div>
          <span className="font-semibold text-slate-700">Vídeo de ejemplo</span>
          <VideoDiferido url={programaBase.video_url} />
        </div>
      )}
      {!tieneInfo && (
        <p className="text-xs text-slate-500 italic">
          Este programa no tiene objetivo/materiales/instrucciones registrados (probablemente se
          importó antes de que añadiéramos esta información).
        </p>
      )}
    </Panel>
  )

  // Paso 0 con sets generados: deja preparado el set de la clave que toca
  await asegurarSetClave(supabase, id)
  await asegurarGrupoVinculo(supabase, id)
  await asegurarRed(supabase, id)
  await asegurarNaming(supabase, id)
  await asegurarOposicion(supabase, id)
  await asegurarComparacion(supabase, id)
  await asegurarDistincion(supabase, id)
  await asegurarEspaciales(supabase, id)
  await asegurarTemporales(supabase, id)
  await asegurarCausales(supabase, id)
  await asegurarJerarquia(supabase, id)
  await asegurarDeicticos(supabase, id)
  await asegurarLenguaje(supabase, id)
  await asegurarFlex(supabase, id)
  await asegurarComprension(supabase, id)

  const { data: clases } = await supabase
    .from('clases_rft')
    .select(
      'id, nombre, grupo, tipo_relacion, estado, respuestas_esperadas, consignas, estimulos_rft(id, etiqueta, nombre, posicion, concepto_imagen, pantalla), relaciones_entrenadas_rft(id, estimulo_origen_id, estimulo_destino_id)'
    )
    .eq('programa_alumno_id', id)
    .order('grupo')
    .order('created_at', { ascending: false })
  const imagenes = await cargarImagenes(
    supabase,
    (clases ?? []).flatMap((c) => c.estimulos_rft.flatMap((e) => [e.concepto_imagen, ...conceptosDePantalla(parsearEstimuloPantalla(e.pantalla))]))
  )

  const { porFase, distribucionPorGrupo } = await obtenerEvolucionRft(id)

  // Abstracción de claves con ensayos generados en la tableta: cada nivel hace
  // de grupo; se cargan los bloques y la clave de cada ensayo
  const actividad = leerActividadConceptos(programa.actividad_tablet)
  let evolucionNiveles: { niveles: string[]; bloques: BloqueNivel[]; claves: FilaClaveNivel[] } | null = null
  if (actividad) {
    const { data: bloquesNivel } = await supabase
      .from('bloques_ensayo_rft')
      .select('grupo, fase, fecha, porcentaje, forma_respuesta, ensayos_rft_detalle(correcto, tipo_ensayo, generado)')
      .eq('programa_alumno_id', id)
      .order('fecha', { ascending: true })
    // Como hablante, cada nivel se muestra aparte («<nivel> · hablante»)
    const conNivel = (bloquesNivel ?? [])
      .filter((b) => !!b.grupo)
      .map((b) => ({ ...b, grupo: b.forma_respuesta === 'hablante' ? `${b.grupo}${SUFIJO_HABLANTE}` : (b.grupo as string) }))
    evolucionNiveles = {
      // Los niveles y, si se han trabajado, los mismos como hablante
      niveles: [
        ...actividad.niveles.map((n) => n.nombre),
        ...actividad.niveles.map((n) => n.nombre + SUFIJO_HABLANTE).filter((g) => conNivel.some((b) => b.grupo === g)),
      ],
      bloques: conNivel.map((b) => ({ fecha: b.fecha, nivel: b.grupo as string, fase: b.fase, porcentaje: Number(b.porcentaje) })),
      claves: conNivel.flatMap((b) =>
        b.ensayos_rft_detalle
          .filter((e) => e.tipo_ensayo === 'principal')
          .map((e) => ({ nivel: b.grupo as string, fase: b.fase, clave: (e.generado as { clave?: string } | null)?.clave ?? '', correcto: e.correcto }))
          .filter((f) => !!f.clave)
      ),
    }
  }

  // Programas temporales: aciertos con «antes» frente a «después» por grupo y fase
  let clavesTemporales: FilaClave[] = []
  if (programaBase?.tipo_relacion === 'temporal' && !actividad) {
    const { data: bloquesClave } = await supabase
      .from('bloques_ensayo_rft')
      .select('grupo, fase, ensayos_rft_detalle(pregunta, correcto, tipo_ensayo, generado)')
      .eq('programa_alumno_id', id)
    clavesTemporales = (bloquesClave ?? []).flatMap((b) =>
      b.ensayos_rft_detalle
        .filter((e) => e.tipo_ensayo !== 'transferencia')
        .map((e) => {
          const generado = e.generado as { consigna?: string } | null
          const texto = e.pregunta ?? generado?.consigna
          const clave = claveTemporal(texto)
          const fila: FilaClave | null = clave ? { grupo: b.grupo ?? '', fase: b.fase, clave, correcto: e.correcto, orden: ordenMencion(texto) } : null
          return fila
        })
        .filter((f): f is FilaClave => f !== null)
    )
  }

  const { data: bloquesTest } = await supabase
    .from('bloques_ensayo_rft')
    .select('id, fase, posicion_origen, posicion_destino, fecha, porcentaje, con_texto, ensayos_rft_detalle(clase_id)')
    .eq('programa_alumno_id', id)
    .neq('fase', 'entrenamiento')
    .order('fecha', { ascending: false })

  const testsPorClase: Record<string, TestBloque[]> = {}
  const vistos = new Set<string>()
  for (const bloque of bloquesTest ?? []) {
    const clasesDelBloque = [...new Set(bloque.ensayos_rft_detalle.map((d) => d.clase_id))]
    for (const claseId of clasesDelBloque) {
      const clave = `${claseId}-${bloque.fase}-${bloque.posicion_origen}-${bloque.posicion_destino}`
      if (vistos.has(clave)) continue
      vistos.add(clave)
      if (!testsPorClase[claseId as string]) testsPorClase[claseId as string] = []
      testsPorClase[claseId as string].push({
        fase: bloque.fase,
        posicionOrigen: bloque.posicion_origen,
        posicionDestino: bloque.posicion_destino,
        fecha: bloque.fecha,
        porcentaje: bloque.porcentaje,
        conTexto: bloque.con_texto,
      })
    }
  }

  const { data: dominioFases } = await supabase
    .from('dominio_rft_fases')
    .select('grupo, fase, posicion_origen, posicion_destino, forma_respuesta, dominado, via_entrenamiento, updated_at')
    .eq('programa_alumno_id', id)

  const grupos = [...new Set((clases ?? []).map((c) => c.grupo))]

  // Recorrido: todos los bloques del programa en orden, con los aciertos de cada clase
  const { data: bloquesRecorrido } = await supabase
    .from('bloques_ensayo_rft')
    .select('fecha, grupo, fase, posicion_origen, posicion_destino, aciertos, total_ensayos, latencia_media_ms, ensayos_rft_detalle(clase_id, correcto, tipo_ensayo, ayuda, generado)')
    .eq('programa_alumno_id', id)
    .order('fecha', { ascending: true })
  const conFases = etapasClave(programa.secuencia_rft).length > 1
  const recorrido = construirRecorrido(bloquesRecorrido ?? [], clases ?? [], dominioFases ?? [], conFases, t)

  // Paso 0: grupos de abstracción y los que faltan por dominar antes de abrir los relacionales
  const clasesGrupo = (clases ?? []).map((c) => ({ grupo: c.grupo, posiciones: c.estimulos_rft.map((e) => e.posicion).filter((x): x is string => !!x) }))
  const gruposAbstraccion = gruposDeAbstraccion(clasesGrupo)
  const abstraccionSinDominar = abstraccionPendiente(clasesGrupo, dominioFases ?? [], programa.secuencia_rft, coerceNivelRft(programa.nivel_rft))

  // Hoja de ruta de cada grupo: los pasos de la secuencia, con una pregunta de ejemplo
  const consignasPrograma = leerConsignasPrograma(programa.consignas)
  const pasosPorGrupo: Record<string, PasoGrupo[]> = Object.fromEntries(
    grupos.map((g) => {
      const delGrupo = (clases ?? []).filter((c) => c.grupo === g)
      const posiciones = [...new Set(delGrupo.flatMap((c) => c.estimulos_rft.map((e) => e.posicion).filter((x): x is string => !!x)))]
      const pasos = secuenciaDelGrupo(programa.secuencia_rft, coerceNivelRft(programa.nivel_rft), posiciones, g).map((p) => {
        const clase = delGrupo.find((c) => c.estimulos_rft.some((e) => e.posicion === p.origen) && c.estimulos_rft.some((e) => e.posicion === p.destino))
        const muestra = clase?.estimulos_rft.find((e) => e.posicion === p.origen)?.nombre ?? ''
        const ejemplo = clase ? consignaPara(consignasPrograma, leerConsignasClase(clase.consignas), p.fase, p.origen, p.destino, muestra.replace(/^["“«]|["”»]$/g, '')) : null
        return { ...p, ejemplo }
      })
      return [g, pasos]
    })
  )
  const diferenciasPlantilla = await avisoPlantilla(supabase, id)

  // Fluidez: últimos bloques con datos de tiempo (latencia o duración)
  const { data: bloquesFluidez } = await supabase
    .from('bloques_ensayo_rft')
    .select('id, fecha, fase, grupo, posicion_origen, posicion_destino, porcentaje, latencia_media_ms, aciertos_por_minuto')
    .eq('programa_alumno_id', id)
    .or('latencia_media_ms.not.is.null,aciertos_por_minuto.not.is.null')
    .order('fecha', { ascending: false })
    .limit(10)

  // Siguiente paso según los datos (ver siguiente-paso.ts)
  const siguientesPasos = await cargarSiguientesPasos(supabase, id)

  // Naming: personas u objetos propios del alumno (en Personas conocidas, son todo el banco)
  const personasNaming = esNaming && !(await bancoConFotos(supabase, programa.programa_base_id))
  const objetosAlumno = (clases ?? [])
    .filter((c) => c.grupo === GRUPO_PROPIOS)
    .flatMap((c) => {
      const a = c.estimulos_rft.find((e) => e.posicion === 'A')
      const b = c.estimulos_rft.find((e) => e.posicion === 'B')
      return a ? [{ claseId: c.id, nombre: palabraDe(a.nombre), url: b?.concepto_imagen ? imagenes[b.concepto_imagen]?.['1'] ?? null : null }] : []
    })
    .sort((x, y) => x.nombre.localeCompare(y.nombre))
  const panelObjetos = esNaming ? <ObjetosAlumno programaAlumnoId={id} personas={personasNaming} objetos={objetosAlumno} editable={disena} /> : null

  // Comprensión Relacional: filas de las fases 6 y 7 en la hoja de ruta
  const filasFinalesComprension = usaComprensionGenerada(programa.secuencia_rft)
              ? (() => {
                  const abiertas = fasesBaseTerminadas(programa.secuencia_rft, programa.nivel_rft, (clases ?? []) as Parameters<typeof fasesBaseTerminadas>[2], (dominioFases ?? []) as Parameters<typeof fasesBaseTerminadas>[3])
                  const e = estadoComprension(grupos, (dominioFases ?? []) as Parameters<typeof estadoComprension>[1])
                  return FASES_COMPRENSION.map((f) => {
                    const hecha = e.hechas.includes(f)
                    const actual = abiertas && e.faseActual === f
                    return { nombre: t.comprension.fases[f], estado: hecha ? ('hecha' as const) : actual ? ('actual' as const) : ('cerrada' as const), detalle: actual ? (e.actual?.rol === 'enseñar' ? t.lenguaje.ensenar : t.lenguaje.test) : '' }
                  })
                })()
              : undefined

  if (porMarco) {
    const etapas = [
      usaClaveGenerada(programa.secuencia_rft) && (etapasClave(programa.secuencia_rft).length > 1 ? t.programaMarco.igualar : t.programaMarco.etapas.clave),
      usaVinculoGenerado(programa.secuencia_rft) && t.programaMarco.etapas.vinculo,
      usaRedGenerada(programa.secuencia_rft) && t.programaMarco.etapas.red,
      esNaming && t.programaMarco.etapasNaming.oyente,
      esNaming && t.programaMarco.etapasNaming.naming,
      esNaming && t.programaMarco.etapasNaming.ampliacion,
      esOposicion && t.oposicion.fases.clave,
      esOposicion && t.oposicion.fases.vinculo,
      esOposicion && t.oposicion.fases.redes,
      esComparacion && t.comparacion.fases.clave,
      esComparacion && t.comparacion.fases.vinculo,
      esComparacion && t.comparacion.fases.redes,
      esDistincion && t.distincion.fases.clave,
      esDistincion && t.distincion.fases.vinculo,
      esDistincion && t.distincion.fases.redes,
      esEspaciales && t.espaciales.fases.clave,
      esEspaciales && t.espaciales.fases.vinculo,
      esEspaciales && t.espaciales.fases.redes,
      esTemporales && t.temporales.fases.clave,
      esTemporales && t.temporales.fases.vinculo,
      esTemporales && t.temporales.fases.redes,
      esCausales && t.causales.fases.clave,
      esCausales && t.causales.fases.vinculo,
      esCausales && t.causales.fases.redes,
      esJerarquia && t.jerarquia.fases.clave,
      esJerarquia && t.jerarquia.fases.vinculo,
      esJerarquia && t.jerarquia.fases.redes,
      esDeicticos && t.deicticos.fases.perspectiva,
      esDeicticos && t.deicticos.fases.lugar,
      esFlex && { nombre: t.flexibilidad.titulo, descripcion: t.flexibilidad.descripcion },
      usaLenguajeGenerado(programa.secuencia_rft) && { nombre: t.lenguaje.fase, descripcion: t.lenguaje.descripcion },
      // Fase final de clases fijas («<fase> · Grupo N») tras las generadas
      grupos.some((g) => /^.+ · Grupo \d+$/.test(g)) && t.programaMarco.faseFija[programaBase?.tipo_relacion ?? ''],
    ].filter((e): e is { nombre: string; descripcion: string } => !!e)
    const titulo = `${alumnoNombre} · ${programaBase?.nombre ?? programa.nombre}`
    return (
      <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
        {cabecera}
        {disena && diferenciasPlantilla && <AvisoPlantilla programaAlumnoId={id} diferencias={diferenciasPlantilla} />}
        {disena && <PanelAlertas unidades={await cargarAlertas(supabase, [programa.alumno_id], id)} sinSugerencia />}
        <Panel className="space-y-3 p-4 text-sm sm:p-5">
          <p className="font-semibold text-slate-700">{t.programaMarco.queSeTrabaja}</p>
          <ol className="space-y-2">
            {etapas.map((e) => (
              <li key={e.nombre}>
                <span className="font-medium text-slate-800">{e.nombre}.</span> <span className="text-slate-600">{e.descripcion}</span>
              </li>
            ))}
          </ol>
          <p className="text-slate-600">{t.programaMarco.criterio(programa.porcentaje_dominio)}</p>
          <p className="text-xs text-slate-500">{t.programaMarco.comoFunciona}</p>
        </Panel>
        {personasNaming && panelObjetos}
        {esDeicticos && <FichaPersonas programaAlumnoId={id} personas={leerPersonas(programa.deicticos_personas)} soloLectura={!disena} />}
        <HojaDeRuta
          programaAlumnoId={id}
          grupos={grupos}
          pasosPorGrupo={pasosPorGrupo}
          dominio={dominioFases ?? []}
          soloLectura={!disena}
          gruposAbstraccion={gruposAbstraccion}
          abstraccionSinDominar={abstraccionSinDominar}
          pasosRed={usaRedGenerada(programa.secuencia_rft)}
          etapasClave={etapasClave(programa.secuencia_rft)}
          naming={
            esNaming
              ? (() => {
                  const e = estadoNaming(grupos, dominioFases ?? [], fasesDe(programa.programa_base_id, clases ?? []))
                  // Con fases por tipo (Características): una fila por tipo
                  const nombresFase = FASES_NAMING[programa.programa_base_id ?? ''] ?? []
                  const fases = e.fases?.map((f) => ({ nombre: nombresFase.find((x) => x.tipo === f.tipo)?.nombre ?? f.tipo, naming: f.naming, actual: f.tipo === e.faseActual }))
                  return { oyente: e.oyente, naming: e.naming, etapaActual: e.etapaActual, rolActual: e.actual ? leerNaming(e.actual)?.rol ?? null : null, puedeAmpliar: e.puedeAmpliar, ampliaciones: e.ampliaciones, sinSet: personasNaming ? t.naming.faltanPersonas : t.naming.sinObjetos, fases }
                })()
              : undefined
          }
          filasFases={
            esFlex
              ? (() => {
                  const e = estadoFlex(grupos, dominioFases ?? [])
                  return FASES_FLEX.map((f) => {
                    const prec = e.hechos.some((h) => h.fase === f && h.etapa === 'precisión')
                    const hecha = e.faseHecha(f)
                    const actual = e.pasoActual?.fase === f
                    return { nombre: t.flexibilidad.fases[f], estado: hecha ? ('hecha' as const) : actual ? ('actual' as const) : ('cerrada' as const), detalle: hecha ? '' : actual ? (prec ? t.flexibilidad.fluidez : t.flexibilidad.precision) : '' }
                  })
                })()
              : undefined
          }
          filasFinales={filasFinalesComprension}
          lenguaje={
            usaLenguajeGenerado(programa.secuencia_rft)
              ? (() => {
                  const e = estadoLenguaje(grupos, dominioFases ?? [])
                  const redes = grupos.filter(esRedLenguaje)
                  return { hechos: e.hechos, nivelActual: e.nivelActual, abierta: redes.length > 0 && estadoRedLenguaje(redes, dominioFases ?? []).derivada }
                })()
              : undefined
          }
          deicticos={
            esDeicticos
              ? (() => {
                  const e = estadoDeicticos(grupos, dominioFases ?? [])
                  return { hechas: e.hechas, parteActual: e.parteActual }
                })()
              : undefined
          }
          jerarquia={
            esJerarquia
              ? (() => {
                  const e = estadoJerarquia(grupos, dominioFases ?? [])
                  return {
                    clave: e.clave,
                    vinculo: e.vinculo,
                    redes: e.redes,
                    faseActual: e.fase,
                    estadoActual: e.actual ? `${t.jerarquia.etapas[e.actual.etapa]} · ${t.jerarquia.tipos[e.actual.tipo]}` : null,
                  }
                })()
              : undefined
          }
          causales={
            esCausales
              ? (() => {
                  const e = estadoCausales(grupos, dominioFases ?? [])
                  return {
                    clave: e.clave,
                    vinculo: e.vinculo,
                    redes: e.redes,
                    faseActual: e.fase,
                    estadoActual: e.actual ? `${t.causales.etapas[e.actual.etapa]} · ${t.causales.tipos[e.actual.tipo]}` : null,
                  }
                })()
              : undefined
          }
          temporales={
            esTemporales
              ? (() => {
                  const e = estadoTemporales(grupos, dominioFases ?? [])
                  return {
                    clave: e.clave,
                    vinculo: e.vinculo,
                    redes: e.redes,
                    faseActual: e.fase,
                    estadoActual: e.actual ? `${t.temporales.etapas[e.actual.etapa]} · ${t.temporales.tipos[e.actual.tipo]}` : null,
                  }
                })()
              : undefined
          }
          espaciales={
            esEspaciales
              ? (() => {
                  const e = estadoEspaciales(grupos, dominioFases ?? [])
                  return {
                    clave: e.clave,
                    vinculo: e.vinculo,
                    redes: e.redes,
                    faseActual: e.fase,
                    estadoActual: e.actual ? `${t.espaciales.etapas[e.actual.etapa]} · ${t.espaciales.tipos[e.actual.tipo]}` : null,
                  }
                })()
              : undefined
          }
          distincion={
            esDistincion
              ? (() => {
                  const e = estadoDistincion(grupos, dominioFases ?? [])
                  return {
                    clave: e.clave,
                    vinculo: e.vinculo,
                    redes: e.redes,
                    faseActual: e.fase,
                    estadoActual: e.actual ? `${t.distincion.etapas[e.actual.etapa]} · ${t.distincion.tipos[e.actual.tipo]}` : null,
                  }
                })()
              : undefined
          }
          comparacion={
            esComparacion
              ? (() => {
                  const e = estadoComparacion(grupos, dominioFases ?? [])
                  return {
                    clave: e.clave,
                    vinculo: e.vinculo,
                    redes: e.redes,
                    faseActual: e.fase,
                    estadoActual: e.actual ? `${t.comparacion.etapas[e.actual.etapa]} · ${t.comparacion.tipos[e.actual.tipo]}` : null,
                  }
                })()
              : undefined
          }
          oposicion={
            esOposicion
              ? (() => {
                  const e = estadoOposicion(grupos, dominioFases ?? [])
                  const p = e.pasoActual
                  const P = t.oposicion.pasos
                  const nombrePaso = !p ? null : p.tipo === 'clave' ? P.clave : p.tipo === 'combinatorio' ? P.combinatorio(p.test) : p.tipo === 'transformacion' ? P.transformacion(p.test) : P.relacion(p.origen, p.destino, p.test)
                  return { clave: e.clave, vinculo: e.vinculo, redes: e.redes, faseActual: e.faseActual, estadoActual: e.actual ? (t.oposicion.roles[e.actual.rol] === nombrePaso ? nombrePaso : `${t.oposicion.roles[e.actual.rol]} · ${nombrePaso}`) : null }
                })()
              : undefined
          }
        />
        <GraficoRecorrido
          bloques={recorrido}
          criterio={programa.porcentaje_dominio}
          titulo={titulo}
          archivo={`progreso-${titulo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`}
        />
        {!personasNaming && panelObjetos}
        {/* Deícticos: sin estímulos (material real y ficha de personas) */}
        {!esDeicticos && <details className="rounded-2xl border border-slate-200 bg-white px-4 py-3 print:hidden">
          <summary className="cursor-pointer text-sm font-medium text-slate-600">
            {t.programaMarco.estimulos} <span className="font-normal text-slate-400">· {t.programaMarco.estimulosAyuda}</span>
          </summary>
          <div className="pt-3">
            <TablaGruposClases
              clases={(clases ?? []).map((c) => ({ id: c.id, nombre: c.nombre, grupo: c.grupo, estimulos: c.estimulos_rft }))}
              imagenes={imagenes}
              titulos={Object.fromEntries(grupos.map((g) => [g, `${etapaDe(g, conFases, t)} · ${nombreGrupo(g, t)}`]))}
              orden={[...grupos].sort(
                (a, b) =>
                  ORDEN_FASES.findIndex((p) => a.startsWith(p)) - ORDEN_FASES.findIndex((p) => b.startsWith(p)) || claveOrden(a).localeCompare(claveOrden(b), 'es', { numeric: true })
              )}
            />
          </div>
        </details>}
        <AjustesRefuerzo plegable sinVoz alumnoId={programa.alumno_id} inicial={refuerzoAlumno} />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      {cabecera}
      {disena && diferenciasPlantilla && <AvisoPlantilla programaAlumnoId={id} diferencias={diferenciasPlantilla} />}
      {disena && <PanelAlertas unidades={await cargarAlertas(supabase, [programa.alumno_id], id)} sinSugerencia={siguientesPasos.length > 0} />}
      {siguientesPasos.length > 0 && (
        <Panel className="p-4 sm:p-5">
          <PanelSiguientePaso pasos={siguientesPasos} />
          <p className="mt-3 text-xs text-slate-500">
            En{' '}
            <Link href={`/dashboard/tomar-datos/rft/${id}`} className="text-indigo-600 hover:underline">
              Tomar datos
            </Link>{' '}
            cada paso tiene un botón para dejar preparado su bloque.
          </p>
        </Panel>
      )}
      {infoPanel}
      <SinErrorPanel programaAlumnoId={id} config={leerSinError(programa.sin_error)} soloLectura={!disena} />

      {!actividad && (
      <ConsignasPanel
        programaAlumnoId={id}
        pasos={(() => {
          const delPrograma = leerSecuencia(programa.secuencia_rft)
          if (delPrograma.length) return delPrograma
          const posiciones = [...new Set((clases ?? []).flatMap((c) => c.estimulos_rft.map((e) => e.posicion).filter((x): x is string => !!x)))]
          return secuenciaGenerica(coerceNivelRft(programa.nivel_rft), posiciones)
        })()}
        consignas={leerConsignasPrograma(programa.consignas)}
        clases={(clases ?? []).map((c) => ({ id: c.id, nombre: c.nombre, grupo: c.grupo, consignas: leerConsignasClase(c.consignas) }))}
        soloLectura={!disena}
      />
      )}

      <ProgramaRftClient
        programaAlumnoId={id}
        alumnoId={programa.alumno_id}
        refuerzoAlumno={refuerzoAlumno}
        pasosRed={usaRedGenerada(programa.secuencia_rft)}
        filasFinales={filasFinalesComprension}
        previasPendientes={actividad && grupos.some((g) => /^.+ · Grupo \d+$/.test(g)) ? !actividadTerminada(actividad, (dominioFases ?? []) as Parameters<typeof actividadTerminada>[1]) : undefined}
        grupos={grupos}
        clases={clases ?? []}
        testsPorClase={testsPorClase}
        porFase={porFase}
        distribucionPorGrupo={distribucionPorGrupo}
        dominioFases={dominioFases ?? []}
        pasosPorGrupo={pasosPorGrupo}
        gruposAbstraccion={gruposAbstraccion}
        abstraccionSinDominar={abstraccionSinDominar}
        porcentajeDominio={programa.porcentaje_dominio}
        recorrido={recorrido}
        tituloRecorrido={`${alumnoNombre} · ${programaBase?.nombre ?? programa.nombre}`}
        nivelRft={programa.nivel_rft}
        conRespuestasEsperadas={usaRespuestasSinSeleccion(programa)}
        soloLectura={!disena}
        imagenes={imagenes}
        conImagenes={disena && !!perfil.clinica_id}
        alternarEjemplares={programa.alternar_ejemplares}
        clavesTemporales={clavesTemporales}
        evolucionNiveles={evolucionNiveles}
        conGenerador={disena && tienePlantilla(programaBase?.nombre ?? programa.nombre)}
      />

      {bloquesFluidez && bloquesFluidez.length > 0 && (
        <Panel className="space-y-3 p-4 text-sm sm:p-5">
          <div>
            <h2 className="font-semibold text-slate-700">Fluidez de los últimos bloques</h2>
            <p className="text-xs text-slate-500">
              Latencia media por ensayo (registrada al pulsar el resultado) y aciertos sin ayuda por minuto.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-500">
                <tr>
                  <th className="py-1 pr-3 font-medium">Fecha</th>
                  <th className="py-1 pr-3 font-medium">Fase</th>
                  <th className="py-1 pr-3 font-medium">Grupo · relación</th>
                  <th className="py-1 pr-3 text-right font-medium">Acierto</th>
                  <th className="py-1 pr-3 text-right font-medium">Latencia</th>
                  <th className="py-1 text-right font-medium">Aciertos/min</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {bloquesFluidez.map((b) => (
                  <tr key={b.id}>
                    <td className="py-1.5 pr-3">{new Date(b.fecha).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })}</td>
                    <td className="py-1.5 pr-3">{NOMBRE_FASE[b.fase] ?? b.fase}</td>
                    <td className="py-1.5 pr-3">
                      {b.grupo} · {b.posicion_origen}→{b.posicion_destino}
                    </td>
                    <td className="py-1.5 pr-3 text-right">{Number(b.porcentaje)}%</td>
                    <td className="py-1.5 pr-3 text-right">
                      {b.latencia_media_ms !== null ? `${(b.latencia_media_ms / 1000).toFixed(1)} s` : '—'}
                    </td>
                    <td className="py-1.5 text-right">{b.aciertos_por_minuto ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  )
}