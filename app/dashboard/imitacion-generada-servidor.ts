import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { TRAZOS, PREFIJO_TRAZO } from './escritura/trazos'
import type { TipoLetra } from './escritura/actividad'
import {
  LADO_MATRIZ,
  MODELOS_ENSENAR,
  MODELOS_SONDEO,
  SITUACIONES_ESCALON,
  aciertosPorEstimulo,
  bancoDeFase,
  bancosDe,
  defFase,
  defPorBase,
  esManual,
  leerFaseConjunto,
  leerPaso,
  nombreConjunto,
  recorridoFases,
  resultadoSondeo,
  unirModelos,
  type ConjuntoFase,
  type DefFase,
  type DefPrograma,
  type PasoFase,
} from './imitacion-generada'

type Supabase = Awaited<ReturnType<typeof createClient>>

export type ModeloBanco = { id: string; fase: string; nombre: string; orden: number; clinica_id: string | null; alumno_id: string | null }
type Modelo = { nombre: string; modelo_id: string | null }

const barajar = <T,>(xs: T[]) => {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export async function cargarFases(supabase: Supabase, programaAlumnoId: string) {
  const { data: programa } = await supabase
    .from('programas_alumno')
    .select('id, alumno_id, programa_base_id, modelos_descartados, modelos_preferentes, tipo_letra, fases_superadas')
    .eq('id', programaAlumnoId)
    .maybeSingle()
  const def = defPorBase(programa?.programa_base_id)
  if (!programa || !def) return null
  const [{ data: filas, error: errorFilas }, { data: banco, error: errorBanco }] = await Promise.all([
    supabase
      .from('conjuntos_estimulos_alumno')
      .select('id, nombre, estado, orden, paso, estimulos_alumno(id, nombre, modelo_id, orden), bloques_ensayo(fecha, fase, porcentaje, aciertos, total_ensayos, ensayos_aba_detalle(estimulo_id, correcto, ayuda))')
      .eq('programa_alumno_id', programaAlumnoId),
    supabase
      .from('modelos_banco')
      .select('id, fase, nombre, orden, clinica_id, alumno_id')
      .in('banco', bancosDe(def))
      .eq('activo', true)
      .or(`alumno_id.is.null,alumno_id.eq.${programa.alumno_id}`),
  ])
  // Si la consulta falla (p. ej., se corta por tiempo), no hay datos: con una lista vacía el motor
  // creería que no se ha hecho nada y volvería a crear el primer sondeo
  if (errorFilas || errorBanco) {
    console.error('cargarFases: no se han podido leer los conjuntos', programaAlumnoId, (errorFilas ?? errorBanco)?.message)
    return null
  }
  const todos = filas ?? []
  const conjuntos: ConjuntoFase[] = todos.flatMap((c) => {
    const paso = leerPaso(c.paso)
    if (!paso || paso.gen !== def.gen) return []
    return [{
      id: c.id,
      nombre: c.nombre,
      estado: c.estado,
      orden: c.orden,
      paso,
      estimulos: [...c.estimulos_alumno].sort((a, b) => a.orden - b.orden),
      bloques: c.bloques_ensayo,
    }]
  })
  const vistos = new Set<string>([...programa.modelos_descartados])
  const nombresVistos = new Set<string>()
  for (const c of todos)
    for (const e of c.estimulos_alumno) {
      if (e.modelo_id) vistos.add(e.modelo_id)
      nombresVistos.add(e.nombre.toLowerCase())
    }
  const maxOrden = todos.reduce((m, c) => Math.max(m, c.orden), 0)
  // Todos los conjuntos con su fase (también los manuales, que el motor no lee)
  const porFase = todos.flatMap((c) => {
    const f = leerFaseConjunto(c.paso)
    return f && f.gen === def.gen ? [{ id: c.id, nombre: c.nombre, estado: c.estado, fase: f.fase }] : []
  })
  return { def, programa, conjuntos, porFase, banco: (banco ?? []) as ModeloBanco[], vistos, nombresVistos, maxOrden, preferentes: new Set(programa.modelos_preferentes ?? []) }
}

type Datos = NonNullable<Awaited<ReturnType<typeof cargarFases>>>

// Recorrido con los modelos del banco (las fases de lista los necesitan)
export const recorrido = (d: Datos) =>
  recorridoFases(d.def, d.conjuntos, d.banco.filter((m) => !d.programa.modelos_descartados.includes(m.id)))

// Escritura en la tableta: la actividad de cada paso de ayuda (1 repasar · 2 puntos · 3 inicio,
// flecha y final · 4 copiar); en el sondeo, sin color al trazar. En papel, sin tableta
const AYUDA_ESCRITURA: Record<number, { paso: number; tamano: string; banda: string }> = {
  1: { paso: 1, tamano: 'grande', banda: 'ancha' },
  2: { paso: 2, tamano: 'grande', banda: 'media' },
  3: { paso: 3, tamano: 'mediano', banda: 'media' },
  4: { paso: 4, tamano: 'mediano', banda: 'media' },
  5: { paso: 5, tamano: 'mediano', banda: 'media' },
}
function actividadEscritura(d: Datos, paso: PasoFase): Json | null {
  if (defFase(d.def, paso.fase).tipo !== 'lista' || paso.etapa === 'papel') return null
  const a = AYUDA_ESCRITURA[paso.nivel ?? 3]
  const f = defFase(d.def, paso.fase)
  const conLetra = d.def.eligeLetra && bancoDeFase(d.def, paso.fase) !== 'trazos'
  const letra: TipoLetra | undefined = conLetra ? ((d.programa.tipo_letra as TipoLetra | null) ?? 'palo') : undefined
  // Al dictado, el sondeo es sin modelo a la vista («Escribe…»)
  const dictado = !!f.dictado && paso.etapa === 'sondeo'
  return { tipo: 'trazo', ...a, feedback: paso.etapa !== 'sondeo', ...(letra ? { letra } : {}), ...(dictado ? { dictado: true } : {}) }
}
const CLAVE_TRAZO = new Map(Object.entries(TRAZOS).map(([k, v]) => [v.nombre, k]))
const conceptoDe = (d: Datos, fase: string, nombre: string) => (bancoDeFase(d.def, fase) === 'trazos' && CLAVE_TRAZO.has(nombre) ? PREFIJO_TRAZO + CLAVE_TRAZO.get(nombre) : null)

// Modelos del banco de una fase sin ver: primero los que ya hace, luego los del alumno, luego por orden
export function sinVer(d: Datos, fase: string): ModeloBanco[] {
  const peso = (m: ModeloBanco) => (d.preferentes.has(m.id) ? 0 : m.alumno_id ? 1 : 2)
  return d.banco
    .filter((m) => m.fase === fase && !d.vistos.has(m.id))
    .sort((a, b) => peso(a) - peso(b) || a.orden - b.orden || a.nombre.localeCompare(b.nombre))
}

// Elige n: los preferentes y del alumno primero; del resto, al azar entre los primeros (los más
// fáciles), para repartir modelos entre alumnos
function elegirDelBanco(d: Datos, fase: string, n: number, excluir = new Set<string>()): Modelo[] {
  const lista = sinVer(d, fase).filter((m) => !excluir.has(m.id))
  const primero = lista.filter((m) => d.preferentes.has(m.id) || m.alumno_id)
  const resto = lista.filter((m) => !d.preferentes.has(m.id) && !m.alumno_id)
  const elegidos = [...primero.slice(0, n), ...barajar(resto.slice(0, n + 2))].slice(0, n)
  return elegidos.map((m) => ({ nombre: m.nombre, modelo_id: m.id }))
}

// Modelos que el alumno ya imita: acertados en un sondeo o de un conjunto de enseñanza dominado
function conocidos(d: Datos, fases: string[]): (Modelo & { fase: string })[] {
  const out = new Map<string, Modelo & { fase: string }>()
  for (const c of d.conjuntos) {
    if (!fases.includes(c.paso.fase)) continue
    let ids: string[] = []
    if (c.paso.etapa === 'sondeo') ids = [...(resultadoSondeo(c)?.acertados ?? [])]
    else if (c.estado === 'dominado' || c.estado === 'mantenimiento') ids = c.estimulos.map((e) => e.id)
    for (const e of c.estimulos)
      if (ids.includes(e.id)) out.set(e.nombre, { nombre: e.nombre, modelo_id: e.modelo_id, fase: c.paso.fase })
  }
  return [...out.values()]
}

// Cadenas nuevas con modelos que ya imita: secuencias de movimientos (mezclando tipos) o sílabas
// encadenadas (las de dos empiezan por repetidas: «Ma-ma»)
function cadenas(d: Datos, f: DefFase, n: number): Modelo[] {
  const largo = f.largo ?? 2
  const base = conocidos(d, f.fuentes ?? [])
  if (base.length === 0) return []
  const out: Modelo[] = []
  const usados = new Set(d.nombresVistos)
  const enEsteSet = new Set<string>()
  const anadir = (elegidos: typeof base) => {
    const texto = unirModelos(elegidos.map((m) => m.nombre), f.unir)
    if (usados.has(texto.toLowerCase())) return
    usados.add(texto.toLowerCase())
    for (const m of elegidos) enEsteSet.add(m.nombre)
    out.push({ nombre: texto, modelo_id: null })
  }
  if (f.unir === 'silabas' && largo === 2)
    for (const m of barajar(base).slice(0, 2)) anadir([m, m])
  if (base.length < largo) return out
  for (let intento = 0; intento < 200 && out.length < n; intento++) {
    const elegidos: typeof base = []
    for (const m of barajar(base)) {
      if (elegidos.length === largo) break
      if (elegidos.some((x) => x.nombre === m.nombre)) continue
      // Cada modelo, una sola vez por conjunto mientras haya de sobra
      if (intento < 150 && enEsteSet.has(m.nombre)) continue
      // Grupos para clasificar: todos de la misma fase (dimensión)
      if (f.unir === 'grupos' && elegidos.length > 0 && elegidos[0].fase !== m.fase) continue
      // Mezclar tipos: el siguiente, de otra fase si hay
      if (f.unir !== 'grupos' && intento < 120 && elegidos.length > 0 && elegidos[elegidos.length - 1].fase === m.fase && (f.fuentes?.length ?? 0) > 1) continue
      elegidos.push(m)
    }
    if (elegidos.length === largo) anadir(elegidos)
  }
  return out.slice(0, n)
}

// Verbos y objetos de la matriz: los primeros del banco que no se hayan descartado
export function ladosMatriz(d: Datos, f: DefFase) {
  const [fv, fo] = f.fuentes ?? []
  const lado = (fase: string) =>
    d.banco
      .filter((m) => m.fase === fase && !d.programa.modelos_descartados.includes(m.id))
      .sort((a, b) => (a.alumno_id ? 0 : 1) - (b.alumno_id ? 0 : 1) || a.orden - b.orden)
      .slice(0, LADO_MATRIZ)
  return { verbos: lado(fv), objetos: lado(fo) }
}

// Matriz verbo × objeto: para enseñar, la diagonal; para sondear, combinaciones no vistas de
// verbos y objetos ya enseñados (si aún no hay, cualquiera fuera de la diagonal)
function matriz(d: Datos, f: DefFase, n: number, etapa: PasoFase['etapa'], excluir: Set<string>): Modelo[] {
  const { verbos, objetos } = ladosMatriz(d, f)
  const texto = (i: number, j: number) => `${verbos[i].nombre} ${objetos[j].nombre}`
  const libres: [number, number][] = []
  for (let i = 0; i < verbos.length; i++)
    for (let j = 0; j < objetos.length; j++)
      if (!d.nombresVistos.has(texto(i, j).toLowerCase()) && !excluir.has(texto(i, j))) libres.push([i, j])
  const enseñados = new Set(
    d.conjuntos.filter((c) => c.paso.fase === f.id && c.paso.etapa !== 'sondeo').flatMap((c) => c.estimulos.map((e) => e.nombre))
  )
  const vEns = new Set<number>()
  const oEns = new Set<number>()
  for (let i = 0; i < verbos.length; i++) for (let j = 0; j < objetos.length; j++) if (enseñados.has(texto(i, j))) {
        vEns.add(i)
        oEns.add(j)
      }
  let orden: [number, number][]
  if (etapa === 'sondeo') {
    const recombinadas = barajar(libres.filter(([i, j]) => i !== j && vEns.has(i) && oEns.has(j)))
    const resto = barajar(libres.filter(([i, j]) => i !== j && !(vEns.has(i) && oEns.has(j))))
    orden = [...recombinadas, ...resto, ...barajar(libres.filter(([i, j]) => i === j))]
  } else {
    orden = [...libres.filter(([i, j]) => i === j), ...barajar(libres.filter(([i, j]) => i !== j))]
  }
  return orden.slice(0, n).map(([i, j]) => ({ nombre: texto(i, j), modelo_id: null }))
}

function modelosNuevos(d: Datos, fase: string, n: number, excluir = new Set<string>(), etapa: PasoFase['etapa'] = 'sondeo'): Modelo[] {
  const f = defFase(d.def, fase)
  if (f.tipo === 'banco' || f.tipo === 'escalones') return elegirDelBanco(d, fase, n, excluir)
  if (f.tipo === 'cadena') return cadenas(d, f, n)
  if (f.tipo === 'matriz') return matriz(d, f, n, etapa, excluir)
  // Generalización: sobre todo modelos que ya imita, más alguno nuevo
  const nuevosDe = f.nuevosDe ?? []
  const viejos = barajar(conocidos(d, f.fuentes ?? []))
    .filter((m) => !excluir.has(m.modelo_id ?? m.nombre))
    .slice(0, n - nuevosDe.length)
  const nuevos = nuevosDe.flatMap((x) => elegirDelBanco(d, x, 1, excluir))
  return barajar([...viejos, ...nuevos]).slice(0, n)
}

async function crearConjunto(supabase: Supabase, d: Datos, paso: PasoFase, modelos: Modelo[]) {
  if (modelos.length === 0) return null
  const { data: c, error } = await supabase
    .from('conjuntos_estimulos_alumno')
    .insert({
      programa_alumno_id: d.programa.id,
      nombre: nombreConjunto(paso),
      orden: d.maxOrden + 1,
      estado: paso.etapa === 'sondeo' || paso.etapa === 'papel' ? 'linea_base' : 'adquisicion',
      paso,
      actividad_tablet: actividadEscritura(d, paso),
    })
    .select('id')
    .single()
  if (error || !c) return null
  await supabase
    .from('estimulos_alumno')
    .insert(modelos.map((m, i) => ({ conjunto_id: c.id, nombre: m.nombre, modelo_id: m.modelo_id, orden: i + 1, concepto_imagen: conceptoDe(d, paso.fase, m.nombre) })))
  return c.id
}

// Crea lo que toque (sondeo, enseñanza o «dos alternados») hasta que haya un conjunto en el que
// tomar datos. Devuelve el recorrido y, si falta algo, un aviso: 'noQuedan' (sin modelos nuevos)
// o 'lista' (falta la lista inicial de lo que ya hace).
export async function asegurarFases(supabase: Supabase, programaAlumnoId: string) {
  const aviso: 'noQuedan' | 'lista' | 'letra' | null = null
  // Gestión manual: el motor no crea nada
  const d0 = await cargarFases(supabase, programaAlumnoId)
  if (!d0) return null
  if (esManual(d0.def)) return { ...recorrido(d0), datos: d0, aviso }
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    const d = vuelta === 0 ? d0 : await cargarFases(supabase, programaAlumnoId)
    if (!d) return null
    const rec = recorrido(d)
    if (d.def.listaInicial && d.programa.modelos_preferentes === null && d.conjuntos.length === 0) return { ...rec, datos: d, aviso: 'lista' as const }
    // El tipo de letra se elige al llegar a la primera fase con letras (en «Escribir», tras los trazos)
    const enLetras = (fase: string) => bancoDeFase(d.def, fase) !== 'trazos'
    if (d.def.eligeLetra && !d.programa.tipo_letra && rec.actual && enLetras(rec.actual.fase) && !d.conjuntos.some((c) => enLetras(c.paso.fase)))
      return { ...rec, datos: d, aviso: 'letra' as const }
    const f = rec.actual
    if (!f || !f.accion) return { ...rec, datos: d, aviso }
    const paso = (etapa: PasoFase['etapa']): PasoFase => ({ gen: d.def.gen, fase: f.fase, etapa, ronda: f.ronda })
    let creado: string | null = null
    if (f.accion === 'crear_lista' && f.crear) {
      // Primer escalón: las situaciones del alumno y las que ya hace primero
      const primerEscalon = defFase(d.def, f.fase).tipo === 'escalones' && !d.conjuntos.some((c) => c.paso.fase === f.fase)
      const modelos = primerEscalon ? elegirDelBanco(d, f.fase, SITUACIONES_ESCALON) : f.crear.modelos
      creado = await crearConjunto(supabase, d, { gen: d.def.gen, fase: f.fase, etapa: f.crear.etapa, ronda: f.crear.ronda, ...(f.crear.nivel ? { nivel: f.crear.nivel } : {}) }, modelos)
    } else if (f.accion === 'crear_sondeo') {
      creado = await crearConjunto(supabase, d, paso('sondeo'), modelosNuevos(d, f.fase, MODELOS_SONDEO))
    } else if (f.accion === 'crear_ensenar') {
      // Primero los que falló en el sondeo; se completa con nuevos
      const sondeo = d.conjuntos.find((c) => c.paso.fase === f.fase && c.paso.etapa === 'sondeo' && c.paso.ronda === f.ronda)
      const r = sondeo ? resultadoSondeo(sondeo) : null
      // (en la matriz se enseña siempre la diagonal)
      const esMatriz = defFase(d.def, f.fase).tipo === 'matriz'
      const fallados: Modelo[] = (esMatriz ? [] : sondeo?.estimulos ?? []).filter((e) => r?.fallados.has(e.id)).slice(0, MODELOS_ENSENAR).map((e) => ({ nombre: e.nombre, modelo_id: e.modelo_id }))
      const excluir = new Set(fallados.map((m) => m.modelo_id ?? m.nombre))
      const resto = modelosNuevos(d, f.fase, MODELOS_ENSENAR - fallados.length, excluir, 'ensenar')
      creado = await crearConjunto(supabase, d, paso('ensenar'), [...fallados, ...resto])
    } else if (f.accion === 'crear_dos') {
      const ensenar = d.conjuntos.find((c) => c.paso.fase === f.fase && c.paso.etapa === 'ensenar' && c.paso.ronda === f.ronda)
      if (ensenar) creado = await crearConjunto(supabase, d, paso('dos'), peoresDe(ensenar, 2))
    }
    if (!creado) return { ...rec, datos: d, aviso: 'noQuedan' as const }
  }
  const d = await cargarFases(supabase, programaAlumnoId)
  return d ? { ...recorrido(d), datos: d, aviso } : null
}

