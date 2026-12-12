import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { estadoNaming, GRUPO_PROPIOS, ID_APRENDER_A_NOMBRAR, leerNaming, nombreNaming, usaNamingGenerado } from './naming-generado'
import { idiomaClinica } from './textos/servidor'
import { traducirClasesRft } from './traducciones-servidor'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Un objeto de la categoría: la palabra (A) y su imagen (B), sacados de las clases del
// programa base, que son el banco de objetos de la categoría
// «categoria»: programa base del que sale el objeto (en «Aprender a Nombrar», el banco es
// la suma de todas las categorías y cada set sale de una sola)
export type ObjetoNaming = { palabra: string; nombreA: string; nombreB: string; concepto_imagen: string | null; pantalla: Json | null; categoria?: string }

export const palabraDe = (nombreA: string) => nombreA.replace(/^["«“]+|["»”]+$/g, '').trim()

// Los objetos o personas propios del alumno se suman al banco de la categoría. En Personas
// conocidas, cuyo banco no tiene fotos, son todo el banco
export { GRUPO_PROPIOS }

// Dominio «Conocimiento del Medio» (bloque académico), con los naming de objetos cotidianos
const DOMINIO_MEDIO = '4f0f7a7e-3b1e-4c55-9a51-1d2b7c1e0a03'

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

// Las palabras, en el idioma de la clínica (banco por idioma: las imágenes son las mismas).
// «Aprender a Nombrar» no tiene banco propio: usa el de todas las categorías de naming
// (también las retiradas, cuyas imágenes absorbe), en el orden del currículo
async function objetosBase(supabase: Supabase, programaBaseId: string | null): Promise<ObjetoNaming[]> {
  if (!programaBaseId) return []
  let ids = [programaBaseId]
  if (programaBaseId === ID_APRENDER_A_NOMBRAR) {
    const { data: categorias } = await supabase
      .from('programas_base')
      .select('id, dominio_id, orden')
      .filter('secuencia_rft', 'cs', JSON.stringify([{ grupo: 'Naming * · probar oyente' }]))
      .neq('id', ID_APRENDER_A_NOMBRAR)
      .order('orden')
    // Primero los objetos cotidianos de conocimiento del medio (alimentos, partes del cuerpo,
    // prendas…, en su orden); después el resto (acciones, emociones, figuras, colores…)
    const primero = (c: { dominio_id: string | null }) => (c.dominio_id === DOMINIO_MEDIO ? 0 : 1)
    ids = (categorias ?? []).sort((x, y) => primero(x) - primero(y) || (x.orden ?? 0) - (y.orden ?? 0)).map((c) => c.id)
  }
  const { data } = await supabase
    .from('clases_rft_base')
    .select('id, orden, programa_base_id, estimulos_rft_base(id, posicion, nombre, concepto_imagen, pantalla)')
    .in('programa_base_id', ids)
    .order('orden')
  const clases = (data ?? []).sort((x, y) => ids.indexOf(x.programa_base_id) - ids.indexOf(y.programa_base_id))
  return (await traducirClasesRft(supabase, clases, await idiomaClinica())).flatMap((c) => {
    const a = c.estimulos_rft_base.find((e) => e.posicion === 'A')
    const b = c.estimulos_rft_base.find((e) => e.posicion === 'B')
    if (!a || !b) return []
    return [{ palabra: palabraDe(a.nombre), nombreA: a.nombre, nombreB: b.nombre, concepto_imagen: b.concepto_imagen, pantalla: b.pantalla as Json, categoria: c.programa_base_id }]
  })
}

// Tres objetos nuevos para un set. Con varias categorías, de una sola: una al azar entre
// las primeras del currículo (las más comunes) que tengan tres sin usar
function elegirTres(objetos: ObjetoNaming[]): ObjetoNaming[] {
  const porCategoria = new Map<string, ObjetoNaming[]>()
  for (const o of objetos) porCategoria.set(o.categoria ?? '', [...(porCategoria.get(o.categoria ?? '') ?? []), o])
  if (porCategoria.size <= 1) return barajar(objetos).slice(0, 3)
  // Los propios del alumno (sin categoría) cuentan como una categoría más, la primera
  const candidatas = [...porCategoria.values()].filter((l) => l.length >= 3).slice(0, 6)
  if (!candidatas.length) return barajar(objetos).slice(0, 3)
  return barajar(candidatas[Math.floor(Math.random() * candidatas.length)]).slice(0, 3)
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
    objetos = elegirTres((await objetosCategoria(supabase, programa.programa_base_id, programaAlumnoId)).filter((o) => !usadas.has(o.palabra)))
  }
  if (objetos.length < 3) return false
  for (const [i, o] of objetos.entries()) {
    await insertarClaseNaming(supabase, programaAlumnoId, grupo, `Clase ${i + 1}`, o, `${estado.siguienteN}.${i + 1}`)
  }
  return true
}

// Objetos de la categoría que aún no han salido en el programa: para el hueco de «uno
// que aún no ha salido» entre las opciones y para cambiar un objeto que el alumno ya
// conoce. En «Aprender a Nombrar», los de la categoría del último set (si quedan)
export async function objetosSinUsar(supabase: Supabase, programaAlumnoId: string): Promise<ObjetoNaming[]> {
  const { data: programa } = await supabase.from('programas_alumno').select('programa_base_id, naming_conocidos').eq('id', programaAlumnoId).maybeSingle()
  if (!programa) return []
  const { data: clases } = await supabase.from('clases_rft').select('id, grupo, nombre, estimulos_rft(posicion, nombre, concepto_imagen, pantalla)').eq('programa_alumno_id', programaAlumnoId)
  const usadas = palabrasUsadas((clases ?? []) as ClaseCopia[], [])
  const banco = await objetosCategoria(supabase, programa.programa_base_id, programaAlumnoId)
  const sinUsar = banco.filter((o) => !usadas.has(o.palabra))
  if (programa.programa_base_id !== ID_APRENDER_A_NOMBRAR) return sinUsar
  const ultimo = (clases ?? []).filter((c) => leerNaming(c.grupo)).sort((x, y) => (leerNaming(y.grupo)?.n ?? 0) - (leerNaming(x.grupo)?.n ?? 0))[0]
  const palabra = ultimo ? palabraDe(ultimo.estimulos_rft.find((e) => e.posicion === 'A')?.nombre ?? '') : null
  const categoria = banco.find((o) => o.palabra === palabra)?.categoria
  const misma = sinUsar.filter((o) => o.categoria === categoria)
  return misma.length ? misma : sinUsar
}
