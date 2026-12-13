// «Imitación Generalizada» (1.2.0): programa ABA con fases que lleva la app. Cada fase empieza con
// un sondeo de modelos nuevos (4 de 5 a la primera la supera); si no, se enseña un conjunto de 3
// (criterio del programa) y se vuelve a sondear con otros. Si la enseñanza no avanza, se puede
// enseñar uno a uno (uno solo → dos alternados → de nuevo los tres).
// Aquí solo la lógica pura: qué paso toca a partir de los conjuntos del alumno. Los nombres de
// fase de aquí son los de los conjuntos que se guardan; los de pantalla están en textos.imitacion.

import type { Json } from '@/database.types'

export const ID_IMITACION_GENERALIZADA = '9c4e1a70-3b2d-4f81-a6e5-0d7b2c8f1a04'
export const BANCO_IMITACION = 'imitacion'

export type FaseImitacion = 'objetos' | 'gruesa' | 'fina' | 'orofacial' | 'sec2' | 'sec3' | 'generalizacion'
export type EtapaImitacion = 'sondeo' | 'ensenar' | 'uno' | 'dos'
export type PasoImitacion = { gen: 'imitacion'; fase: FaseImitacion; etapa: EtapaImitacion; ronda: number }

export const FASES_IMITACION: { id: FaseImitacion; numero: string; nombre: string }[] = [
  { id: 'objetos', numero: '1', nombre: 'Acciones con objetos' },
  { id: 'gruesa', numero: '2', nombre: 'Motricidad gruesa' },
  { id: 'fina', numero: '3', nombre: 'Motricidad fina' },
  { id: 'orofacial', numero: '4', nombre: 'Cara y boca' },
  { id: 'sec2', numero: '5', nombre: 'Secuencias de 2 movimientos' },
  { id: 'sec3', numero: '5', nombre: 'Secuencias de 3 movimientos' },
  { id: 'generalizacion', numero: '6', nombre: 'Otra persona y otro sitio' },
]

// Fases con banco propio de modelos (las demás combinan o reutilizan modelos ya imitados)
export const FASES_CON_BANCO: FaseImitacion[] = ['objetos', 'gruesa', 'fina', 'orofacial']

export const MODELOS_SONDEO = 5
export const MODELOS_ENSENAR = 3
export const PORCENTAJE_SONDEO = 80 // 4 de 5
const UMBRAL_UNO_A_UNO = 50

export function leerPaso(p: Json | null | undefined): PasoImitacion | null {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null
  const o = p as Record<string, unknown>
  if (o.gen !== 'imitacion') return null
  if (!FASES_IMITACION.some((f) => f.id === o.fase)) return null
  if (!['sondeo', 'ensenar', 'uno', 'dos'].includes(o.etapa as string)) return null
  return { gen: 'imitacion', fase: o.fase as FaseImitacion, etapa: o.etapa as EtapaImitacion, ronda: Number(o.ronda) || 1 }
}

export const nombreFase = (f: FaseImitacion) => FASES_IMITACION.find((x) => x.id === f)!.nombre

export function nombreConjunto(p: PasoImitacion): string {
  const etapa = p.etapa === 'sondeo' ? `sondeo ${p.ronda}` : p.etapa === 'ensenar' ? `enseñar ${p.ronda}` : p.etapa === 'uno' ? 'uno a uno' : 'dos alternados'
  return `${nombreFase(p.fase)} · ${etapa}`
}

// Datos de un conjunto tal como los carga el servidor
export type DetalleEnsayo = { estimulo_id: string; correcto: boolean; ayuda: string }
export type BloqueConjunto = { fecha: string; fase: string; porcentaje: number | null; aciertos: number; total_ensayos: number; ensayos_aba_detalle: DetalleEnsayo[] }
export type EstimuloConjunto = { id: string; nombre: string; modelo_id: string | null; orden: number }
export type ConjuntoImitacion = {
  id: string
  nombre: string
  estado: string
  orden: number
  paso: PasoImitacion
  estimulos: EstimuloConjunto[]
  bloques: BloqueConjunto[]
}

const aciertoDe = (d: DetalleEnsayo) => d.correcto && d.ayuda === 'independiente'

// Resultado del sondeo: su primer bloque
export function resultadoSondeo(c: ConjuntoImitacion) {
  const b = [...c.bloques].sort((x, y) => x.fecha.localeCompare(y.fecha))[0]
  if (!b) return null
  const fallados = new Set<string>()
  const acertados = new Set<string>()
  for (const d of b.ensayos_aba_detalle) (aciertoDe(d) ? acertados : fallados).add(d.estimulo_id)
  for (const id of acertados) fallados.delete(id)
  const total = b.total_ensayos || 1
  const porcentaje = Math.round((b.aciertos / total) * 100)
  return { aciertos: b.aciertos, total: b.total_ensayos, porcentaje, superado: porcentaje >= PORCENTAJE_SONDEO, fallados, acertados }
}

// Aciertos por estímulo en la enseñanza (para elegir con cuál empezar uno a uno)
export function aciertosPorEstimulo(c: ConjuntoImitacion): Map<string, number> {
  const m = new Map<string, { a: number; t: number }>()
  for (const b of c.bloques)
    for (const d of b.ensayos_aba_detalle) {
      const x = m.get(d.estimulo_id) ?? { a: 0, t: 0 }
      x.t++
      if (aciertoDe(d)) x.a++
      m.set(d.estimulo_id, x)
    }
  return new Map([...m].map(([k, v]) => [k, v.t ? v.a / v.t : 0]))
}

