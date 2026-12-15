import type { createClient } from '@/utils/supabase/server'
import { estadoLenguaje, nombreLenguaje, usaLenguajeGenerado } from './lenguaje-generado'
import { esGrupoRed, estadoRed } from './red-generada'

type Supabase = Awaited<ReturnType<typeof createClient>>

// «Generalizar al lenguaje»: se abre al derivar las redes (Coordinación). Deja preparado el
// grupo que toca (una clase sin estímulos: las historias las genera la tableta)
export async function asegurarLenguaje(supabase: Supabase, programaAlumnoId: string): Promise<boolean> {
  const { data: programa } = await supabase.from('programas_alumno').select('id, secuencia_rft').eq('id', programaAlumnoId).maybeSingle()
  if (!programa || !usaLenguajeGenerado(programa.secuencia_rft)) return false
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('grupo').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento').eq('programa_alumno_id', programaAlumnoId),
  ])
  const grupos = (clases ?? []).map((c) => c.grupo)
  const redes = grupos.filter(esGrupoRed)
  if (!redes.length || !estadoRed(redes, dominio ?? []).derivada) return false
  const estado = estadoLenguaje(grupos, dominio ?? [])
  if (!estado.crear) return false
  const { error } = await supabase.from('clases_rft').insert({
    programa_alumno_id: programaAlumnoId,
    nombre: 'Clase 1',
    grupo: nombreLenguaje(estado.siguienteN, estado.crear.rol, estado.crear.nivel),
    tipo_relacion: 'coordinacion',
    respuestas_esperadas: {},
    opciones_por_fase: {},
  })
  return !error
}
