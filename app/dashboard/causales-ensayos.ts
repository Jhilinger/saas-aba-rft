// Ensayos de «Derivar Relaciones Causales» (ver causales-generada.ts). Funciones puras: la tableta
// las llama al empezar cada bloque. Los textos llegan de textos/index.ts.

import type { EtapaCausal, TipoSetCausal } from './causales-generada'
import type { Textos } from './textos'

type T_ = Textos['causales']
type Uso = 'ensenar' | 'probar'

// Efectos que produce la tableta (emoji y cómo se mueve; sus nombres están en los textos)
export type ModoEfecto = 'brilla' | 'aparece' | 'sube' | 'mueve' | 'vibra' | 'cambia'
export const EFECTOS: Record<string, { e: string; e2?: string; modo: ModoEfecto; uso: Uso }> = {
  luz: { e: '💡', modo: 'brilla', uso: 'ensenar' },
  campana: { e: '🔔', modo: 'vibra', uso: 'ensenar' },
  estrella: { e: '⭐', modo: 'aparece', uso: 'ensenar' },
  globo: { e: '🎈', modo: 'sube', uso: 'ensenar' },
  coche: { e: '🚗', modo: 'mueve', uso: 'ensenar' },
  musica: { e: '🎵', modo: 'aparece', uso: 'probar' },
  flor: { e: '🌱', e2: '🌷', modo: 'cambia', uso: 'probar' },
  arcoiris: { e: '🌈', modo: 'aparece', uso: 'probar' },
  pajaro: { e: '🐦', modo: 'vibra', uso: 'probar' },
  cohete: { e: '🚀', modo: 'sube', uso: 'probar' },
}
// Botones de colores de «lo que hago yo» (el color no dice nada del efecto)
export const COLORES: Record<string, string> = { rojo: '#ef4444', azul: '#3b82f6', verde: '#22c55e', amarillo: '#facc15' }

// Viñetas de causa y efecto del banco (conceptos.ts, CAUSALES). Faltan las de generalización
// (límite de gasto de Gemini): el test usa tres de las siete
const VINETAS: [string, Uso][] = [
  ['vela', 'ensenar'],
  ['torre', 'ensenar'],
  ['vaso', 'ensenar'],
  ['globo', 'ensenar'],
  ['huevo', 'probar'],
  ['lampara', 'probar'],
  ['papel', 'probar'],
]
export const CONCEPTOS_CAUSALES_GEN = VINETAS.flatMap(([s]) => [`causales/${s}-causa`, `causales/${s}-efecto`])

export type ItemCaus =
  | { k: 'boton'; color: string }
  | { k: 'sim'; sim: string }
  | { k: 'efecto'; efecto: string }
  | { k: 'img'; img: string }
export type TrozoCaus = {
  texto: string
  luz: number[]
  // «Lo que hago yo»: el alumno toca este botón y se dispara la cadena
  toca?: number
  dispara?: number[]
  // Puente: el cable que aparece al decir la frase (causa → efecto)
  cable?: [number, number]
}
export type EnsayoCaus = {
  forma: 'oyente' | 'hablante'
  items: ItemCaus[]
  // Viñetas: la que se ve arriba, sola (no se toca)
  muestra?: number
  trozos: TrozoCaus[]
  pregunta: string
  luzPregunta: number[]
  tocables: number[]
  correcta: number
  opciones: string[]
  correctaOpcion?: number
  // Transformación: al tocar un elemento se dispara su cadena (también en los tests: es el efecto)
  cadenas?: Record<number, number[]>
  // Puente: cables visibles
  puente?: boolean
  esperada?: string
  // Con símbolos: la relación preguntada se dijo con la causa primero o con el efecto primero
  congruente?: boolean
  clave: string
}

const al = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)]
export function barajarCaus<T>(lista: T[]): T[] {
  const c = [...lista]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}
