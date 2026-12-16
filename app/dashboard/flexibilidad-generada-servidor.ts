import type { createClient } from '@/utils/supabase/server'
import { estadoFlex, nombreFlex, usaFlexGenerada } from './flexibilidad-generada'

type Supabase = Awaited<ReturnType<typeof createClient>>

// «Flexibilidad y Fluidez Cognitiva»: deja preparado el grupo del paso que toca (una clase sin
// estímulos: los ensayos los genera la tableta)
export async function asegurarFlex(supabase: Supabase, programaAlumnoId: string): Promise<boolean> {
  const { data: programa } = await supabase.from('programas_alumno').select('id, secuencia_rft').eq('id', programaAlumnoId).maybeSingle()
  if (!programa || !usaFlexGenerada(programa.secuencia_rft)) return false
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('grupo').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado').eq('programa_alumno_id', programaAlumnoId),
  ])
  const estado = estadoFlex((clases ?? []).map((c) => c.grupo), dominio ?? [])
  if (!estado.crear) return false
  const { error } = await supabase.from('clases_rft').insert({
    programa_alumno_id: programaAlumnoId,
    nombre: 'Clase 1',
    grupo: nombreFlex(estado.siguienteN, estado.crear.fase, estado.crear.etapa),
    tipo_relacion: 'coordinacion',
    respuestas_esperadas: {},
    opciones_por_fase: {},
  })
  return !error
}
