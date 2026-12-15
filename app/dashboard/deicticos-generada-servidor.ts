import type { createClient } from '@/utils/supabase/server'
import { esGrupoSondasDeicticas, estadoDeicticos, nombreDeictico, nombreSondasDeicticas, usaDeicticosGenerada } from './deicticos-generada'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Deja preparado el grupo de la parte que toca de «Derivar Relaciones Deícticas» (una clase sin
// estímulos: la fase 1 se hace con material real y la tableta genera los ensayos)
export async function asegurarDeicticos(supabase: Supabase, programaAlumnoId: string): Promise<boolean> {
  const { data: programa } = await supabase.from('programas_alumno').select('id, secuencia_rft').eq('id', programaAlumnoId).maybeSingle()
  if (!programa || !usaDeicticosGenerada(programa.secuencia_rft)) return false
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('grupo').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado').eq('programa_alumno_id', programaAlumnoId),
  ])
  const estado = estadoDeicticos((clases ?? []).map((c) => c.grupo), dominio ?? [])
  if (!estado.crear) return false
  const { error } = await supabase.from('clases_rft').insert({
    programa_alumno_id: programaAlumnoId,
    nombre: 'Clase 1',
    grupo: nombreDeictico(estado.siguienteN, estado.crear),
    tipo_relacion: 'deictica',
    respuestas_esperadas: {},
    opciones_por_fase: {},
  })
  return !error
}

// Grupo de las sondas (fase 3): lo crea la primera vez que el terapeuta las pide
export async function asegurarSondasDeicticas(supabase: Supabase, programaAlumnoId: string): Promise<{ grupo: string; claseId: string } | null> {
  const { data: clases } = await supabase.from('clases_rft').select('id, grupo').eq('programa_alumno_id', programaAlumnoId)
  const hay = (clases ?? []).find((c) => esGrupoSondasDeicticas(c.grupo))
  if (hay) return { grupo: hay.grupo, claseId: hay.id }
  const n = Math.max(0, ...(clases ?? []).map((c) => Number(/^Deíctico (\d+) · /.exec(c.grupo)?.[1] ?? 0))) + 1
  const grupo = nombreSondasDeicticas(n)
  const { data, error } = await supabase
    .from('clases_rft')
    .insert({ programa_alumno_id: programaAlumnoId, nombre: 'Clase 1', grupo, tipo_relacion: 'deictica', respuestas_esperadas: {}, opciones_por_fase: {} })
    .select('id')
    .single()
  return error || !data ? null : { grupo, claseId: data.id }
}