// Los n modelos con menos aciertos en la enseñanza
export function peoresDe(c: ConjuntoFase, n: number): Modelo[] {
  const ac = aciertosPorEstimulo(c)
  return [...c.estimulos]
    .sort((a, b) => (ac.get(a.id) ?? 0) - (ac.get(b.id) ?? 0) || a.orden - b.orden)
    .slice(0, n)
    .map((e) => ({ nombre: e.nombre, modelo_id: e.modelo_id }))
}

export async function crearUnoAUno(supabase: Supabase, programaAlumnoId: string) {
  const d = await cargarFases(supabase, programaAlumnoId)
  if (!d) return false
  const f = recorrido(d).actual
  if (!f?.ofrecerUnoAUno || !f.actual) return false
  return !!(await crearConjunto(supabase, d, { gen: d.def.gen, fase: f.fase, etapa: 'uno', ronda: f.ronda }, peoresDe(f.actual, 1)))
}

// Fase de emparejamiento (opcional): solo antes de tomar datos en la primera fase. Sus estímulos
// son sonidos de la primera fase con banco, sin modelo_id (no cuentan como vistos)
export async function crearEmparejamiento(supabase: Supabase, programaAlumnoId: string) {
  const d = await cargarFases(supabase, programaAlumnoId)
  if (!d) return false
  const emp = d.def.fases.find((f) => f.tipo === 'emparejamiento')
  const primera = d.def.fases.find((f) => f.tipo === 'banco')
  if (!emp || !primera || d.conjuntos.some((c) => c.paso.fase === emp.id)) return false
  if (d.conjuntos.some((c) => c.bloques.length > 0)) return false
  const sonidos = d.banco
    .filter((m) => m.fase === primera.id && !m.alumno_id)
    .sort((a, b) => (d.preferentes.has(a.id) ? 0 : 1) - (d.preferentes.has(b.id) ? 0 : 1) || a.orden - b.orden)
    .slice(0, 3)
    .map((m) => ({ nombre: m.nombre, modelo_id: null }))
  return !!(await crearConjunto(supabase, d, { gen: d.def.gen, fase: emp.id, etapa: 'ensenar', ronda: 1 }, sonidos))
}