const efectosDe = (uso: Uso) => Object.keys(EFECTOS).filter((e) => EFECTOS[e].uso === uso)
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// ----- Clave -----

// Lo que hago yo: k botones de colores, cada uno con su efecto; el alumno los toca uno a uno y
// después se pregunta. Colores y efectos se reparten al azar en cada ensayo
function yo(i: number, uso: Uso, T: T_): EnsayoCaus {
  const k = i % 2 === 0 ? 2 : 3
  const colores = barajarCaus(Object.keys(COLORES)).slice(0, k)
  const efectos = barajarCaus(efectosDe(uso)).slice(0, k)
  // items: botones 0..k-1; efectos k..2k-1 en otro orden
  const ordenEf = barajarCaus(Array.from({ length: k }, (_, j) => j))
  const items: ItemCaus[] = [...colores.map((c) => ({ k: 'boton', color: c }) as ItemCaus), ...ordenEf.map((j) => ({ k: 'efecto', efecto: efectos[j] }) as ItemCaus)]
  const ef = (j: number) => k + ordenEf.indexOf(j)
  const trozos: TrozoCaus[] = barajarCaus(Array.from({ length: k }, (_, j) => j)).map((j, n) => ({ texto: n === 0 ? T.tocaEste : T.ahoraEste, luz: [j], toca: j, dispara: [ef(j)] }))
  const b = Math.floor(Math.random() * k)
  const e = efectos[b]
  const botones = Array.from({ length: k }, (_, j) => j)
  if (i % 6 === 5)
    return { forma: 'hablante', items, trozos, pregunta: T.porQue(T.efectos[e].perf), luzPregunta: [ef(b)], tocables: [], correcta: -1, opciones: [], esperada: T.porqueToque(T.colores[colores[b]]), clave: `yo:${k}:hablante` }
  if (i % 3 === 1)
    return { forma: 'oyente', items, trozos, pregunta: T.quePasaSi, luzPregunta: [b], tocables: botones.map(ef), correcta: ef(b), opciones: [], clave: `yo:${k}:efecto` }
  return { forma: 'oyente', items, trozos, pregunta: T.queHaHecho(T.efectos[e].subj), luzPregunta: [ef(b)], tocables: botones, correcta: b, opciones: [], clave: `yo:${k}:causa` }
}

// Viñetas: con la causa a la vista, «¿Qué pasará?»; con el efecto, «¿Por qué ha pasado esto?»
function vineta(i: number, uso: Uso, T: T_): EnsayoCaus {
  const pool = VINETAS.filter((v) => v[1] === uso).map((v) => v[0])
  const k = Math.min(pool.length, i % 2 === 0 ? 2 : 3)
  const elegidos = barajarCaus(pool).slice(0, k)
  const objetivo = elegidos[0]
  const delante = Math.floor(i / 2) % 2 === 0
  const opciones = barajarCaus(elegidos)
  const items: ItemCaus[] = [{ k: 'img', img: `causales/${objetivo}-${delante ? 'causa' : 'efecto'}` }, ...opciones.map((o) => ({ k: 'img', img: `causales/${o}-${delante ? 'efecto' : 'causa'}` }) as ItemCaus)]
  const tocables = opciones.map((_, j) => j + 1)
  return { forma: 'oyente', items, muestra: 0, trozos: [], pregunta: delante ? T.quePasara : T.porQueHaPasado, luzPregunta: [], tocables, correcta: 1 + opciones.indexOf(objetivo), opciones: [], clave: `vinetas:${k}:${delante ? 'efecto' : 'causa'}` }
}

