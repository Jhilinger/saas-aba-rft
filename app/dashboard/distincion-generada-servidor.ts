import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { estadoDistincion, leerDistincion, nombreDistincion, usaDistincionGenerada } from './distincion-generada'
import { CONOCIDOS_COLOR, barajarDist, type ConocidoColor } from './distincion-ensayos'
import { elegirSimbolos } from './simbolos-arbitrarios'

type Supabase = Awaited<ReturnType<typeof createClient>>
type Estimulo = { etiqueta: string; posicion: string; nombre: string; concepto_imagen?: string | null; pantalla?: Json | null }

const POSICIONES = ['A', 'B', 'C', 'D', 'E'] as const

// Tres conocidos de colores distintos que no se hayan usado en el programa (si se acaban, se repiten)
function elegirConocidos(lista: ConocidoColor[], usados: Set<string>, k = 3): ConocidoColor[] {
  const elegidos: ConocidoColor[] = []
  for (const pool of [lista.filter((c) => !usados.has(c.concepto)), lista]) {
    for (const c of barajarDist(pool)) {
      if (elegidos.length === k) break
      if (elegidos.some((e) => e.concepto === c.concepto || e.color === c.color)) continue
      elegidos.push(c)
    }
  }
  return elegidos
}

// Deja preparado el set de Distinción que toca (lo crea si hace falta). En la clave, el set
// no guarda estímulos (la tableta genera las figuras); en el vínculo, tres parejas conocido
// (A) – símbolo (B), en orden por la etiqueta; en redes, cinco símbolos.
export async function asegurarDistincion(supabase: Supabase, programaAlumnoId: string): Promise<boolean> {
  const { data: programa } = await supabase.from('programas_alumno').select('id, secuencia_rft').eq('id', programaAlumnoId).maybeSingle()
  if (!programa || !usaDistincionGenerada(programa.secuencia_rft)) return false
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('id, grupo, estimulos_rft(etiqueta, posicion, nombre, concepto_imagen, pantalla)').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta').eq('programa_alumno_id', programaAlumnoId),
  ])
  const estado = estadoDistincion((clases ?? []).map((c) => c.grupo), dominio ?? [])
  if (!estado.crear) return false
  const { etapa, tipo, mismosDe } = estado.crear
  const n = estado.siguienteN
  const grupo = nombreDistincion(n, etapa, tipo)

  // Una o varias clases por set (el vínculo, una por pareja: cada clase admite un estímulo por posición)
  let nuevas: Estimulo[][] = []
  const origenes = mismosDe ? (clases ?? []).filter((c) => c.grupo === mismosDe) : []
  const simsUsados = new Set((clases ?? []).flatMap((c) => c.estimulos_rft.map((e) => (e.pantalla as { sim?: string } | null)?.sim).filter((x): x is string => !!x)))
  if (origenes.length) {
    nuevas = origenes.map((o) => o.estimulos_rft.map((e) => ({ etiqueta: e.etiqueta.replace(/^([A-E])\d+/, `$1${n}`), posicion: e.posicion ?? 'A', nombre: e.nombre, concepto_imagen: e.concepto_imagen, pantalla: e.pantalla as Json })))
  } else if (etapa === 'vinculo') {
    const usados = new Set((clases ?? []).flatMap((c) => c.estimulos_rft.map((e) => e.concepto_imagen).filter((x): x is string => !!x)))
    const conocidos = elegirConocidos(CONOCIDOS_COLOR[tipo === 'probar' ? 'probar' : 'ensenar'], usados)
    const sims = elegirSimbolos(simsUsados, 3) ?? elegirSimbolos(new Set(), 3)
    if (conocidos.length < 3 || !sims) return false
    nuevas = conocidos.map((c, k) => [
      { etiqueta: `A${n}-${k + 1}`, posicion: 'A', nombre: c.nombre, concepto_imagen: c.concepto },
      { etiqueta: `B${n}-${k + 1}`, posicion: 'B', nombre: `Símbolo ${sims[k]}`, pantalla: { sim: sims[k] } },
    ])
  } else if (etapa === 'redes' || etapa === 'indeterminadas') {
    const sims = elegirSimbolos(simsUsados, 5) ?? elegirSimbolos(new Set(), 5)
    if (!sims) return false
    nuevas = [sims.map((s, k) => ({ etiqueta: `${POSICIONES[k]}${n}`, posicion: POSICIONES[k], nombre: `Símbolo ${s}`, pantalla: { sim: s } }))]
  } else {
    // Clave: las figuras las genera la tableta, pero el grupo necesita las posiciones A y B
    // para que su paso de la secuencia (A→B) cuente para el dominio
    nuevas = [['A', 'B'].map((p) => ({ etiqueta: `${p}${n}`, posicion: p, nombre: `Figuras (${tipo === 'probar' ? 'nuevas' : 'de enseñanza'})` }))]
  }

  for (const [k, estimulos] of nuevas.entries()) {
    const { data: clase, error } = await supabase
      .from('clases_rft')
      .insert({ programa_alumno_id: programaAlumnoId, nombre: `Clase ${k + 1}`, grupo, tipo_relacion: 'distincion', respuestas_esperadas: {}, opciones_por_fase: {} })
      .select('id')
      .single()
    if (error || !clase) return false
    const { error: e2 } = await supabase.from('estimulos_rft').insert(
      estimulos.map((e) => ({ clase_id: clase.id, etiqueta: e.etiqueta, nombre: e.nombre, posicion: e.posicion, concepto_imagen: e.concepto_imagen ?? null, pantalla: e.pantalla ?? null }))
    )
    if (e2) return false
  }
  return true
}

