'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'
import { subirImagenPropia } from '../../imagen-estimulo-actions'
import { GRUPO_PROPIOS, usaNamingGenerado } from '../../naming-generado'
import { insertarClaseNaming } from '../../naming-generado-servidor'
import { MAX_SET, MIN_SET, nombreSet, OPCIONES_MIN, siguienteSet, VERSIONES } from '../../naming-sets'
import { bancoSet, type ItemBanco, type SetNaming } from '../../naming-sets-servidor'
import { textosServidor } from '../../textos/servidor'
import { puedeDisenar } from '../../permisos'

// Sets del terapeuta en Naming (naming-sets.ts). Los crea cualquier terapeuta con acceso al
// alumno: las políticas de clases_rft lo comprueban al insertar

const MAX_NOMBRE = 40

export async function cargarBancoSet(programaAlumnoId: string): Promise<{ items: ItemBanco[]; sets: SetNaming[] }> {
  const supabase = await createClient()
  const { items, sets } = await bancoSet(supabase, programaAlumnoId)
  return { items, sets }
}

// Crea el set con los ítems elegidos (claves de bancoSet), en el orden en que se eligieron
export async function crearSet(programaAlumnoId: string, claves: string[]): Promise<{ grupo?: string; error?: string }> {
  const T = (await textosServidor()).setsNaming
  const supabase = await createClient()
  const unicas = [...new Set(claves)]
  if (unicas.length < MIN_SET || unicas.length > MAX_SET) return { error: T.cuantos(MIN_SET, MAX_SET) }
  const { items, sets } = await bancoSet(supabase, programaAlumnoId)
  const elegidos = unicas.map((c) => items.find((i) => i.clave === c))
  if (elegidos.some((i) => !i)) return { error: T.noEncontrado }
  const malo = elegidos.find((i) => i!.versiones < VERSIONES || i!.estado === 'enCurso' || i!.estado === 'aprendido')
  if (malo) return { error: malo.versiones < VERSIONES ? T.faltanVersiones(malo.palabra) : T.yaUsado(malo.palabra) }
  const grupo = nombreSet(siguienteSet(sets.map((s) => s.grupo)))
  const n = siguienteSet(sets.map((s) => s.grupo))
  for (const [k, i] of elegidos.entries()) {
    const id = await insertarClaseNaming(supabase, programaAlumnoId, grupo, `Clase ${k + 1}`, { palabra: i!.palabra, nombreA: i!.nombreA, nombreB: i!.nombreB, concepto_imagen: i!.concepto_imagen, pantalla: i!.pantalla }, `${n}.${k + 1}`)
    if (!id) {
      // Sin permiso o error: no dejar un set a medias
      await supabase.from('clases_rft').delete().eq('programa_alumno_id', programaAlumnoId).eq('grupo', grupo)
      return { error: T.noSePudo }
    }
  }
  revalidatePath(`/dashboard/programas-rft/${programaAlumnoId}`)
  return { grupo }
}

// Fotos en pantalla en «Toca…» para un set (de 3 al número de ítems del set)
export async function cambiarOpcionesSet(programaAlumnoId: string, grupo: string, opciones: number): Promise<{ success?: boolean; error?: string }> {
  const T = (await textosServidor()).setsNaming
  const supabase = await createClient()
  const { data: clases } = await supabase.from('clases_rft').select('id').eq('programa_alumno_id', programaAlumnoId).eq('grupo', grupo)
  if (!clases?.length || !Number.isInteger(opciones) || opciones < OPCIONES_MIN || opciones > clases.length) return { error: T.noSePudo }
  const { data, error } = await supabase.from('clases_rft').update({ generado: { opciones } }).eq('programa_alumno_id', programaAlumnoId).eq('grupo', grupo).select('id')
  if (error) return { error: error.message }
  if (!data?.length) return { error: T.noSePudo }
  revalidatePath(`/dashboard/tomar-datos/rft/${programaAlumnoId}`)
  return { success: true }
}

// Borra un set que aún no tiene datos (p. ej. creado por error)
export async function borrarSet(programaAlumnoId: string, grupo: string): Promise<{ success?: boolean; error?: string }> {
  const T = (await textosServidor()).setsNaming
  const supabase = await createClient()
  const { count } = await supabase.from('bloques_ensayo_rft').select('id', { count: 'exact', head: true }).eq('programa_alumno_id', programaAlumnoId).eq('grupo', grupo)
  if (count) return { error: T.conDatos }
  const { data, error } = await supabase.from('clases_rft').delete().eq('programa_alumno_id', programaAlumnoId).eq('grupo', grupo).select('id')
  if (error) return { error: error.message }
  if (!data?.length) return { error: T.noSePudo }
  revalidatePath(`/dashboard/programas-rft/${programaAlumnoId}`)
  return { success: true }
}