// Cadenas: dos botones, cada uno con dos efectos encadenados (toco → se enciende la luz → sube el globo)
function cadena(i: number, uso: Uso, T: T_): EnsayoCaus {
  const colores = barajarCaus(Object.keys(COLORES)).slice(0, 2)
  const efectos = barajarCaus(efectosDe(uso)).slice(0, 4)
  const ordenEf = barajarCaus([0, 1, 2, 3])
  const items: ItemCaus[] = [...colores.map((c) => ({ k: 'boton', color: c }) as ItemCaus), ...ordenEf.map((j) => ({ k: 'efecto', efecto: efectos[j] }) as ItemCaus)]
  const ef = (j: number) => 2 + ordenEf.indexOf(j)
  // Botón b: efectos 2b (primero) y 2b+1 (al final)
  const trozos: TrozoCaus[] = barajarCaus([0, 1]).map((b, n) => ({ texto: n === 0 ? T.tocaEste : T.ahoraEste, luz: [b], toca: b, dispara: [ef(2 * b), ef(2 * b + 1)] }))
  const b = Math.floor(Math.random() * 2)
  const final = efectos[2 * b + 1]
  if (i % 6 === 5)
    return { forma: 'hablante', items, trozos, pregunta: T.porQue(T.efectos[final].perf), luzPregunta: [ef(2 * b + 1)], tocables: [], correcta: -1, opciones: [], esperada: T.porqueToque(T.colores[colores[b]]), clave: 'cadenas:hablante' }
  if (i % 2 === 0)
    return { forma: 'oyente', items, trozos, pregunta: T.alFinal, luzPregunta: [b], tocables: [2, 3, 4, 5], correcta: ef(2 * b + 1), opciones: [], clave: 'cadenas:final' }
  return { forma: 'oyente', items, trozos, pregunta: T.queTocar(T.efectos[final].subj), luzPregunta: [ef(2 * b + 1)], tocables: [0, 1], correcta: b, opciones: [], clave: 'cadenas:primero' }
}

// ----- Con símbolos -----

// Una relación dicha por trozos: con la causa primero («Este… hace que salga la estrella») o con
// el efecto primero («Sale la estrella si tocas… este»). El efecto puede ser otro símbolo
function decir(causa: number, efecto: number, nombreEfecto: { pres: string; subj: string } | null, causaPrimero: boolean, primera: boolean, T: T_, puente: boolean): TrozoCaus[] {
  const cable: [number, number] | undefined = puente ? [causa, efecto] : undefined
  if (causaPrimero) return [{ texto: primera ? T.este : T.yEste, luz: [causa] }, { texto: nombreEfecto ? T.haceQue(nombreEfecto.subj) : T.haceQueEste, luz: [efecto], cable }]
  return [{ texto: nombreEfecto ? T.siTocas(cap(nombreEfecto.pres)) : T.esteSiTocas, luz: [efecto] }, { texto: T.esteFin, luz: [causa], cable }]
}

// Vínculo: dos símbolos, cada uno con su efecto
function vinculo(n: number, sims: string[], uso: Uso, puente: boolean, T: T_): EnsayoCaus[] {
  const congruencias = barajarCaus(Array.from({ length: n }, (_, i) => i % 2 === 0))
  return congruencias.map((congruente, i) => {
    const [s0, s1] = barajarCaus(sims).slice(0, 2)
    const efectos = barajarCaus(efectosDe(uso)).slice(0, 2)
    const ordenEf = al([[0, 1], [1, 0]])
    const items: ItemCaus[] = [{ k: 'sim', sim: s0 }, { k: 'sim', sim: s1 }, ...ordenEf.map((j) => ({ k: 'efecto', efecto: efectos[j] }) as ItemCaus)]
    const ef = (j: number) => 2 + ordenEf.indexOf(j)
    const r = Math.floor(Math.random() * 2)
    const formas = [0, 1].map((j) => (j === r ? congruente : Math.random() < 0.5))
    const trozos = barajarCaus([0, 1]).flatMap((j, m) => decir(j, ef(j), T.efectos[efectos[j]], formas[j], m === 0, T, puente))
    const base = { items, trozos, puente, congruente, cadenas: { 0: [0, ef(0)], 1: [1, ef(1)] } as Record<number, number[]> }
    const e = T.efectos[efectos[r]]
    const etiqueta = `vinculo:${congruente ? 'congruente' : 'incongruente'}`
    const tipo = (['causa', 'efecto', 'quieres'] as const)[i % 3]
    if (tipo === 'efecto') return { ...base, forma: 'oyente', pregunta: T.quePasaSi, luzPregunta: [r], tocables: [2, 3], correcta: ef(r), opciones: [], cadenas: undefined, clave: `${etiqueta}:efecto` }
    if (tipo === 'causa') return { ...base, forma: 'oyente', pregunta: T.queHaceQue(e.subj), luzPregunta: [ef(r)], tocables: [0, 1], correcta: r, opciones: [], cadenas: undefined, clave: `${etiqueta}:causa` }
    return { ...base, forma: 'oyente', pregunta: T.quieres(e.subj), luzPregunta: [], tocables: [0, 1], correcta: r, opciones: [], clave: `${etiqueta}:quieres` }
  })
}

