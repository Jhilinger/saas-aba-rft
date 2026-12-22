import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { CATEGORIA_CENTRO, GRUPO_PROPIOS } from './naming-generado'
import { idiomaClinica } from './textos/servidor'
import { traducirClasesRft } from './traducciones-servidor'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Un objeto de la categoría: la palabra (A) y su imagen (B), sacados de las clases del
// programa base, que son el banco de objetos de la categoría
// «categoria»: programa base del que sale el objeto, «centro» (banco del centro) o «propios» (los
// del alumno). «claseBaseId»: la clase del banco de la app (para ocultarla en el centro)
export type ObjetoNaming = { palabra: string; nombreA: string; nombreB: string; concepto_imagen: string | null; pantalla: Json | null; categoria?: string; claseBaseId?: string }

export const palabraDe = (nombreA: string) => nombreA.replace(/^["«“]+|["»”]+$/g, '').trim()

// Los objetos o personas propios del alumno se suman al banco de la categoría. En Personas
// conocidas, cuyo banco no tiene fotos, son todo el banco
export { GRUPO_PROPIOS }

const conImagen = (o: ObjetoNaming) => !!o.concepto_imagen || !!o.pantalla

// ¿El banco de la categoría tiene fotos? (Personas conocidas no: las sube el terapeuta)
export async function bancoConFotos(supabase: Supabase, programaBaseId: string | null) {
  return (await objetosApp(supabase, programaBaseId)).some(conImagen)
}

// El banco de la categoría (usuario, 2026-12-21): lo que el centro ha añadido y lo de la app que
// no ha ocultado (sets del terapeuta, naming-sets-servidor). Las palabras, en el idioma de la clínica
export async function objetosCentro(supabase: Supabase, programaBaseId: string): Promise<(ObjetoNaming & { id: string; autor: string | null })[]> {
  const { data } = await supabase.from('naming_banco_centro').select('id, nombre, concepto_imagen, created_by').eq('programa_base_id', programaBaseId).order('created_at')
  return (data ?? []).map((f) => ({ id: f.id, palabra: f.nombre, nombreA: `"${f.nombre}"`, nombreB: f.nombre, concepto_imagen: f.concepto_imagen, pantalla: null, categoria: CATEGORIA_CENTRO, autor: f.created_by }))
}

export async function clasesOcultas(supabase: Supabase, programaBaseId: string): Promise<Set<string>> {
  const { data } = await supabase.from('naming_ocultos_centro').select('clase_base_id, clases_rft_base!inner(programa_base_id)').eq('clases_rft_base.programa_base_id', programaBaseId)
  return new Set((data ?? []).map((f) => f.clase_base_id))
}

// El banco de la app: las clases del programa base
export async function objetosApp(supabase: Supabase, programaBaseId: string | null): Promise<ObjetoNaming[]> {
  if (!programaBaseId) return []
  const { data } = await supabase
    .from('clases_rft_base')
    .select('id, orden, programa_base_id, estimulos_rft_base(id, posicion, nombre, concepto_imagen, pantalla)')
    .eq('programa_base_id', programaBaseId)
    .order('orden')
  return (await traducirClasesRft(supabase, data ?? [], await idiomaClinica())).flatMap((c) => {
    const a = c.estimulos_rft_base.find((e) => e.posicion === 'A')
    const b = c.estimulos_rft_base.find((e) => e.posicion === 'B')
    if (!a || !b) return []
    return [{ palabra: palabraDe(a.nombre), nombreA: a.nombre, nombreB: b.nombre, concepto_imagen: b.concepto_imagen, pantalla: b.pantalla as Json, categoria: c.programa_base_id, claseBaseId: c.id }]
  })
}

export async function insertarClaseNaming(supabase: Supabase, programaAlumnoId: string, grupo: string, nombreClase: string, o: ObjetoNaming, etiqueta: string) {
  const { data: clase, error } = await supabase
    .from('clases_rft')
    .insert({ programa_alumno_id: programaAlumnoId, nombre: nombreClase, grupo, tipo_relacion: 'coordinacion', respuestas_esperadas: {}, opciones_por_fase: {} })
    .select('id')
    .single()
  if (error || !clase) return null
  await supabase.from('estimulos_rft').insert([
    { clase_id: clase.id, etiqueta: `A${etiqueta}`, nombre: o.nombreA, posicion: 'A' },
    { clase_id: clase.id, etiqueta: `B${etiqueta}`, nombre: o.nombreB, posicion: 'B', concepto_imagen: o.concepto_imagen, pantalla: o.pantalla },
  ])
  return clase.id
}
