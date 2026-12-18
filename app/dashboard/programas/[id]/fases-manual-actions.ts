'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { esManual } from '../../imitacion-generada'
import { cargarFases, superadasManual } from '../../imitacion-generada-servidor'
import { puedeDisenar, SIN_PERMISO_DISENO } from '../../permisos'

// Programas con fases de gestión manual (Imitación motora): el terapeuta crea los conjuntos de
// cada fase (con modelos del banco o propios) y da la fase por superada

const rutaFase = (programaAlumnoId: string, fase: string) => `/dashboard/programas/${programaAlumnoId}/fase/${fase}`

export async function marcarFaseSuperada(programaAlumnoId: string, fase: string, superada: boolean) {
  const supabase = await createClient()
  if (!(await puedeDisenar(supabase))) return { error: SIN_PERMISO_DISENO }
  const d = await cargarFases(supabase, programaAlumnoId)
  if (!d || !esManual(d.def) || !d.def.fases.some((f) => f.id === fase)) return { error: 'Fase no encontrada.' }
  const lista = superadasManual(d)
  if (superada) lista.add(fase)
  else lista.delete(fase)
  const orden = d.def.fases.map((f) => f.id).filter((f) => lista.has(f))
  const { error } = await supabase.from('programas_alumno').update({ fases_superadas: orden }).eq('id', programaAlumnoId)
  if (error) return { error: error.message }
  revalidatePath(`/dashboard/programas/${programaAlumnoId}`, 'layout')
  revalidatePath(`/dashboard/alumnos/${d.programa.alumno_id}`, 'layout')
  return { success: true }
}

export async function crearConjuntoFase(
  programaAlumnoId: string,
  fase: string,
  nombre: string,
  modelos: { nombre: string; modelo_id: string | null }[]
) {
  const supabase = await createClient()
  if (!(await puedeDisenar(supabase))) return { error: SIN_PERMISO_DISENO }
  const d = await cargarFases(supabase, programaAlumnoId)
  if (!d || !esManual(d.def) || !d.def.fases.some((f) => f.id === fase)) return { error: 'Fase no encontrada.' }
  const limpio = nombre.trim()
  if (!limpio) return { error: 'Ponga un nombre al conjunto.' }
  const { data: conjunto, error } = await supabase
    .from('conjuntos_estimulos_alumno')
    .insert({
      programa_alumno_id: programaAlumnoId,
      nombre: limpio,
      orden: d.maxOrden + 1,
      paso: { gen: d.def.gen, fase, etapa: 'manual', ronda: 1 },
    })
    .select('id')
    .single()
  if (error || !conjunto) return { error: error?.message ?? 'No se ha podido crear el conjunto.' }
  const vistos = new Set<string>()
  const filas = modelos
    .map((m) => ({ nombre: m.nombre.trim(), modelo_id: m.modelo_id }))
    .filter((m) => m.nombre && !vistos.has(m.nombre.toLowerCase()) && vistos.add(m.nombre.toLowerCase()))
    .map((m, i) => ({ conjunto_id: conjunto.id, nombre: m.nombre, modelo_id: m.modelo_id, orden: i + 1 }))
  if (filas.length) {
    const { error: errorEst } = await supabase.from('estimulos_alumno').insert(filas)
    if (errorEst) return { error: errorEst.message }
  }
  revalidatePath(rutaFase(programaAlumnoId, fase))
  return { success: true }
}
