import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { CATEGORIA_CENTRO, CATEGORIA_PROPIOS, esGrupoNaming, esPrueba, estadoNaming, etapaRol, GRUPO_PROPIOS, leerAmpliacion, nombreNaming, usaNamingGenerado, type OpcionesAmpliacion } from './naming-generado'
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
  return (await objetosApp(supabase, programaBaseId)).some(conImagen)
}

// Las palabras, en el idioma de la clínica (banco por idioma: las imágenes son las mismas).
// Cada programa usa su banco: las clases de su programa base
// El banco de la categoría para el centro: los estímulos que ha añadido el centro y los de la app
// que no ha ocultado (usuario, 2026-12-21). Las políticas de las tablas dejan ver solo los del centro
async function objetosBase(supabase: Supabase, programaBaseId: string | null): Promise<ObjetoNaming[]> {
  if (!programaBaseId) return []
  const [app, centro, ocultos] = await Promise.all([objetosApp(supabase, programaBaseId), objetosCentro(supabase, programaBaseId), clasesOcultas(supabase, programaBaseId)])
  return [...centro, ...app.filter((o) => !o.claseBaseId || !ocultos.has(o.claseBaseId))]
}

export async function objetosCentro(supabase: Supabase, programaBaseId: string): Promise<(ObjetoNaming & { id: string })[]> {
  const { data } = await supabase.from('naming_banco_centro').select('id, nombre, concepto_imagen').eq('programa_base_id', programaBaseId).order('created_at')
  return (data ?? []).map((f) => ({ id: f.id, palabra: f.nombre, nombreA: `"${f.nombre}"`, nombreB: f.nombre, concepto_imagen: f.concepto_imagen, pantalla: null, categoria: CATEGORIA_CENTRO }))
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

// Tres objetos nuevos para un set, al azar entre los del banco y los del alumno
const elegirTres = (objetos: ObjetoNaming[]) => barajar(objetos).slice(0, 3)

// Lote de la ampliación de vocabulario, tantos como el tamaño del lote
const elegirLote = (objetos: ObjetoNaming[], opciones: OpcionesAmpliacion) => barajar(objetos).slice(0, opciones.tamano)

function barajar<T>(lista: T[]): T[] {
  const copia = [...lista]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}

type ClaseCopia = { id: string; grupo: string; nombre: string; estimulos_rft: { posicion: string | null; nombre: string; concepto_imagen: string | null; pantalla: Json | null }[] }

// Palabras ya usadas en el programa (en algún set de Naming) o que el alumno ya conoce. Los
// grupos de copias antiguas (antes del formato generado, con el banco entero en «Grupo 1…») no
// cuentan: si no, al reactivar la categoría no quedaría ningún objeto (2026-12-21)
export function palabrasUsadas(clases: ClaseCopia[], conocidos: string[]) {
  const usadas = new Set(conocidos)
  for (const c of clases) {
    if (!esGrupoNaming(c.grupo)) continue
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
  const estado = estadoNaming((clases ?? []).map((c) => c.grupo), dominio ?? [])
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
    const nuevos = (await objetosCategoria(supabase, programa.programa_base_id, programaAlumnoId)).filter((o) => !usadas.has(o.palabra))
    objetos = ampliacion ? elegirLote(nuevos, opciones) : elegirTres(nuevos)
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
// conoce
export async function objetosSinUsar(supabase: Supabase, programaAlumnoId: string): Promise<ObjetoNaming[]> {
  const { data: programa } = await supabase.from('programas_alumno').select('programa_base_id, naming_conocidos').eq('id', programaAlumnoId).maybeSingle()
  if (!programa) return []
  const { data: clases } = await supabase.from('clases_rft').select('id, grupo, nombre, estimulos_rft(posicion, nombre, concepto_imagen, pantalla)').eq('programa_alumno_id', programaAlumnoId)
  const usadas = palabrasUsadas((clases ?? []) as ClaseCopia[], [])
  const banco = await objetosCategoria(supabase, programa.programa_base_id, programaAlumnoId)
  return banco.filter((o) => !usadas.has(o.palabra))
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
// «conocidas»: las que ya sabía (marcadas al preparar las pruebas). Una sola fila: la categoría
// del programa, con los objetos del alumno.
export type VocabularioCategoria = { id: string; nombre: string; aprendidas: string[]; conocidas: number; total: number; sinUsar: number }
export async function vocabularioNaming(supabase: Supabase, programaAlumnoId: string): Promise<VocabularioCategoria[]> {
  const { data: programa } = await supabase.from('programas_alumno').select('programa_base_id, naming_conocidos').eq('id', programaAlumnoId).maybeSingle()
  if (!programa) return []
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('id, grupo, nombre, estimulos_rft(posicion, nombre, concepto_imagen, pantalla)').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta').eq('programa_alumno_id', programaAlumnoId),
  ])
  const estado = estadoNaming((clases ?? []).map((c) => c.grupo), dominio ?? [])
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
  if (!banco.length) return []
  return [{
    id: programa.programa_base_id ?? '',
    nombre: '',
    aprendidas: banco.filter((o) => aprendidas.has(o.palabra)).map((o) => o.palabra),
    conocidas: banco.filter((o) => conocidas.has(o.palabra)).length,
    total: banco.length,
    sinUsar: banco.filter((o) => !usadas.has(o.palabra)).length,
  }]
}
