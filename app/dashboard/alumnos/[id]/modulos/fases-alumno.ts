import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { defPorBase, esManual } from '../../../imitacion-generada'
import { cargarFases, estadoFasesManual, recorrido } from '../../../imitacion-generada-servidor'
import { fasesDe } from '../../../naming-programas'
import { resumenFasesRft, type ClaseGrupo, type ResumenFases } from '../../../fases-programa'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Fases superadas de cada programa del alumno (por programa base), para el progreso de la ficha y
// de cada área (usuario, 2026-12-18). Los programas ABA con fases (imitación, vocal, oyente,
// escribir) usan el recorrido de su motor, sin contar las fases opcionales; los RFT, las mismas
// funciones de estado que su hoja de ruta (fases-programa.ts)
export async function cargarFasesAlumno(supabase: Supabase, alumnoId: string): Promise<Map<string, ResumenFases>> {
  const { data: copias } = await supabase
    .from('programas_alumno')
    .select('id, tipo, programa_base_id, secuencia_rft, nivel_rft')
    .eq('alumno_id', alumnoId)
  const resultado = new Map<string, ResumenFases>()
  const lista = (copias ?? []).filter((c) => c.programa_base_id)

  const rft = lista.filter((c) => c.tipo === 'rft')
  const ids = rft.map((c) => c.id)
  const [{ data: clases }, { data: dominio }] = ids.length
    ? await Promise.all([
        supabase.from('clases_rft').select('programa_alumno_id, grupo, estimulos_rft(posicion, concepto_imagen, pantalla)').in('programa_alumno_id', ids),
        supabase
          .from('dominio_rft_fases')
          .select('programa_alumno_id, grupo, fase, posicion_origen, posicion_destino, forma_respuesta, dominado, via_entrenamiento')
          .in('programa_alumno_id', ids),
      ])
    : [{ data: [] }, { data: [] }]
  for (const c of rft) {
    const deEste: ClaseGrupo[] = (clases ?? [])
      .filter((x) => x.programa_alumno_id === c.id)
      .map((x) => ({ grupo: x.grupo, posiciones: x.estimulos_rft.map((e) => e.posicion).filter((p): p is string => !!p) }))
    const dom = (dominio ?? []).filter((d) => d.programa_alumno_id === c.id)
    const fasesNaming = fasesDe(c.programa_base_id, (clases ?? []).filter((x) => x.programa_alumno_id === c.id))
    const r = resumenFasesRft({ secuencia_rft: c.secuencia_rft as Json, nivel_rft: c.nivel_rft }, deEste, dom, fasesNaming)
    if (r.total) resultado.set(c.programa_base_id!, r)
  }

  // Uno a uno y con un reintento: la consulta de los conjuntos con sus ensayos es pesada y, si se
  // lanzan varias a la vez, alguna se corta por tiempo (cargarFases devuelve entonces null)
  const conFases = lista.filter((c) => c.tipo !== 'rft' && defPorBase(c.programa_base_id))
  for (const c of conFases) {
    const d = (await cargarFases(supabase, c.id)) ?? (await cargarFases(supabase, c.id))
    if (!d) continue
    // Gestión manual: las fases que ha dado por superadas el terapeuta
    if (esManual(d.def)) {
      const fm = estadoFasesManual(d)
      if (fm.length) resultado.set(c.programa_base_id!, { hechas: fm.filter((f) => f.superada).length, total: fm.length, partes: fm.map((f) => f.pct) })
      continue
    }
    // Sin contar las opcionales ni el emparejamiento sin empezar (no bloquea ni cuenta para terminar)
    const opcionales = new Set(d.def.fases.filter((f) => f.opcional).map((f) => f.id))
    const fases = recorrido(d).fases.filter((f) => !opcionales.has(f.fase) && f.estado !== 'opcional')
    // En la barra: superada entera; en curso, a medias; pendiente o bloqueada, vacía
    if (fases.length)
      resultado.set(c.programa_base_id!, {
        hechas: fases.filter((f) => f.estado === 'superada').length,
        total: fases.length,
        partes: fases.map((f) => (f.estado === 'superada' ? 100 : f.estado === 'en_curso' ? 50 : 0)),
      })
  }
  return resultado
}
