'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import type { PreferenciasRefuerzo } from './refuerzo-tablet'

// Guarda el refuerzo de la tableta del alumno (RLS: el terapeuta solo puede cambiar a sus
// alumnos y el administrador a los de su centro)
export async function guardarRefuerzoAlumno(alumnoId: string, preferencias: PreferenciasRefuerzo) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('alumnos')
    .update({ refuerzo_tableta: { fichas: !!preferencias.fichas, sonido: !!preferencias.sonido } })
    .eq('id', alumnoId)
    .select('id')
  if (error) return { error: error.message }
  if (!data?.length) return { error: 'No tiene permiso para cambiar este alumno.' }
  revalidatePath('/dashboard/programas-rft', 'layout')
  revalidatePath('/dashboard/tomar-datos/rft', 'layout')
  revalidatePath(`/dashboard/alumnos/${alumnoId}/reforzadores`)
  return { success: true }
}
