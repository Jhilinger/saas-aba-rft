'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { puedeDisenar } from '../../../permisos'
import { usaNamingGenerado } from '../../../naming-generado'
import { textosServidor } from '../../../textos/servidor'
import { importarPrograma } from '../actions'

// Categorías propias del Naming (usuario, 2026-12-22): cualquier terapeuta crea una categoría nueva
// para todo el centro o solo para un alumno. Es un programa base del centro con la configuración de
// un Naming de la app (PLANTILLA), en el dominio «Categorías propias». Se crea con el cliente de
// servicio tras comprobar el acceso al alumno; la renombra o la borra quien la creó o quien diseña,
// y solo se borra si ningún alumno tiene datos en ella.

// «Naming: Deportes»: un Naming de objetos de la app, sin nada propio de su categoría
const PLANTILLA = '14e34e97-f0b4-4d15-9f8c-4a053b694ae9'
const MAX_NOMBRE = 40
const PREFIJO = 'Naming: '

type Supabase = Awaited<ReturnType<typeof createClient>>

async function dominioPropias(supabase: Supabase) {
  const { data } = await supabase.from('dominios_curriculo').select('id').eq('nivel', 2).eq('nombre', 'Categorías propias').maybeSingle()
  return data?.id ?? null
}

// ¿Ya hay una categoría con ese nombre para este alumno (de la app o del centro)?
async function nombreOcupado(supabase: Supabase, alumno: { id: string; clinica_id: string | null }, nombre: string, salvo?: string) {
  const { data } = await supabase.from('programas_base').select('id, nombre, clinica_id, alumno_id, secuencia_rft').ilike('nombre', `${PREFIJO}${nombre}`)
  return (data ?? []).some(
    (p) => p.id !== salvo && usaNamingGenerado(p.secuencia_rft) && (!p.clinica_id || p.clinica_id === alumno.clinica_id) && (!p.alumno_id || p.alumno_id === alumno.id)
  )
}

export async function crearCategoriaNaming(alumnoId: string, nombreDado: string, soloAlumno: boolean): Promise<{ href?: string; error?: string }> {
  const T = (await textosServidor()).categoriasNaming
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: T.noSePudo }
  const nombre = nombreDado.trim().replace(/\s+/g, ' ').slice(0, MAX_NOMBRE)
  if (!nombre) return { error: T.faltaNombre }
  // El acceso al alumno lo dan las políticas de alumnos
  const { data: alumno } = await supabase.from('alumnos').select('id, clinica_id').eq('id', alumnoId).maybeSingle()
  const { data: perfil } = await supabase.from('perfiles').select('clinica_id, rol').eq('id', user.id).single()
  if (!alumno?.clinica_id || !perfil || perfil.clinica_id !== alumno.clinica_id || !['terapeuta', 'clinica_admin'].includes(perfil.rol)) return { error: T.noSePudo }
  if (await nombreOcupado(supabase, alumno, nombre)) return { error: T.repetida(nombre) }
  const dominio = await dominioPropias(supabase)
  if (!dominio) return { error: T.noSePudo }

  const admin = createAdminClient()
  const [{ data: plantilla }, { data: ultimos }] = await Promise.all([
    admin
      .from('programas_base')
      .select('tipo, tipo_relacion, nivel_rft, area, ayudas_posibles, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, formato_recogida, direccion_objetivo, direccion_cadena, tipo_respuesta, opciones_respuesta, respuesta_por_fase, secuencia_rft, consignas, actividad_tablet, opciones_clase, alternar_ejemplares, cruzar_formas, emparejamiento_respondiente, solo_texto')
      .eq('id', PLANTILLA)
      .single(),
    admin.from('programas_base').select('orden').eq('dominio_id', dominio).order('orden', { ascending: false }).limit(1),
  ])
  if (!plantilla) return { error: T.noSePudo }
  const { data: base, error } = await admin
    .from('programas_base')
    .insert({
      ...plantilla,
      area: 'Categorías propias',
      nombre: `${PREFIJO}${nombre}`,
      dominio_id: dominio,
      orden: (ultimos?.[0]?.orden ?? 0) + 1,
      clinica_id: alumno.clinica_id,
      creado_por: user.id,
      visibilidad: 'clinica',
      alumno_id: soloAlumno ? alumno.id : null,
      activo: true,
      requiere_adaptacion: false,
    })
    .select('id')
    .single()
  if (error || !base) return { error: error?.message ?? T.noSePudo }

  // Empezada ya en este alumno
  const r = await importarPrograma(alumnoId, base.id)
  if ('error' in r && r.error) {
    await admin.from('programas_base').delete().eq('id', base.id)
    return { error: r.error }
  }
  const { data: copia } = await supabase.from('programas_alumno').select('id').eq('alumno_id', alumnoId).eq('programa_base_id', base.id).maybeSingle()
  revalidatePath(`/dashboard/alumnos/${alumnoId}`, 'layout')
  return { href: copia ? `/dashboard/programas-rft/${copia.id}` : `/dashboard/alumnos/${alumnoId}/modulos/n` }
}

