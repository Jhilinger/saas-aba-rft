import type { createClient } from '@/utils/supabase/server'
import { DIAS_MANTENIMIENTO } from '../../siguiente-paso'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Sondas de mantenimiento pendientes (programas relacionales dominados): a las 2 y a
// las 4 semanas del último bloque (Barry, Neufeld y Stewart, 2024; Tarbox et al., 2011),
// con la misma regla que los «siguientes pasos» de cada grupo. Lo usan el PEI y la ficha
export async function cargarMantenimientoPendiente(
  supabase: Supabase,
  programas: { id: string; nombre: string; tipo: string; estado: string }[]
) {
  const dominadosRft = programas.filter((p) => p.tipo === 'rft' && (p.estado === 'dominado' || p.estado === 'mantenimiento'))
  if (!dominadosRft.length) return []
  const { data: bloquesRft } = await supabase
    .from('bloques_ensayo_rft')
    .select('programa_alumno_id, fase, fecha')
    .in('programa_alumno_id', dominadosRft.map((p) => p.id))
  const hoy = Date.now()
  return dominadosRft.flatMap((p) => {
    const delPrograma = (bloquesRft ?? []).filter((b) => b.programa_alumno_id === p.id)
    const ultima = delPrograma.filter((b) => b.fase !== 'mantenimiento').map((b) => b.fecha).sort().at(-1)
    if (!ultima) return []
    const dias = (hoy - new Date(ultima).getTime()) / 86400000
    const hechas = delPrograma.filter((b) => b.fase === 'mantenimiento' && b.fecha > ultima).length
    const toca = DIAS_MANTENIMIENTO.findIndex((umbral, i) => dias >= umbral && hechas <= i)
    return toca >= 0 ? [{ id: p.id, nombre: p.nombre, semanas: DIAS_MANTENIMIENTO[toca] / 7, dias: Math.floor(dias) }] : []
  })
}
