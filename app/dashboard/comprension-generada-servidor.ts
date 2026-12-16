import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { esGrupoComprension, estadoComprension, nombreComprension, type PreguntaAprendida } from './comprension-generada'
import { leerSecuencia, secuenciaDelGrupo } from './secuencia-rft'
import { coerceNivelRft } from './niveles-rft'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Programa de Comprensión Relacional: el que tiene pasos «Comprensión *» en la secuencia
export const usaComprensionGenerada = (secuencia: Json | null | undefined) => leerSecuencia(secuencia).some((p) => p.grupo?.startsWith('Comprensión *'))

type ClaseC = { id: string; grupo: string; consignas: Json | null; estimulos_rft: { posicion: string | null; nombre: string }[] }
type DominioC = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean }

// Fases 1–5 terminadas: todos sus grupos con todos sus pasos dominados
export function fasesBaseTerminadas(secuencia: Json | null | undefined, nivel: unknown, clases: ClaseC[], dominio: DominioC[]) {
  const grupos = [...new Set(clases.map((c) => c.grupo))].filter((g) => !esGrupoComprension(g))
  if (!grupos.length) return false
  return grupos.every((g) => {
    const posiciones = [...new Set(clases.filter((c) => c.grupo === g).flatMap((c) => c.estimulos_rft.map((e) => e.posicion).filter((x): x is string => !!x)))]
    const pasos = secuenciaDelGrupo(secuencia, coerceNivelRft(nivel as string), posiciones, g)
    return pasos.every((p) => dominio.some((d) => d.grupo === g && d.fase === p.fase && d.posicion_origen === p.origen && d.posicion_destino === p.destino && d.dominado))
  })
}

const limpiar = (s: string) => s.replace(/^["«“]+|["»”]+$/g, '').trim()
// Preguntas sin imagen ya aprendidas (consignas de test A→C y C→A de las fases 1.3–5)
export function preguntasAprendidas(clases: ClaseC[]): PreguntaAprendida[] {
  return clases.flatMap((c) => {
    const tipo = /^(.+) · Grupo \d+$/.exec(c.grupo)?.[1]
    if (!tipo || tipo.startsWith('1.1') || tipo.startsWith('1.2')) return []
    const cons = (c.consignas ?? {}) as Record<string, string>
    const a = c.estimulos_rft.find((e) => e.posicion === 'A')
    const cc = c.estimulos_rft.find((e) => e.posicion === 'C')
    if (!a || !cc) return []
    const lista: PreguntaAprendida[] = []
    if (cons['test_combinatorio:A→C']) lista.push({ tipo: `${tipo} · A→C`, pregunta: cons['test_combinatorio:A→C'], respuesta: limpiar(cc.nombre) })
    if (cons['test_combinatorio:C→A']) lista.push({ tipo: `${tipo} · C→A`, pregunta: cons['test_combinatorio:C→A'], respuesta: limpiar(a.nombre) })
    return lista
  })
}

// Deja preparado el grupo que toca de las fases 6 y 7 (una clase sin estímulos)
export async function asegurarComprension(supabase: Supabase, programaAlumnoId: string): Promise<boolean> {
  const { data: programa } = await supabase.from('programas_alumno').select('id, secuencia_rft, nivel_rft').eq('id', programaAlumnoId).maybeSingle()
  if (!programa || !usaComprensionGenerada(programa.secuencia_rft)) return false
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('id, grupo, consignas, estimulos_rft(posicion, nombre)').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado').eq('programa_alumno_id', programaAlumnoId),
  ])
  if (!fasesBaseTerminadas(programa.secuencia_rft, programa.nivel_rft, (clases ?? []) as ClaseC[], dominio ?? [])) return false
  const estado = estadoComprension((clases ?? []).map((c) => c.grupo), dominio ?? [])
  if (!estado.crear) return false
  const { error } = await supabase.from('clases_rft').insert({
    programa_alumno_id: programaAlumnoId,
    nombre: 'Clase 1',
    grupo: nombreComprension(estado.siguienteN, estado.crear.fase, estado.crear.rol),
    tipo_relacion: 'coordinacion',
    respuestas_esperadas: {},
    opciones_por_fase: {},
  })
  return !error
}