// Redes: A enciende B, B produce X; C produce Y (distractor). Se pregunta por la primera causa y
// el efecto final; en la transformación, B no se puede tocar (hay que derivar A → X)
function redes(n: number, sims: string[], uso: Uso, puente: boolean, T: T_): EnsayoCaus[] {
  const congruencias = barajarCaus(Array.from({ length: n }, (_, i) => i % 2 === 0))
  return congruencias.map((congruente, i) => {
    const elegidos = barajarCaus(sims).slice(0, 3)
    const orden = barajarCaus([0, 1, 2])
    const efectos = barajarCaus(efectosDe(uso)).slice(0, 2)
    const ordenEf = al([[0, 1], [1, 0]])
    const items: ItemCaus[] = [...orden.map((m) => ({ k: 'sim', sim: elegidos[m] }) as ItemCaus), ...ordenEf.map((j) => ({ k: 'efecto', efecto: efectos[j] }) as ItemCaus)]
    const p = (m: number) => orden.indexOf(m)
    const ef = (j: number) => 3 + ordenEf.indexOf(j)
    const [A, B, C, X, Y] = [p(0), p(1), p(2), ef(0), ef(1)]
    // Formas de las dos relaciones de la cadena: congruente = las dos con la causa primero
    let formas = [true, true]
    if (!congruente) {
      formas = formas.map(() => Math.random() < 0.5)
      if (formas.every(Boolean)) formas[Math.floor(Math.random() * 2)] = false
    }
    const relaciones: [number, number, { pres: string; subj: string } | null, boolean][] = [
      [A, B, null, formas[0]],
      [B, X, T.efectos[efectos[0]], formas[1]],
      [C, Y, T.efectos[efectos[1]], Math.random() < 0.5],
    ]
    // La cadena en su orden; el distractor, antes o después
    const dichas = Math.random() < 0.5 ? relaciones : [relaciones[2], relaciones[0], relaciones[1]]
    const trozos = dichas.flatMap(([c, e, nombre, forma], m) => decir(c, e, nombre, forma, m === 0, T, puente))
    const cadenas: Record<number, number[]> = { [A]: [A, B, X], [B]: [B, X], [C]: [C, Y] }
    const base = { items, trozos, puente, congruente }
    const x = T.efectos[efectos[0]]
    const etiqueta = `redes:${congruente ? 'congruente' : 'incongruente'}`
    const tipo = (['primero', 'final', 'quieres'] as const)[i % 3]
    if (tipo === 'final') return { ...base, forma: 'oyente', pregunta: T.alFinal, luzPregunta: [A], tocables: [X, Y], correcta: X, opciones: [], clave: `${etiqueta}:final` }
    if (tipo === 'primero') return { ...base, forma: 'oyente', pregunta: T.quePrimero(x.subj), luzPregunta: [X], tocables: [A, B, C], correcta: A, opciones: [], clave: `${etiqueta}:primero` }
    return { ...base, forma: 'oyente', pregunta: T.quieresSinEste(x.subj), luzPregunta: [B], tocables: [A, C], correcta: A, opciones: [], cadenas, clave: `${etiqueta}:quieres` }
  })
}

