import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { CATEGORIAS_EN_ORDEN, CATEGORIAS_PROGRAMA, conCategorias, FASES_NAMING, fasesDe, FUERA_DE_APRENDER } from './naming-programas'
import { CATEGORIA_PROPIOS, esPrueba, estadoNaming, etapaRol, GRUPO_PROPIOS, ID_APRENDER_A_NOMBRAR, leerAmpliacion, leerNaming, nombreNaming, usaNamingGenerado, type OpcionesAmpliacion } from './naming-generado'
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

// Las antiguas categorías de conocimiento del medio (objetos cotidianos) llevan orden 100 + n
// desde que se retiraron (2026-12-14): van primero en el banco, por ser las más comunes
const ORDEN_MEDIO = 100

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
    return a && b ? [{ palabra: palabraDe(a.nombre), nombreA: a.nombre, nombreB: b.nombre, concepto_imagen: b.concepto_imagen, pantalla: b.pantalla as Json, categoria: CATEGORIA_PROPIOS }] : []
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
// Categorías del banco de «Aprender a Nombrar», en orden: primero los objetos cotidianos
// (alimentos, partes del cuerpo, prendas…); después el resto (acciones, emociones, figuras…)
export async function categoriasNaming(supabase: Supabase): Promise<{ id: string; nombre: string }[]> {
  const { data: categorias } = await supabase
    .from('programas_base')
    .select('id, nombre, orden')
    .filter('secuencia_rft', 'cs', JSON.stringify([{ grupo: 'Naming * · probar oyente' }]))
    .neq('id', ID_APRENDER_A_NOMBRAR)
  const primero = (c: { orden: number | null }) => ((c.orden ?? 0) >= ORDEN_MEDIO ? 0 : 1)
  // Acciones, colores y formas son desde el 2026-12-21 bancos de sus propios programas
  return (categorias ?? [])
    .filter((c) => !FUERA_DE_APRENDER.has(c.id))
    .sort((x, y) => primero(x) - primero(y) || (x.orden ?? 0) - (y.orden ?? 0))
    .map((c) => ({ id: c.id, nombre: c.nombre.replace(/^Naming:\s*/, '') }))
}