// El alumno no sabe el color de un conocido del vínculo: se cambia por otro de un color que no
// esté en el set (solo antes de que el set tenga datos)
export async function cambiarConocidoDistincion(supabase: Supabase, programaAlumnoId: string, claseId: string, concepto: string): Promise<{ error?: string; nuevo?: string }> {
  const { data: ref } = await supabase.from('clases_rft').select('grupo').eq('id', claseId).eq('programa_alumno_id', programaAlumnoId).maybeSingle()
  const s = ref ? leerDistincion(ref.grupo) : null
  if (!ref || !s || s.etapa !== 'vinculo') return { error: 'Ese objeto no se puede cambiar' }
  const { count } = await supabase.from('bloques_ensayo_rft').select('id', { count: 'exact', head: true }).eq('programa_alumno_id', programaAlumnoId).eq('grupo', ref.grupo)
  if (count) return { error: 'El set ya tiene datos: no se puede cambiar' }
  const { data: todas } = await supabase.from('clases_rft').select('id, grupo, estimulos_rft(etiqueta, posicion, concepto_imagen)').eq('programa_alumno_id', programaAlumnoId)
  const delGrupo = (todas ?? []).filter((c) => c.grupo === ref.grupo)
  const clase = delGrupo.find((c) => c.estimulos_rft.some((e) => e.posicion === 'A' && e.concepto_imagen === concepto))
  const viejo = clase?.estimulos_rft.find((e) => e.posicion === 'A' && e.concepto_imagen === concepto)
  if (!clase || !viejo) return { error: 'Ese objeto no está en el set' }
  const usados = new Set((todas ?? []).flatMap((c) => c.estimulos_rft.map((e) => e.concepto_imagen).filter((x): x is string => !!x)))
  const enSet = delGrupo.flatMap((c) => c.estimulos_rft).filter((e) => e.posicion === 'A' && e.concepto_imagen !== concepto).map((e) => [...CONOCIDOS_COLOR.ensenar, ...CONOCIDOS_COLOR.probar].find((c) => c.concepto === e.concepto_imagen)?.color)
  const candidatos = [...CONOCIDOS_COLOR.ensenar, ...CONOCIDOS_COLOR.probar].filter((c) => !usados.has(c.concepto) && !enSet.includes(c.color))
  // Primero de la misma lista que el set (la de enseñar o la de los tests)
  const propia = CONOCIDOS_COLOR[s.tipo === 'probar' ? 'probar' : 'ensenar']
  const nuevo = barajarDist(candidatos.filter((c) => propia.includes(c)))[0] ?? barajarDist(candidatos)[0]
  if (!nuevo) return { error: 'No quedan objetos para cambiar' }
  const { error: e1 } = await supabase.from('estimulos_rft').delete().eq('clase_id', clase.id).eq('etiqueta', viejo.etiqueta)
  if (e1) return { error: e1.message }
  const { error: e2 } = await supabase.from('estimulos_rft').insert({ clase_id: clase.id, etiqueta: viejo.etiqueta, nombre: nuevo.nombre, posicion: 'A', concepto_imagen: nuevo.concepto })
  if (e2) return { error: e2.message }
  return { nuevo: nuevo.nombre }
}