// Fase opcional (sensoriales de Igualar): la empieza el terapeuta cuando ya está abierta y no hay
// otra opcional en curso
export async function empezarOpcional(supabase: Supabase, programaAlumnoId: string, fase: string) {
  const d = await cargarFases(supabase, programaAlumnoId)
  if (!d) return false
  const f = d.def.fases.find((x) => x.id === fase)
  const rec = recorrido(d)
  if (!f?.opcional || rec.fases.find((x) => x.fase === fase)?.estado !== 'opcional') return false
  if (rec.actual && defFase(d.def, rec.actual.fase).opcional) return false
  if (f.tipo === 'escalones')
    return !!(await crearConjunto(supabase, d, { gen: d.def.gen, fase, etapa: 'ensenar', ronda: 1, nivel: 1 }, elegirDelBanco(d, fase, SITUACIONES_ESCALON)))
  return !!(await crearConjunto(supabase, d, { gen: d.def.gen, fase, etapa: 'sondeo', ronda: 1 }, modelosNuevos(d, fase, MODELOS_SONDEO)))
}

// Escritura: si no avanza, se baja un paso de ayuda con los mismos modelos
export async function bajarPasoEscritura(supabase: Supabase, programaAlumnoId: string) {
  const d = await cargarFases(supabase, programaAlumnoId)
  if (!d) return false
  const f = recorrido(d).actual
  if (!f?.ofrecerBajar || !f.actual) return false
  const p = f.actual.paso
  return !!(await crearConjunto(supabase, d, { ...p, nivel: (p.nivel ?? 3) - 1 }, f.actual.estimulos.map((e) => ({ nombre: e.nombre, modelo_id: e.modelo_id }))))
}