// Sube un ítem nuevo con sus 4 fotos (formData: programa_alumno_id, destino «centro» o
// «alumno», nombre, foto1…foto4, ya recortadas en el navegador) o completa las versiones que
// le faltan a uno del centro o del alumno (clave y solo las fotos que faltan)
export async function subirItemNaming(formData: FormData): Promise<{ clave?: string; error?: string }> {
  const T = (await textosServidor()).setsNaming
  const supabase = await createClient()
  const programaAlumnoId = String(formData.get('programa_alumno_id') ?? '')
  const claveExistente = String(formData.get('clave') ?? '')
  const fotos = new Map<number, File>()
  for (let n = 1; n <= VERSIONES; n++) {
    const f = formData.get(`foto${n}`)
    if (f instanceof File && f.size) fotos.set(n, f)
  }
  const { items, programaBaseId } = await bancoSet(supabase, programaAlumnoId)
  if (!programaBaseId) return { error: T.noSePudo }

  // Completar las versiones de uno que ya existe
  if (claveExistente) {
    const item = items.find((i) => i.clave === claveExistente)
    if (!item || item.origen === 'app' || !item.concepto_imagen?.startsWith('propias/')) return { error: T.noEncontrado }
    const faltan = [1, 2, 3, 4].filter((n) => !item.urls[String(n)])
    if (faltan.some((n) => !fotos.has(n))) return { error: T.faltanFotos }
    for (const n of faltan) {
      const r = await subirImagenPropia(fotos.get(n)!, item.palabra, { concepto: item.concepto_imagen, ejemplar: n })
      if (r.error) return { error: r.error }
    }
    revalidatePath(`/dashboard/programas-rft/${programaAlumnoId}`)
    return { clave: item.clave }
  }

  const destino = formData.get('destino') === 'alumno' ? 'alumno' : 'centro'
  const nombre = String(formData.get('nombre') ?? '').trim().slice(0, MAX_NOMBRE)
  if (!nombre) return { error: T.faltaNombre }
  if (fotos.size < VERSIONES) return { error: T.faltanFotos }
  if (items.some((i) => i.palabra.toLowerCase() === nombre.toLowerCase())) return { error: T.repetido(nombre) }

  // Comprobar el acceso al programa antes de subir nada
  const { data: programa } = await supabase.from('programas_alumno').select('id').eq('id', programaAlumnoId).maybeSingle()
  if (!programa) return { error: T.noSePudo }
  const primera = await subirImagenPropia(fotos.get(1)!, nombre)
  if (primera.error || !primera.concepto) return { error: primera.error ?? T.noSePudo }
  const concepto = primera.concepto
  for (let n = 2; n <= VERSIONES; n++) {
    const r = await subirImagenPropia(fotos.get(n)!, nombre, { concepto, ejemplar: n })
    if (r.error) return { error: r.error }
  }

  let clave: string
  if (destino === 'alumno') {
    const id = await insertarClaseNaming(supabase, programaAlumnoId, GRUPO_PROPIOS, nombre, { palabra: nombre, nombreA: `"${nombre}"`, nombreB: nombre, concepto_imagen: concepto, pantalla: null }, 'P')
    if (!id) return { error: T.noSePudo }
    clave = `alumno:${id}`
  } else {
    const { data: { user } } = await supabase.auth.getUser()
    const { data: perfil } = user ? await supabase.from('perfiles').select('clinica_id').eq('id', user.id).single() : { data: null }
    if (!perfil?.clinica_id) return { error: T.noSePudo }
    const { data, error } = await supabase
      .from('naming_banco_centro')
      .insert({ clinica_id: perfil.clinica_id, programa_base_id: programaBaseId, nombre, concepto_imagen: concepto })
      .select('id')
      .single()
    if (error || !data) return { error: error?.code === '23505' ? T.repetido(nombre) : (error?.message ?? T.noSePudo) }
    clave = `centro:${data.id}`
  }
  revalidatePath(`/dashboard/programas-rft/${programaAlumnoId}`)
  return { clave }
}

