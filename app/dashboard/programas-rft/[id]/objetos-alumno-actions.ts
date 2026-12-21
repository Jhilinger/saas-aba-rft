'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { subirImagenPropia } from '../../imagen-estimulo-actions'
import { GRUPO_PROPIOS, insertarClaseNaming, palabraDe } from '../../naming-generado-servidor'
import { textosServidor } from '../../textos/servidor'

const MAX_NOMBRE = 40

// El programa se ve solo si el usuario tiene acceso al alumno (políticas de programas_alumno)
async function conAcceso(supabase: Awaited<ReturnType<typeof createClient>>, programaAlumnoId: string) {
  if (!programaAlumnoId) return false
  const { data } = await supabase.from('programas_alumno').select('id').eq('id', programaAlumnoId).maybeSingle()
  return !!data
}

// Naming: el terapeuta añade una persona u objeto propio del alumno (nombre y foto). Se
// guarda en el grupo «Objetos del alumno» del PEI y se suma al banco de la categoría. Desde el
// 2026-12-21, cualquier terapeuta con acceso al alumno (no solo quien diseña).
export async function anadirObjetoAlumno(formData: FormData) {
  const t = await textosServidor()
  const supabase = await createClient()
  const programaAlumnoId = String(formData.get('programa_alumno_id') ?? '')
  if (!(await conAcceso(supabase, programaAlumnoId))) return { error: t.objetosAlumno.noSePudo }
  const nombre = String(formData.get('nombre') ?? '').trim().slice(0, MAX_NOMBRE)
  const archivo = formData.get('archivo')
  if (!programaAlumnoId || !nombre) return { error: t.objetosAlumno.faltaNombre }
  if (!(archivo instanceof File)) return { error: t.objetosAlumno.faltaFoto }

  const { data: clases } = await supabase
    .from('clases_rft')
    .select('nombre, estimulos_rft(posicion, nombre)')
    .eq('programa_alumno_id', programaAlumnoId)
    .eq('grupo', GRUPO_PROPIOS)
  const repetido = (clases ?? []).some((c) => {
    const a = c.estimulos_rft.find((e) => e.posicion === 'A')
    return a && palabraDe(a.nombre).toLowerCase() === nombre.toLowerCase()
  })
  if (repetido) return { error: t.objetosAlumno.repetido(nombre) }

  // Primero la foto; después la persona u objeto, ya con ella
  const foto = await subirImagenPropia(archivo, nombre)
  if (foto.error || !foto.concepto) return { error: foto.error ?? t.objetosAlumno.noSePudo }
  const n = (clases ?? []).length + 1
  const claseId = await insertarClaseNaming(
    supabase,
    programaAlumnoId,
    GRUPO_PROPIOS,
    `Propio ${String(n).padStart(2, '0')}`,
    { palabra: nombre, nombreA: `"${nombre}"`, nombreB: nombre, concepto_imagen: foto.concepto, pantalla: null },
    `P${n}`
  )
  if (!claseId) return { error: t.objetosAlumno.noSePudo }
  revalidatePath(`/dashboard/programas-rft/${programaAlumnoId}`)
  return { success: true }
}

// Quita una persona u objeto propio (ya copiado en los sets que lo usaron: sus datos no se tocan)
export async function quitarObjetoAlumno(programaAlumnoId: string, claseId: string) {
  const t = await textosServidor()
  const supabase = await createClient()
  if (!(await conAcceso(supabase, programaAlumnoId))) return { error: t.objetosAlumno.noSePudo }
  const { data: clase } = await supabase.from('clases_rft').select('id, grupo').eq('id', claseId).eq('programa_alumno_id', programaAlumnoId).maybeSingle()
  if (!clase || clase.grupo !== GRUPO_PROPIOS) return { error: t.objetosAlumno.noSePudo }
  const { error: e1 } = await supabase.from('estimulos_rft').delete().eq('clase_id', claseId)
  if (e1) return { error: e1.message }
  const { error: e2 } = await supabase.from('clases_rft').delete().eq('id', claseId)
  if (e2) return { error: e2.message }
  revalidatePath(`/dashboard/programas-rft/${programaAlumnoId}`)
  return { success: true }
}
