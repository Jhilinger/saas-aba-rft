'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { BANCO_IMITACION, FASES_CON_BANCO, type FaseImitacion } from '../../imitacion-generada'
import { asegurarImitacion, cargarImitacion, crearUnoAUno, sinVer } from '../../imitacion-generada-servidor'
import { puedeDisenar, SIN_PERMISO_DISENO } from '../../permisos'

export async function ensenarUnoAUno(programaAlumnoId: string) {
  const supabase = await createClient()
  const ok = await crearUnoAUno(supabase, programaAlumnoId)
  revalidatePath(`/dashboard/programas/${programaAlumnoId}`)
  return ok ? { success: true } : { error: 'Ahora no toca enseñar uno a uno.' }
}

// «No tengo este objeto» / «Cambiar por otro»: solo antes del primer bloque del conjunto
export async function cambiarModelo(programaAlumnoId: string, estimuloId: string) {
  const supabase = await createClient()
  const d = await cargarImitacion(supabase, programaAlumnoId)
  if (!d) return { error: 'Programa no encontrado' }
  const c = d.conjuntos.find((x) => x.estimulos.some((e) => e.id === estimuloId))
  const e = c?.estimulos.find((x) => x.id === estimuloId)
  if (!c || !e) return { error: 'Modelo no encontrado' }
  if (c.bloques.length > 0) return { error: 'Este conjunto ya tiene datos: no se puede cambiar el modelo.' }
  if (!FASES_CON_BANCO.includes(c.paso.fase) || !e.modelo_id || !['sondeo', 'ensenar'].includes(c.paso.etapa)) return { error: 'Este modelo no se puede cambiar.' }
  const nuevo = sinVer(d, c.paso.fase)[0]
  if (!nuevo) return { error: 'No quedan modelos nuevos en esta fase.' }
  // Sin datos todavía: se sustituye el estímulo (los estímulos no se editan, se borran y crean)
  const { error } = await supabase.from('estimulos_alumno').insert({ conjunto_id: c.id, nombre: nuevo.nombre, modelo_id: nuevo.id, orden: e.orden })
  if (error) return { error: error.message }
  await supabase.from('estimulos_alumno').delete().eq('id', estimuloId)
  await supabase
    .from('programas_alumno')
    .update({ modelos_descartados: [...d.programa.modelos_descartados, e.modelo_id] })
    .eq('id', programaAlumnoId)
  revalidatePath(`/dashboard/programas/${programaAlumnoId}`)
  return { success: true }
}

// Modelo nuevo para la clínica o solo para este alumno (quien diseña)
export async function anadirModelo(programaAlumnoId: string, fase: string, nombre: string, paraAlumno: boolean) {
  const supabase = await createClient()
  if (!(await puedeDisenar(supabase))) return { error: SIN_PERMISO_DISENO }
  const texto = nombre.trim().replace(/\s+/g, ' ')
  if (texto.length < 3 || texto.length > 120) return { error: 'Escriba el modelo en una frase corta.' }
  if (!FASES_CON_BANCO.includes(fase as FaseImitacion)) return { error: 'Fase no válida' }
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }
  const { data: perfil } = await supabase.from('perfiles').select('clinica_id').eq('id', user.id).single()
  if (!perfil?.clinica_id) return { error: 'Su usuario no pertenece a una clínica.' }
  const d = await cargarImitacion(supabase, programaAlumnoId)
  if (!d) return { error: 'Programa no encontrado' }
  const texto1 = texto.charAt(0).toUpperCase() + texto.slice(1)
  const { data: modelo, error } = await supabase
    .from('modelos_banco')
    .insert({ banco: BANCO_IMITACION, fase, nombre: texto1, clinica_id: perfil.clinica_id, alumno_id: paraAlumno ? d.programa.alumno_id : null })
    .select('id')
    .single()
  if (error || !modelo) return { error: error?.message ?? 'No se pudo guardar' }
  // Del alumno: entra en el conjunto de enseñanza en curso de esa fase, si lo hay
  if (paraAlumno) {
    const enCurso = d.conjuntos.find((c) => c.paso.fase === fase && c.paso.etapa === 'ensenar' && c.estado === 'adquisicion')
    if (enCurso)
      await supabase.from('estimulos_alumno').insert({ conjunto_id: enCurso.id, nombre: texto1, modelo_id: modelo.id, orden: enCurso.estimulos.length + 1 })
  }
  await asegurarImitacion(supabase, programaAlumnoId)
  revalidatePath(`/dashboard/programas/${programaAlumnoId}`)
  return { success: true }
}

export async function retirarModelo(programaAlumnoId: string, modeloId: string) {
  const supabase = await createClient()
  if (!(await puedeDisenar(supabase))) return { error: SIN_PERMISO_DISENO }
  const { error } = await supabase.from('modelos_banco').update({ activo: false }).eq('id', modeloId).not('clinica_id', 'is', null)
  if (error) return { error: error.message }
  revalidatePath(`/dashboard/programas/${programaAlumnoId}`)
  return { success: true }
}