// El terapeuta da la categoría por aprendida, o la vuelve a abrir (usuario, 2026-12-22). Solo los
// Naming; las políticas de programas_alumno exigen acceso al alumno. fecha_dominio la pone un trigger
export async function marcarCategoriaAprendida(programaAlumnoId: string, aprendida: boolean): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: programa } = await supabase.from('programas_alumno').select('id, alumno_id, secuencia_rft').eq('id', programaAlumnoId).single()
  if (!programa || !usaNamingGenerado(programa.secuencia_rft)) return { error: (await textosServidor()).setsNaming.noSePudo }
  const { data, error } = await supabase
    .from('programas_alumno')
    .update({ estado: aprendida ? 'dominado' : 'adquisicion' })
    .eq('id', programaAlumnoId)
    .select('id')
  if (error || !data?.length) return { error: (await textosServidor()).setsNaming.noSePudo }
  revalidatePath(`/dashboard/programas-rft/${programaAlumnoId}`)
  revalidatePath(`/dashboard/alumnos/${programa.alumno_id}`, 'layout')
  return {}
}

// Edita un ítem del banco del centro: nombre y las fotos que se cambien (usuario, 2026-12-22). Lo
// puede quien lo subió o quien diseña (políticas de naming_banco_centro). Con fotos nuevas se crea
// otro concepto (las que no cambian se copian): los sets que ya lo usaron conservan las de antes
export async function editarItemCentro(formData: FormData): Promise<{ clave?: string; error?: string }> {
  const T = (await textosServidor()).setsNaming
  const supabase = await createClient()
  const programaAlumnoId = String(formData.get('programa_alumno_id') ?? '')
  const id = String(formData.get('id') ?? '')
  const nombre = String(formData.get('nombre') ?? '').trim().slice(0, MAX_NOMBRE)
  if (!nombre) return { error: T.faltaNombre }
  const fotos = new Map<number, File>()
  for (let n = 1; n <= VERSIONES; n++) {
    const f = formData.get(`foto${n}`)
    if (f instanceof File && f.size) fotos.set(n, f)
  }
  const { data: fila } = await supabase.from('naming_banco_centro').select('id, nombre, concepto_imagen, created_by').eq('id', id).maybeSingle()
  if (!fila) return { error: T.noEncontrado }
  // Antes de subir nada: lo edita quien lo subió o quien diseña
  const { data: { user } } = await supabase.auth.getUser()
  if (fila.created_by !== user?.id && !(await puedeDisenar(supabase))) return { error: T.sinPermisoEditar }
  const { items } = await bancoSet(supabase, programaAlumnoId)
  if (items.some((i) => i.clave !== `centro:${id}` && i.palabra.toLowerCase() === nombre.toLowerCase())) return { error: T.repetido(nombre) }

  let concepto = fila.concepto_imagen
  if (fotos.size) {
    const { data: antes } = await supabase.from('biblioteca_imagenes').select('clinica_id, ejemplar, uso, ruta').eq('concepto', fila.concepto_imagen)
    const deVersion = (n: number) => (antes ?? []).find((r) => r.ejemplar === String(n))
    if ([1, 2, 3, 4].some((n) => !fotos.has(n) && !deVersion(n))) return { error: T.faltanFotos }
    // La versión 1 abre el concepto nuevo: la foto nueva o una copia de la de antes (mismo archivo)
    if (fotos.has(1)) {
      const r = await subirImagenPropia(fotos.get(1)!, nombre)
      if (r.error || !r.concepto) return { error: r.error ?? T.noSePudo }
      concepto = r.concepto
    } else {
      concepto = `propias/${crypto.randomUUID()}`
    }
    for (let n = 1; n <= VERSIONES; n++) {
      if (n === 1 && fotos.has(1)) continue
      if (fotos.has(n)) {
        const r = await subirImagenPropia(fotos.get(n)!, nombre, { concepto, ejemplar: n })
        if (r.error) return { error: r.error }
      } else {
        // Cada fila, su archivo (la ruta es única): copia del de antes
        const v = deVersion(n)!
        const ruta = `${v.ruta.split('/')[0]}/${crypto.randomUUID()}.${v.ruta.split('.').pop()}`
        const { error: errorCopia } = await supabase.storage.from('imagenes-clinica').copy(v.ruta, ruta)
        if (errorCopia) return { error: errorCopia.message }
        const { error } = await supabase
          .from('biblioteca_imagenes')
          .insert({ clinica_id: v.clinica_id, concepto, categoria: 'propias', nombre, ejemplar: String(n), uso: v.uso, ruta })
        if (error) {
          await supabase.storage.from('imagenes-clinica').remove([ruta])
          return { error: error.message }
        }
      }
    }
  }
  const { data, error } = await supabase.from('naming_banco_centro').update({ nombre, concepto_imagen: concepto }).eq('id', id).select('id')
  if (error) return { error: error.code === '23505' ? T.repetido(nombre) : error.message }
  if (!data?.length) return { error: T.sinPermisoEditar }
  revalidatePath(`/dashboard/programas-rft/${programaAlumnoId}`, 'layout')
  return { clave: `centro:${id}` }
}
