import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { estadoNaming, GRUPO_PROPIOS, nombreNaming, usaNamingGenerado } from './naming-generado'
import { idiomaClinica } from './textos/servidor'
import { traducirClasesRft } from './traducciones-servidor'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Un objeto de la categoría: la palabra (A) y su imagen (B), sacados de las clases del
// programa base, que son el banco de objetos de la categoría
export type ObjetoNaming = { palabra: string; nombreA: string; nombreB: string; concepto_imagen: string | null; pantalla: Json | null }

export const palabraDe = (nombreA: string) => nombreA.replace(/^["«“]+|["»”]+$/g, '').trim()

// Los objetos o personas propios del alumno se suman al banco de la categoría. En Personas
// conocidas, cuyo banco no tiene fotos, son todo el banco
export { GRUPO_PROPIOS }

const conImagen = (o: ObjetoNaming) => !!o.concepto_imagen || !!o.pantalla

export async function objetosCategoria(supabase: Supabase, programaBaseId: string | null, programaAlumnoId?: string): Promise<ObjetoNaming[]> {
  const base = await objetosBase(supabase, programaBaseId)
  if (!programaAlumnoId) return base.filter(conImagen)
  const { data: propias } = await supabase
    .from('clases_rft')
    .select('estimulos_rft(posicion, nombre, concepto_imagen, pantalla)')
    .eq('programa_alumno_id', programaAlumnoId)
    .eq('grupo', GRUPO_PROPIOS)
  const delAlumno = (propias ?? []).flatMap((c) => {
    const a = c.estimulos_rft.find((e) => e.posicion === 'A')
    const b = c.estimulos_rft.find((e) => e.posicion === 'B')
    return a && b ? [{ palabra: palabraDe(a.nombre), nombreA: a.nombre, nombreB: b.nombre, concepto_imagen: b.concepto_imagen, pantalla: b.pantalla as Json }] : []
  })
  // Cada nombre una sola vez (los propios del alumno primero)
  const vistos = new Set<string>()
  return [...delAlumno, ...base].filter((o) => {
    const clave = o.palabra.toLowerCase()
    if (!conImagen(o) || vistos.has(clave)) return false
    vistos.add(clave)
    return true
  })
}

// ¿El banco de la categoría tiene fotos? (Personas conocidas no: las sube el terapeuta)
export async function bancoConFotos(supabase: Supabase, programaBaseId: string | null) {
  return (await objetosBase(supabase, programaBaseId)).some(conImagen)
}

// Las palabras, en el idioma de la clínica (banco por idioma: las imágenes son las mismas)
async function objetosBase(supabase: Supabase, programaBaseId: string | null): Promise<ObjetoNaming[]> {
  if (!programaBaseId) return []
  const { data } = await supabase
    .from('clases_rft_base')
    .select('id, orden, estimulos_rft_base(id, posicion, nombre, concepto_imagen, pantalla)')
    .eq('programa_base_id', programaBaseId)
    .order('orden')
  return (await traducirClasesRft(supabase, data ?? [], await idiomaClinica())).flatMap((c) => {
    const a = c.estimulos_rft_base.find((e) => e.posicion === 'A')
    const b = c.estimulos_rft_base.find((e) => e.posicion === 'B')
    if (!a || !b) return []
    return [{ palabra: palabraDe(a.nombre), nombreA: a.nombre, nombreB: b.nombre, concepto_imagen: b.concepto_imagen, pantalla: b.pantalla as Json }]
  })
}

function barajar<T>(lista: T[]): T[] {
  const copia = [...lista]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}

type ClaseCopia = { id: string; grupo: string; nombre: string; estimulos_rft: { posicion: string | null; nombre: string; concepto_imagen: string | null; pantalla: Json | null }[] }

// Palabras ya usadas en el programa (en algún set) o que el alumno ya conoce
export function palabrasUsadas(clases: ClaseCopia[], conocidos: string[]) {
  const usadas = new Set(conocidos)
  for (const c of clases) {
    if (c.grupo === GRUPO_PROPIOS) continue
    const a = c.estimulos_rft.find((e) => e.posicion === 'A')
    if (a) usadas.add(palabraDe(a.nombre))
  }
  return usadas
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

// Deja preparado el set de Naming que toca (lo crea si hace falta). «ampliar»: el terapeuta
// pide un nuevo conjunto de estímulos con la categoría superada. Devuelve si hay set nuevo.
export async function asegurarNaming(supabase: Supabase, programaAlumnoId: string, ampliar = false): Promise<boolean> {
  const { data: programa } = await supabase
    .from('programas_alumno')
    .select('id, secuencia_rft, programa_base_id, naming_conocidos')
    .eq('id', programaAlumnoId)
    .maybeSingle()
  if (!programa || !usaNamingGenerado(programa.secuencia_rft)) return false
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('id, grupo, nombre, estimulos_rft(posicion, nombre, concepto_imagen, pantalla)').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta').eq('programa_alumno_id', programaAlumnoId),
  ])
  const estado = estadoNaming((clases ?? []).map((c) => c.grupo), dominio ?? [])
  const crear = estado.crear ?? (ampliar && estado.puedeAmpliar ? { rol: 'probar ampliación' as const } : null)
  if (!crear) return false
  const grupo = nombreNaming(estado.siguienteN, crear.rol)

  let objetos: ObjetoNaming[]
  if ('mismosObjetosDe' in crear && crear.mismosObjetosDe) {
    const de = crear.mismosObjetosDe
    objetos = (clases ?? [])
      .filter((c) => c.grupo === de)
      .sort((x, y) => x.nombre.localeCompare(y.nombre))
      .flatMap((c) => {
        const a = c.estimulos_rft.find((e) => e.posicion === 'A')
        const b = c.estimulos_rft.find((e) => e.posicion === 'B')
        return a && b ? [{ palabra: palabraDe(a.nombre), nombreA: a.nombre, nombreB: b.nombre, concepto_imagen: b.concepto_imagen, pantalla: b.pantalla }] : []
      })
  } else {
    // Objetos nuevos: ni usados en el programa ni conocidos por el alumno
    const usadas = palabrasUsadas((clases ?? []) as ClaseCopia[], programa.naming_conocidos ?? [])
    objetos = barajar((await objetosCategoria(supabase, programa.programa_base_id, programaAlumnoId)).filter((o) => !usadas.has(o.palabra))).slice(0, 3)
  }
  if (objetos.length < 3) return false
  for (const [i, o] of objetos.entries()) {
    await insertarClaseNaming(supabase, programaAlumnoId, grupo, `Clase ${i + 1}`, o, `${estado.siguienteN}.${i + 1}`)
  }
  return true
}

// Objetos de la categoría que aún no han salido en el programa: para el hueco de «uno
// que aún no ha salido» entre las opciones
export async function objetosSinUsar(supabase: Supabase, programaAlumnoId: string): Promise<ObjetoNaming[]> {
  const { data: programa } = await supabase.from('programas_alumno').select('programa_base_id, naming_conocidos').eq('id', programaAlumnoId).maybeSingle()
  if (!programa) return []
  const { data: clases } = await supabase.from('clases_rft').select('id, grupo, nombre, estimulos_rft(posicion, nombre, concepto_imagen, pantalla)').eq('programa_alumno_id', programaAlumnoId)
  const usadas = palabrasUsadas((clases ?? []) as ClaseCopia[], [])
  return (await objetosCategoria(supabase, programa.programa_base_id, programaAlumnoId)).filter((o) => !usadas.has(o.palabra))
}
