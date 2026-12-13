import type { createClient } from '@/utils/supabase/server'
import {
  BANCO_IMITACION,
  FASES_CON_BANCO,
  MODELOS_ENSENAR,
  MODELOS_SONDEO,
  aciertosPorEstimulo,
  leerPaso,
  nombreConjunto,
  recorridoImitacion,
  resultadoSondeo,
  textoSecuencia,
  type ConjuntoImitacion,
  type FaseImitacion,
  type PasoImitacion,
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

export async function cargarImitacion(supabase: Supabase, programaAlumnoId: string) {
  const { data: programa } = await supabase
    .from('programas_alumno')
    .select('id, alumno_id, modelos_descartados')
    .eq('id', programaAlumnoId)
    .maybeSingle()
  if (!programa) return null
  const [{ data: filas }, { data: banco }] = await Promise.all([
    supabase
      .from('conjuntos_estimulos_alumno')
      .select('id, nombre, estado, orden, paso, estimulos_alumno(id, nombre, modelo_id, orden), bloques_ensayo(fecha, fase, porcentaje, aciertos, total_ensayos, ensayos_aba_detalle(estimulo_id, correcto, ayuda))')
      .eq('programa_alumno_id', programaAlumnoId),
    supabase
      .from('modelos_banco')
      .select('id, fase, nombre, orden, clinica_id, alumno_id')
      .eq('banco', BANCO_IMITACION)
      .eq('activo', true)
      .or(`alumno_id.is.null,alumno_id.eq.${programa.alumno_id}`),
  ])
  const todos = filas ?? []
  const conjuntos: ConjuntoImitacion[] = todos.flatMap((c) => {
    const paso = leerPaso(c.paso)
    if (!paso) return []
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
  return { programa, conjuntos, banco: (banco ?? []) as ModeloBanco[], vistos, nombresVistos, maxOrden }
}

type Datos = NonNullable<Awaited<ReturnType<typeof cargarImitacion>>>

// Modelos del banco de una fase sin ver: primero los del alumno, después por orden
export function sinVer(d: Datos, fase: FaseImitacion): ModeloBanco[] {
  return d.banco
    .filter((m) => m.fase === fase && !d.vistos.has(m.id))
    .sort((a, b) => (a.alumno_id ? 0 : 1) - (b.alumno_id ? 0 : 1) || a.orden - b.orden || a.nombre.localeCompare(b.nombre))
}

// Elige n de entre los primeros (los más fáciles), al azar, para repartir modelos entre alumnos
function elegirDelBanco(d: Datos, fase: FaseImitacion, n: number, excluir = new Set<string>()): Modelo[] {
  const lista = sinVer(d, fase).filter((m) => !excluir.has(m.id))
  const delAlumno = lista.filter((m) => m.alumno_id)
  const resto = lista.filter((m) => !m.alumno_id)
  const elegidos = [...delAlumno.slice(0, n), ...barajar(resto.slice(0, n + 2))].slice(0, n)
  return elegidos.map((m) => ({ nombre: m.nombre, modelo_id: m.id }))
}

// Modelos que el alumno ya imita: acertados en un sondeo o de un conjunto de enseñanza dominado
function conocidos(d: Datos, fases: FaseImitacion[]): (Modelo & { fase: FaseImitacion })[] {
  const out = new Map<string, Modelo & { fase: FaseImitacion }>()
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

// Secuencias nuevas con modelos que ya imita, mezclando tipos cuando se puede
function secuencias(d: Datos, largo: number, n: number, excluir = new Set<string>()): Modelo[] {
  const base = conocidos(d, ['gruesa', 'fina', 'orofacial'])
  if (base.length < largo) return []
  const out: Modelo[] = []
  const usados = new Set([...d.nombresVistos, ...excluir])
  // Cada modelo, una sola vez por conjunto mientras haya de sobra
  const enEsteSet = new Set<string>()
  for (let intento = 0; intento < 200 && out.length < n; intento++) {
    const elegidos: typeof base = []
    for (const m of barajar(base)) {
      if (elegidos.length === largo) break
      if (elegidos.some((x) => x.nombre === m.nombre)) continue
      if (intento < 150 && enEsteSet.has(m.nombre)) continue
      // Mezclar tipos: el siguiente, de otra fase si hay
      if (intento < 120 && elegidos.length > 0 && elegidos[elegidos.length - 1].fase === m.fase) continue
      elegidos.push(m)
    }
    if (elegidos.length < largo) continue
    const texto = textoSecuencia(elegidos.map((m) => m.nombre))
    if (usados.has(texto.toLowerCase())) continue
    usados.add(texto.toLowerCase())
    for (const m of elegidos) enEsteSet.add(m.nombre)
    out.push({ nombre: texto, modelo_id: null })
  }
  return out
}

function modelosNuevos(d: Datos, fase: FaseImitacion, n: number, excluir = new Set<string>()): Modelo[] {
  if (FASES_CON_BANCO.includes(fase)) return elegirDelBanco(d, fase, n, excluir)
  if (fase === 'sec2') return secuencias(d, 2, n, excluir)
  if (fase === 'sec3') return secuencias(d, 3, n, excluir)
  // Generalización: sobre todo modelos que ya imita, más alguno nuevo
  const viejos = barajar(conocidos(d, ['gruesa', 'fina', 'orofacial'])).filter((m) => !excluir.has(m.modelo_id ?? m.nombre)).slice(0, n - 2)
  const nuevos = [...elegirDelBanco(d, 'gruesa', 1, excluir), ...elegirDelBanco(d, 'fina', 1, excluir)]
  return barajar([...viejos, ...nuevos]).slice(0, n)
}

async function crearConjunto(supabase: Supabase, d: Datos, paso: PasoImitacion, modelos: Modelo[]) {
  if (modelos.length === 0) return null
  const { data: c, error } = await supabase
    .from('conjuntos_estimulos_alumno')
    .insert({
      programa_alumno_id: d.programa.id,
      nombre: nombreConjunto(paso),
      orden: d.maxOrden + 1,
      estado: paso.etapa === 'sondeo' ? 'linea_base' : 'adquisicion',
      paso,
    })
    .select('id')
    .single()
  if (error || !c) return null
  await supabase.from('estimulos_alumno').insert(modelos.map((m, i) => ({ conjunto_id: c.id, nombre: m.nombre, modelo_id: m.modelo_id, orden: i + 1 })))
  return c.id
}

const NO_QUEDAN = 'No quedan modelos nuevos para esta fase: añada modelos de la clínica o del alumno.'

// Crea lo que toque (sondeo, enseñanza o «dos alternados») hasta que haya un conjunto en el que
// tomar datos. Devuelve el recorrido y, si falta, un aviso.
export async function asegurarImitacion(supabase: Supabase, programaAlumnoId: string) {
  let aviso: string | null = null
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    const d = await cargarImitacion(supabase, programaAlumnoId)
    if (!d) return null
    const rec = recorridoImitacion(d.conjuntos)
    const f = rec.actual
    if (!f || !f.accion) return { ...rec, datos: d, aviso }
    const paso = (etapa: PasoImitacion['etapa']): PasoImitacion => ({ gen: 'imitacion', fase: f.fase, etapa, ronda: f.ronda })
    let creado: string | null = null
    if (f.accion === 'crear_sondeo') {
      creado = await crearConjunto(supabase, d, paso('sondeo'), modelosNuevos(d, f.fase, MODELOS_SONDEO))
    } else if (f.accion === 'crear_ensenar') {
      // Primero los que falló en el sondeo; se completa con nuevos
      const sondeo = d.conjuntos.find((c) => c.paso.fase === f.fase && c.paso.etapa === 'sondeo' && c.paso.ronda === f.ronda)
      const r = sondeo ? resultadoSondeo(sondeo) : null
      const fallados: Modelo[] = (sondeo?.estimulos ?? []).filter((e) => r?.fallados.has(e.id)).slice(0, MODELOS_ENSENAR).map((e) => ({ nombre: e.nombre, modelo_id: e.modelo_id }))
      const excluir = new Set(fallados.map((m) => m.modelo_id ?? m.nombre))
      const resto = modelosNuevos(d, f.fase, MODELOS_ENSENAR - fallados.length, excluir)
      creado = await crearConjunto(supabase, d, paso('ensenar'), [...fallados, ...resto])
    } else if (f.accion === 'crear_dos') {
      const ensenar = d.conjuntos.find((c) => c.paso.fase === f.fase && c.paso.etapa === 'ensenar' && c.paso.ronda === f.ronda)
      if (ensenar) creado = await crearConjunto(supabase, d, paso('dos'), peoresDe(ensenar, 2))
    }
    if (!creado) {
      aviso = NO_QUEDAN
      return { ...rec, datos: d, aviso }
    }
  }
  const d = await cargarImitacion(supabase, programaAlumnoId)
  return d ? { ...recorridoImitacion(d.conjuntos), datos: d, aviso } : null
}

// Los n modelos con menos aciertos en la enseñanza
export function peoresDe(c: ConjuntoImitacion, n: number): Modelo[] {
  const ac = aciertosPorEstimulo(c)
  return [...c.estimulos]
    .sort((a, b) => (ac.get(a.id) ?? 0) - (ac.get(b.id) ?? 0) || a.orden - b.orden)
    .slice(0, n)
    .map((e) => ({ nombre: e.nombre, modelo_id: e.modelo_id }))
}

export async function crearUnoAUno(supabase: Supabase, programaAlumnoId: string) {
  const d = await cargarImitacion(supabase, programaAlumnoId)
  if (!d) return false
  const f = recorridoImitacion(d.conjuntos).actual
  if (!f?.ofrecerUnoAUno || !f.actual) return false
  return !!(await crearConjunto(supabase, d, { gen: 'imitacion', fase: f.fase, etapa: 'uno', ronda: f.ronda }, peoresDe(f.actual, 1)))
}