export type { DefPrograma }

// Fases de un programa de gestión manual: superada si el terapeuta la dio por superada (o, si aún
// no ha marcado ninguna, si el motor la superó con sus sondeos antes del cambio); el avance de
// una fase sin superar es la parte de sus conjuntos dominados
export type FaseManual = { fase: string; superada: boolean; pct: number; conjuntos: number }
export function superadasManual(d: Datos): Set<string> {
  if (d.programa.fases_superadas) return new Set(d.programa.fases_superadas)
  return new Set(recorrido(d).fases.filter((f) => f.estado === 'superada').map((f) => f.fase))
}
export function estadoFasesManual(d: Datos): FaseManual[] {
  const superadas = superadasManual(d)
  return d.def.fases
    .filter((f) => !f.opcional)
    .map((f) => {
      const cs = d.porFase.filter((c) => c.fase === f.id)
      const superada = superadas.has(f.id)
      const dominados = cs.filter((c) => c.estado === 'dominado' || c.estado === 'mantenimiento').length
      return { fase: f.id, superada, pct: superada ? 100 : cs.length ? Math.round((dominados / cs.length) * 100) : 0, conjuntos: cs.length }
    })
}

// «No tengo este objeto» en la matriz: el objeto se cambia en todas sus combinaciones. Solo si
// ningún conjunto de la matriz tiene datos; los que no tienen se borran y se vuelven a crear
export async function cambiarObjetoMatriz(supabase: Supabase, programaAlumnoId: string, modeloId: string) {
  const d = await cargarFases(supabase, programaAlumnoId)
  if (!d) return { error: 'Programa no encontrado' }
  const f = d.def.fases.find((x) => x.tipo === 'matriz')
  if (!f) return { error: 'Este programa no tiene matriz' }
  const propios = d.conjuntos.filter((c) => c.paso.fase === f.id)
  if (propios.some((c) => c.bloques.length > 0)) return { error: 'La matriz ya tiene datos: no se puede cambiar el objeto.' }
  if (!ladosMatriz(d, f).objetos.some((m) => m.id === modeloId)) return { error: 'Objeto no encontrado' }
  await supabase.from('programas_alumno').update({ modelos_descartados: [...d.programa.modelos_descartados, modeloId] }).eq('id', programaAlumnoId)
  for (const c of propios) {
    await supabase.from('estimulos_alumno').delete().eq('conjunto_id', c.id)
    await supabase.from('conjuntos_estimulos_alumno').delete().eq('id', c.id)
  }
  await asegurarFases(supabase, programaAlumnoId)
  return { success: true }
}
