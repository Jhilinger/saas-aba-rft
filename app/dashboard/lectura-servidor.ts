import type { createClient } from '@/utils/supabase/server'
import { secuenciaDelGrupo } from './secuencia-rft'
import { coerceNivelRft } from './niveles-rft'

type Supabase = Awaited<ReturnType<typeof createClient>>

// «Leer» (4.1, decidido con el usuario el 2026-12-16): un programa con fases «1 Letras», «2 Vocales
// y sílabas», «3 Palabras», «4 Oraciones y textos» (grupos «<fase> · Grupo N»).
export const ID_LEER = 'c4f1a8e2-7b3d-4e95-a6c1-2d8f5b9e3a71'

// Fase de «Leer» que debería tener superada antes de cada fase de dictado de «Escribir»
export const LECTURA_DEL_DICTADO: Record<string, string> = {
  dSilabas: '2 Vocales y sílabas',
  dPalabras: '3 Palabras',
  dOraciones: '4 Oraciones y textos',
}

// ¿Tiene superada esa fase de «Leer» (todos sus grupos con todos sus pasos dominados)?
// 'sinPrograma' si «Leer» no está en su PEI
export async function faseLecturaSuperada(supabase: Supabase, alumnoId: string, fase: string): Promise<boolean | 'sinPrograma'> {
  const { data: copia } = await supabase
    .from('programas_alumno')
    .select('id, secuencia_rft, nivel_rft')
    .eq('alumno_id', alumnoId)
    .eq('programa_base_id', ID_LEER)
    .limit(1)
    .maybeSingle()
  if (!copia) return 'sinPrograma'
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('grupo, estimulos_rft(posicion)').eq('programa_alumno_id', copia.id).like('grupo', `${fase} · %`),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino').eq('programa_alumno_id', copia.id).eq('dominado', true).like('grupo', `${fase} · %`),
  ])
  const grupos = [...new Set((clases ?? []).map((c) => c.grupo as string))]
  if (!grupos.length) return false
  return grupos.every((g) => {
    const posiciones = [...new Set((clases ?? []).filter((c) => c.grupo === g).flatMap((c) => c.estimulos_rft.map((e) => e.posicion).filter((x): x is string => !!x)))]
    const pasos = secuenciaDelGrupo(copia.secuencia_rft, coerceNivelRft(copia.nivel_rft as string), posiciones, g)
    return pasos.every((p) => (dominio ?? []).some((d) => d.grupo === g && d.fase === p.fase && d.posicion_origen === p.origen && d.posicion_destino === p.destino))
  })
}
