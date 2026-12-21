'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import type { Json } from '@/database.types'
import { CATEGORIA_CENTRO, CATEGORIA_PROPIOS, esPrueba, leerNaming } from '../../../naming-generado'
import { insertarClaseNaming, objetosCategoria, palabraDe, palabrasUsadas, type ObjetoNaming } from '../../../naming-generado-servidor'
import { cargarImagenes } from '../../../imagenes-estimulo'
import { textosServidor } from '../../../textos/servidor'

// Elegir el set de Naming (usuario, 2026-12-21): el terapeuta cambia un objeto de una prueba por
// otro que elige él, del banco de la categoría (la app, el centro y los del alumno), de la biblioteca
// de imágenes de la app o subido en el momento (se suma a los objetos del alumno). Como «Ya lo
// conoce», solo antes de empezar la prueba.

export type OpcionSet = {
  palabra: string
  url: string | null
  pantalla: Json | null
  origen: 'app' | 'centro' | 'alumno'
  // Ya salió en el programa o el alumno ya lo conoce: no conviene en una prueba
  usado: boolean
}

type Supabase = Awaited<ReturnType<typeof createClient>>

// La clase del set, si se puede cambiar (prueba sin datos)
async function claseCambiable(supabase: Supabase, programaAlumnoId: string, claseId: string) {
  const t = await textosServidor()
  const { data: clase } = await supabase
    .from('clases_rft')
    .select('id, nombre, grupo')
    .eq('id', claseId)
    .eq('programa_alumno_id', programaAlumnoId)
    .maybeSingle()
  const set = clase ? leerNaming(clase.grupo) : null
  if (!clase || !set || !esPrueba(set.rol)) return { error: t.elegirSet.soloPruebas }
  const { count } = await supabase.from('bloques_ensayo_rft').select('id', { count: 'exact', head: true }).eq('programa_alumno_id', programaAlumnoId).eq('grupo', clase.grupo)
  if (count) return { error: t.elegirSet.conDatos }
  return { clase, set }
}

// El banco de la categoría para el selector, con lo que ya salió o conoce marcado
export async function opcionesSetNaming(programaAlumnoId: string): Promise<{ opciones?: OpcionSet[]; error?: string }> {
  const supabase = await createClient()
  const { data: programa } = await supabase.from('programas_alumno').select('programa_base_id, naming_conocidos').eq('id', programaAlumnoId).maybeSingle()
  if (!programa) return { error: (await textosServidor()).elegirSet.noSePudo }
  const [banco, { data: clases }] = await Promise.all([
    objetosCategoria(supabase, programa.programa_base_id, programaAlumnoId),
    supabase.from('clases_rft').select('id, grupo, nombre, estimulos_rft(posicion, nombre, concepto_imagen, pantalla)').eq('programa_alumno_id', programaAlumnoId),
  ])
  const usadas = palabrasUsadas(clases ?? [], programa.naming_conocidos ?? [])
  const imagenes = await cargarImagenes(supabase, banco.map((o) => o.concepto_imagen))
  return {
    opciones: banco.map((o) => ({
      palabra: o.palabra,
      url: o.concepto_imagen ? (imagenes[o.concepto_imagen]?.['1'] ?? Object.values(imagenes[o.concepto_imagen] ?? {})[0] ?? null) : null,
      pantalla: o.pantalla,
      origen: o.categoria === CATEGORIA_PROPIOS ? 'alumno' : o.categoria === CATEGORIA_CENTRO ? 'centro' : 'app',
      usado: usadas.has(o.palabra),
    })),
  }
}

export type ImagenBiblioteca = { concepto: string; nombre: string; categoria: string; url: string }

// Busca por nombre en la biblioteca de imágenes (las de la app y las propias del centro)
export async function buscarBibliotecaNaming(texto: string): Promise<ImagenBiblioteca[]> {
  const q = texto.trim().replace(/[%_,()]/g, ' ').trim()
  if (q.length < 2) return []
  const supabase = await createClient()
  const { data } = await supabase
    .from('biblioteca_imagenes')
    .select('concepto, nombre, categoria')
    .ilike('nombre', `%${q}%`)
    .eq('ejemplar', '1')
    .order('nombre')
    .limit(36)
  const filas = data ?? []
  const imagenes = await cargarImagenes(supabase, filas.map((f) => f.concepto))
  return filas.flatMap((f) => {
    const url = imagenes[f.concepto]?.['1']
    return url ? [{ concepto: f.concepto, nombre: f.nombre, categoria: f.categoria, url }] : []
  })
}

export type Eleccion = { tipo: 'banco'; palabra: string } | { tipo: 'biblioteca'; concepto: string; nombre: string }

// Cambia el objeto de la clase por el elegido
export async function elegirObjetoNaming(programaAlumnoId: string, claseId: string, eleccion: Eleccion) {
  const t = await textosServidor()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: t.elegirSet.noSePudo }
  const cambiable = await claseCambiable(supabase, programaAlumnoId, claseId)
  if ('error' in cambiable) return { error: cambiable.error }
  const { clase, set } = cambiable

  let nuevo: ObjetoNaming | undefined
  if (eleccion.tipo === 'banco') {
    const { data: programa } = await supabase.from('programas_alumno').select('programa_base_id').eq('id', programaAlumnoId).maybeSingle()
    const banco = await objetosCategoria(supabase, programa?.programa_base_id ?? null, programaAlumnoId)
    nuevo = banco.find((o) => o.palabra === eleccion.palabra)
  } else {
    const nombre = eleccion.nombre.trim().slice(0, 40)
    const { data: imagen } = await supabase.from('biblioteca_imagenes').select('concepto').eq('concepto', eleccion.concepto).limit(1).maybeSingle()
    if (imagen && nombre) nuevo = { palabra: nombre, nombreA: `"${nombre}"`, nombreB: nombre, concepto_imagen: imagen.concepto, pantalla: null }
  }
  if (!nuevo) return { error: t.elegirSet.noSePudo }

  // No dos veces el mismo nombre en el set
  const { data: delSet } = await supabase.from('clases_rft').select('id, estimulos_rft(posicion, nombre)').eq('programa_alumno_id', programaAlumnoId).eq('grupo', clase.grupo)
  const repetido = (delSet ?? []).some((c) => c.id !== clase.id && c.estimulos_rft.some((e) => e.posicion === 'A' && palabraDe(e.nombre).toLowerCase() === nuevo.palabra.toLowerCase()))
  if (repetido) return { error: t.elegirSet.yaEnElSet(nuevo.palabra) }

  await supabase.from('estimulos_rft').delete().eq('clase_id', clase.id)
  const { error } = await supabase.from('clases_rft').delete().eq('id', clase.id)
  if (error) return { error: error.message }
  const nuevaId = await insertarClaseNaming(supabase, programaAlumnoId, clase.grupo, clase.nombre, nuevo, `${set.n}.${clase.nombre.replace(/\D/g, '') || '1'}`)
  if (!nuevaId) return { error: t.elegirSet.noSePudo }
  revalidatePath(`/dashboard/tomar-datos/rft/${programaAlumnoId}`)
  return { success: true }
}