// Opcional: dos causas y negación. «Ha salido la estrella. ¿Qué has tocado?» con una causa o con
// dos («No se sabe»); «Si no tocas este… ¿sale la estrella?» → No, o «No se sabe» si hay otra causa
function dosCausas(n: number, sims: string[], uso: Uso, puente: boolean, T: T_): EnsayoCaus[] {
  return barajarCaus(Array.from({ length: n }, (_, i) => i % 4)).map((t) => {
    const dos = t === 0 || t === 3
    const elegidos = barajarCaus(sims).slice(0, 3)
    const efectos = barajarCaus(efectosDe(uso)).slice(0, 2)
    const items: ItemCaus[] = [...elegidos.map((s) => ({ k: 'sim', sim: s }) as ItemCaus), { k: 'efecto', efecto: efectos[0] }, { k: 'efecto', efecto: efectos[1] }]
    // A=0 → X=3; B=1 → X (dos causas) o Y; C=2 → Y
    const X = T.efectos[efectos[0]]
    const Y = T.efectos[efectos[1]]
    const trozos = [
      ...decir(0, 3, X, true, true, T, puente),
      ...(dos ? [{ texto: T.yEste, luz: [1] }, { texto: T.tambienHaceQue(X.subj), luz: [3], cable: puente ? ([1, 3] as [number, number]) : undefined }] : decir(1, 4, Y, true, false, T, puente)),
      ...(dos ? decir(2, 4, Y, true, false, T, puente) : []),
    ]
    const opciones = [T.si, T.no, T.noSeSabe]
    const base = { items, trozos, puente }
    if (t === 0 || t === 1) {
      // «¿Qué has tocado?»: con dos causas, «No se sabe»
      return { ...base, forma: 'oyente', pregunta: T.haPasado(cap(X.perf)), luzPregunta: [3], tocables: [0, 1, 2], correcta: dos ? -1 : 0, opciones: [T.noSeSabe], correctaOpcion: dos ? 0 : undefined, clave: `dos:${dos ? 'dos' : 'una'}:quien` }
    }
    // «Si no tocas este… ¿sale la estrella?»
    return { ...base, forma: 'oyente', trozos: [...trozos, { texto: T.siNoTocas, luz: [0] }], pregunta: T.pasa(cap(X.pres)), luzPregunta: [3], tocables: [], correcta: -1, opciones, correctaOpcion: dos ? 2 : 1, clave: `dos:${dos ? 'dos' : 'una'}:sinocausa` }
  })
}

// Ensayos del bloque según la etapa y el tipo de set
export function ensayosCausales(etapa: EtapaCausal, tipo: TipoSetCausal, sims: string[], T: T_): EnsayoCaus[] {
  const n = tipo === 'probar' ? 8 : 12
  const uso: Uso = tipo === 'probar' ? 'probar' : 'ensenar'
  const puente = tipo === 'puente'
  switch (etapa) {
    case 'yo':
      return Array.from({ length: n }, (_, i) => yo(i, uso, T))
    case 'vinetas':
      return Array.from({ length: n }, (_, i) => vineta(i, uso, T))
    case 'cadenas':
      return Array.from({ length: n }, (_, i) => cadena(i, uso, T))
    case 'mezcladas':
      return barajarCaus(Array.from({ length: n }, (_, i) => (i % 3 === 0 ? yo(i, uso, T) : i % 3 === 1 ? vineta(i, uso, T) : cadena(i, uso, T))))
    case 'vinculo':
      return vinculo(n, sims, uso, puente, T)
    case 'redes':
      return redes(n, sims, uso, puente, T)
    case 'dos':
      return dosCausas(n, sims, uso, puente, T)
  }
}