async function objetosBase(supabase: Supabase, programaBaseId: string | null): Promise<ObjetoNaming[]> {
  if (!programaBaseId) return []
  let ids = [programaBaseId]
  if (programaBaseId === ID_APRENDER_A_NOMBRAR) ids = (await categoriasNaming(supabase)).map((c) => c.id)
  else if (CATEGORIAS_PROGRAMA[programaBaseId]) ids = CATEGORIAS_PROGRAMA[programaBaseId].map((c) => c.id)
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
// las primeras del currículo (las más comunes) que tengan tres sin usar; «enOrden»
// (Características: colores, formas y estados), la primera que los tenga
function elegirTres(objetos: ObjetoNaming[], enOrden = false): ObjetoNaming[] {
  const porCategoria = new Map<string, ObjetoNaming[]>()
  for (const o of objetos) porCategoria.set(o.categoria ?? '', [...(porCategoria.get(o.categoria ?? '') ?? []), o])
  if (porCategoria.size <= 1) return barajar(objetos).slice(0, 3)
  // Los propios del alumno (sin categoría) cuentan como una categoría más, la primera
  const candidatas = [...porCategoria.values()].filter((l) => l.length >= 3).slice(0, enOrden ? 1 : 6)
  if (!candidatas.length) return barajar(objetos).slice(0, 3)
  return barajar(candidatas[Math.floor(Math.random() * candidatas.length)]).slice(0, 3)
}

// Lote de la ampliación de vocabulario: de las categorías elegidas (o de todas, «variado»),
// mezcladas, tantos como el tamaño del lote
function elegirLote(objetos: ObjetoNaming[], opciones: OpcionesAmpliacion): ObjetoNaming[] {
  const elegidos = opciones.categorias.length ? objetos.filter((o) => opciones.categorias.includes(o.categoria ?? '')) : objetos
  return barajar(elegidos).slice(0, opciones.tamano)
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
    .select('id, secuencia_rft, programa_base_id, naming_conocidos, naming_ampliacion')
    .eq('id', programaAlumnoId)
    .maybeSingle()
  if (!programa || !usaNamingGenerado(programa.secuencia_rft)) return false
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('id, grupo, nombre, estimulos_rft(posicion, nombre, concepto_imagen, pantalla)').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta').eq('programa_alumno_id', programaAlumnoId),
  ])
  const estado = estadoNaming((clases ?? []).map((c) => c.grupo), dominio ?? [], fasesDe(programa.programa_base_id, clases ?? []))
  const opciones = leerAmpliacion(programa.naming_ampliacion)
  const crear = estado.crear ?? (ampliar && estado.puedeAmpliar ? { rol: opciones.soloOyente ? ('probar ampliación oyente' as const) : ('probar ampliación' as const) } : null)
  if (!crear) return false
  const grupo = nombreNaming(estado.siguienteN, crear.rol)
  const ampliacion = etapaRol(crear.rol) === 'ampliacion'

  let objetos: ObjetoNaming[]
  if ('mismosObjetosDe' in crear && crear.mismosObjetosDe) {
    const de = crear.mismosObjetosDe
    // En la ampliación se enseñan solo los que falló; los demás quedan aprendidos
    const fallados = ampliacion ? await clasesConFallos(supabase, programaAlumnoId, de) : null
    objetos = (clases ?? [])
      .filter((c) => c.grupo === de && (!fallados || fallados.has(c.id)))
      .sort((x, y) => x.nombre.localeCompare(y.nombre))
      .flatMap((c) => {
        const a = c.estimulos_rft.find((e) => e.posicion === 'A')
        const b = c.estimulos_rft.find((e) => e.posicion === 'B')
        return a && b ? [{ palabra: palabraDe(a.nombre), nombreA: a.nombre, nombreB: b.nombre, concepto_imagen: b.concepto_imagen, pantalla: b.pantalla }] : []
      })
  } else {
    // Objetos nuevos: ni usados en el programa ni conocidos por el alumno
    const usadas = palabrasUsadas((clases ?? []) as ClaseCopia[], programa.naming_conocidos ?? [])
    // Con fases por tipo (Características), solo de la categoría de la fase en curso
    const categoriaFase = estado.faseActual ? FASES_NAMING[programa.programa_base_id ?? '']?.find((f) => f.tipo === estado.faseActual)?.categoria : undefined
    const nuevos = (await objetosCategoria(supabase, programa.programa_base_id, programaAlumnoId)).filter(
      (o) => !usadas.has(o.palabra) && (!categoriaFase || o.categoria === categoriaFase)
    )
    objetos = ampliacion ? elegirLote(nuevos, opciones) : elegirTres(nuevos, CATEGORIAS_EN_ORDEN.has(programa.programa_base_id ?? ''))
  }
  // Los tests, con tres por lo menos; la enseñanza de la ampliación, con los que falló
  if (objetos.length < (esPrueba(crear.rol) || !ampliacion ? 3 : 1)) return false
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
  if (!conCategorias(programa.programa_base_id)) return sinUsar
  const ultimo = (clases ?? []).filter((c) => leerNaming(c.grupo)).sort((x, y) => (leerNaming(y.grupo)?.n ?? 0) - (leerNaming(x.grupo)?.n ?? 0))[0]
  const palabra = ultimo ? palabraDe(ultimo.estimulos_rft.find((e) => e.posicion === 'A')?.nombre ?? '') : null
  const categoria = banco.find((o) => o.palabra === palabra)?.categoria
  const misma = sinUsar.filter((o) => o.categoria === categoria)
  return misma.length ? misma : sinUsar
}