export type Accion = 'crear_sondeo' | 'crear_ensenar' | 'crear_dos'

export type EstadoFase = {
  fase: FaseImitacion
  estado: 'bloqueada' | 'pendiente' | 'en_curso' | 'superada'
  ronda: number
  // Conjunto en el que hay que tomar datos ahora
  actual: ConjuntoImitacion | null
  // Lo que la app debe crear (automático)
  accion: Accion | null
  ofrecerUnoAUno: boolean
  sondeos: { ronda: number; aciertos: number; total: number; superado: boolean }[]
}

const dominado = (c: ConjuntoImitacion) => c.estado === 'dominado' || c.estado === 'mantenimiento'

function estadoDeFase(fase: FaseImitacion, conjuntos: ConjuntoImitacion[]): Omit<EstadoFase, 'estado'> & { estado: 'pendiente' | 'en_curso' | 'superada' } {
  const propios = conjuntos.filter((c) => c.paso.fase === fase)
  const sondeos = propios
    .filter((c) => c.paso.etapa === 'sondeo')
    .map((c) => ({ c, r: resultadoSondeo(c) }))
    .sort((a, b) => a.c.paso.ronda - b.c.paso.ronda)
  const resumen = sondeos.filter((s) => s.r).map((s) => ({ ronda: s.c.paso.ronda, aciertos: s.r!.aciertos, total: s.r!.total, superado: s.r!.superado }))
  const base = { fase, actual: null, accion: null, ofrecerUnoAUno: false, sondeos: resumen }
  if (sondeos.length === 0) return { ...base, estado: 'pendiente', ronda: 1, accion: 'crear_sondeo' }

  const ultimo = sondeos[sondeos.length - 1]
  const ronda = ultimo.c.paso.ronda
  if (!ultimo.r) return { ...base, estado: 'en_curso', ronda, actual: ultimo.c }
  if (ultimo.r.superado) return { ...base, estado: 'superada', ronda }

  const deRonda = (e: EtapaImitacion) => propios.find((c) => c.paso.ronda === ronda && c.paso.etapa === e) ?? null
  const ensenar = deRonda('ensenar')
  if (!ensenar) return { ...base, estado: 'en_curso', ronda, accion: 'crear_ensenar' }
  if (dominado(ensenar)) return { ...base, estado: 'en_curso', ronda: ronda + 1, accion: 'crear_sondeo' }

  const uno = deRonda('uno')
  const dos = deRonda('dos')
  if (uno && !dominado(uno)) return { ...base, estado: 'en_curso', ronda, actual: uno }
  if (uno && !dos) return { ...base, estado: 'en_curso', ronda, accion: 'crear_dos' }
  if (dos && !dominado(dos)) return { ...base, estado: 'en_curso', ronda, actual: dos }

  const intervencion = ensenar.bloques.filter((b) => b.fase === 'intervencion').sort((a, b) => a.fecha.localeCompare(b.fecha))
  const ultimos = intervencion.slice(-2)
  const ofrecerUnoAUno =
    !uno && ensenar.estimulos.length > 1 && ultimos.length === 2 && ultimos.every((b) => (b.porcentaje ?? 0) < UMBRAL_UNO_A_UNO)
  return { ...base, estado: 'en_curso', ronda, actual: ensenar, ofrecerUnoAUno }
}

// Recorrido completo: las fases se abren en orden
export function recorridoImitacion(conjuntos: ConjuntoImitacion[]): { fases: EstadoFase[]; actual: EstadoFase | null } {
  const fases: EstadoFase[] = []
  let abierta = true
  for (const f of FASES_IMITACION) {
    if (!abierta) {
      fases.push({ fase: f.id, estado: 'bloqueada', ronda: 1, actual: null, accion: null, ofrecerUnoAUno: false, sondeos: [] })
      continue
    }
    const e = estadoDeFase(f.id, conjuntos)
    fases.push(e)
    if (e.estado !== 'superada') abierta = false
  }
  return { fases, actual: fases.find((f) => f.estado === 'pendiente' || f.estado === 'en_curso') ?? null }
}

// Une modelos en una secuencia: «Aplaudir, soplar y sacar la lengua»
export function textoSecuencia(nombres: string[]): string {
  const partes = nombres.map((n, i) => (i === 0 ? n : n.charAt(0).toLowerCase() + n.slice(1)))
  return partes.length < 2 ? partes.join('') : `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}`
}

// Qué aviso de textos.imitacion.avisos corresponde a cada paso en la toma de datos
export function claveAviso(p: PasoImitacion): 'sondeoGeneralizacion' | 'sondeo' | 'ensenarGeneralizacion' | 'ensenar' | 'uno' | 'dos' {
  if (p.etapa === 'sondeo') return p.fase === 'generalizacion' ? 'sondeoGeneralizacion' : 'sondeo'
  if (p.etapa === 'uno' || p.etapa === 'dos') return p.etapa
  return p.fase === 'generalizacion' ? 'ensenarGeneralizacion' : 'ensenar'
}