// La categoría del centro y si el usuario la puede gestionar (la creó o diseña)
async function categoriaGestionable(supabase: Supabase, baseId: string) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: base } = await supabase.from('programas_base').select('id, nombre, clinica_id, alumno_id, creado_por, secuencia_rft').eq('id', baseId).maybeSingle()
  if (!base?.clinica_id || !usaNamingGenerado(base.secuencia_rft)) return null
  if (base.creado_por !== user.id && !(await puedeDisenar(supabase))) return null
  return base
}

export async function renombrarCategoriaNaming(baseId: string, programaAlumnoId: string, nombreDado: string): Promise<{ error?: string }> {
  const T = (await textosServidor()).categoriasNaming
  const supabase = await createClient()
  const base = await categoriaGestionable(supabase, baseId)
  if (!base) return { error: T.sinPermiso }
  const nombre = nombreDado.trim().replace(/\s+/g, ' ').slice(0, MAX_NOMBRE)
  if (!nombre) return { error: T.faltaNombre }
  const { data: copia } = await supabase.from('programas_alumno').select('alumno_id, alumnos(id, clinica_id)').eq('id', programaAlumnoId).maybeSingle()
  const alumno = copia?.alumnos as { id: string; clinica_id: string | null } | null
  if (!alumno) return { error: T.noSePudo }
  if (await nombreOcupado(supabase, alumno, nombre, baseId)) return { error: T.repetida(nombre) }
  const admin = createAdminClient()
  const nuevo = `${PREFIJO}${nombre}`
  const { error } = await admin.from('programas_base').update({ nombre: nuevo }).eq('id', baseId)
  if (error) return { error: error.message }
  // Las copias en los alumnos llevan el nombre (título, informes)
  await admin.from('programas_alumno').update({ nombre: nuevo }).eq('programa_base_id', baseId)
  revalidatePath(`/dashboard/programas-rft/${programaAlumnoId}`, 'layout')
  revalidatePath(`/dashboard/alumnos/${alumno.id}`, 'layout')
  return {}
}

export async function borrarCategoriaNaming(baseId: string, programaAlumnoId: string): Promise<{ href?: string; error?: string }> {
  const T = (await textosServidor()).categoriasNaming
  const supabase = await createClient()
  const base = await categoriaGestionable(supabase, baseId)
  if (!base) return { error: T.sinPermiso }
  const admin = createAdminClient()
  const { data: copias } = await admin.from('programas_alumno').select('id, alumno_id').eq('programa_base_id', baseId)
  const ids = (copias ?? []).map((c) => c.id)
  if (ids.length) {
    const { count } = await admin.from('bloques_ensayo_rft').select('id', { count: 'exact', head: true }).in('programa_alumno_id', ids)
    if (count) return { error: T.conDatos }
    await admin.from('clases_rft').delete().in('programa_alumno_id', ids)
    await admin.from('programas_alumno').delete().in('id', ids)
  }
  const { error } = await admin.from('programas_base').delete().eq('id', baseId)
  if (error) return { error: error.message }
  const alumnoId = copias?.find((c) => c.id === programaAlumnoId)?.alumno_id
  if (alumnoId) revalidatePath(`/dashboard/alumnos/${alumnoId}`, 'layout')
  return { href: alumnoId ? `/dashboard/alumnos/${alumnoId}/modulos/n` : '/dashboard' }
}