// Clases de un set con algún ensayo fallado o con ayuda (en cualquier bloque del set)
export async function clasesConFallos(supabase: Supabase, programaAlumnoId: string, grupo: string): Promise<Set<string>> {
  const { data } = await supabase
    .from('bloques_ensayo_rft')
    .select('ensayos_rft_detalle(clase_id, correcto, ayuda, tipo_ensayo)')
    .eq('programa_alumno_id', programaAlumnoId)
    .eq('grupo', grupo)
  return new Set(
    (data ?? []).flatMap((b) =>
      b.ensayos_rft_detalle.filter((d) => d.clase_id && d.tipo_ensayo === 'principal' && (!d.correcto || d.ayuda !== 'independiente')).map((d) => d.clase_id!)
    )
  )
}

// Vocabulario del alumno en el programa, por categoría: aprendidos en los tests superados,
// en las enseñanzas terminadas y, en un test de ampliación no superado, los que no falló.
// «conocidas»: las que ya sabía (marcadas al preparar las pruebas). Por defecto, todas
// las categorías del banco; los objetos del alumno, como una más.
export type VocabularioCategoria = { id: string; nombre: string; aprendidas: string[]; conocidas: number; total: number; sinUsar: number }
export async function vocabularioNaming(supabase: Supabase, programaAlumnoId: string): Promise<VocabularioCategoria[]> {
  const { data: programa } = await supabase.from('programas_alumno').select('programa_base_id, naming_conocidos').eq('id', programaAlumnoId).maybeSingle()
  if (!programa) return []
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('id, grupo, nombre, estimulos_rft(posicion, nombre, concepto_imagen, pantalla)').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta').eq('programa_alumno_id', programaAlumnoId),
  ])
  const estado = estadoNaming((clases ?? []).map((c) => c.grupo), dominio ?? [], fasesDe(programa.programa_base_id, clases ?? []))
  const palabraClase = (c: ClaseCopia) => palabraDe(c.estimulos_rft.find((e) => e.posicion === 'A')?.nombre ?? '')
  const aprendidas = new Set<string>()
  for (const set of estado.sets) {
    const del = ((clases ?? []) as ClaseCopia[]).filter((c) => c.grupo === set.grupo)
    if (set.resultado === 'superado' || set.resultado === 'aprendido') del.forEach((c) => aprendidas.add(palabraClase(c)))
    else if (set.resultado === 'fallado' && etapaRol(set.rol) === 'ampliacion') {
      const fallos = await clasesConFallos(supabase, programaAlumnoId, set.grupo)
      del.filter((c) => !fallos.has(c.id)).forEach((c) => aprendidas.add(palabraClase(c)))
    }
  }
  const usadas = palabrasUsadas((clases ?? []) as ClaseCopia[], programa.naming_conocidos ?? [])
  const conocidas = new Set(programa.naming_conocidos ?? [])
  const banco = await objetosCategoria(supabase, programa.programa_base_id, programaAlumnoId)
  const multi = conCategorias(programa.programa_base_id)
  const categorias =
    programa.programa_base_id === ID_APRENDER_A_NOMBRAR
      ? [...(await categoriasNaming(supabase)), { id: CATEGORIA_PROPIOS, nombre: '' }]
      : multi
        ? [...CATEGORIAS_PROGRAMA[programa.programa_base_id!], { id: CATEGORIA_PROPIOS, nombre: '' }]
        : [{ id: programa.programa_base_id ?? '', nombre: '' }]
  return categorias
    .map((c) => {
      const de = banco.filter((o) => (multi ? o.categoria === c.id : true))
      return {
        id: c.id,
        nombre: c.nombre,
        aprendidas: de.filter((o) => aprendidas.has(o.palabra)).map((o) => o.palabra),
        conocidas: de.filter((o) => conocidas.has(o.palabra)).length,
        total: de.length,
        sinUsar: de.filter((o) => !usadas.has(o.palabra)).length,
      }
    })
    .filter((c) => c.total > 0)
}
