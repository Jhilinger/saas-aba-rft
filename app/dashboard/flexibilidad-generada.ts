// «Flexibilidad y Fluidez Cognitiva» (3.11), decidido con el usuario el 2026-12-16. La lógica de
// SMART (Cassidy, Roche y Hayes, 2011), con contenido propio generado: palabras inventadas,
// premisas con distintos marcos mezclados y preguntas de sí o no (o «no se sabe»). Todos los
// ensayos son nuevos, así que no se pueden memorizar.
// Siete fases, en orden: 1) igual y contrario (una premisa); 2) más y menos; 3) todos los marcos
// mezclados; 4) dos premisas (combinatorio); 5) tres premisas; 6) las mismas premisas y la
// pregunta cambia de marco (control contextual); 7) transformación de funciones mezclada.
// Cada fase se supera dos veces: primero con aciertos («precisión») y después con aciertos en
// menos de 3 s («fluidez»). Grupos: «Flexibilidad NN · <fase> · precisión|fluidez».

import { leerSecuencia } from './secuencia-rft'
import type { Json } from '@/database.types'

export const FASES_FLEX = ['igual y contrario', 'más y menos', 'mezclados', 'dos premisas', 'tres premisas', 'cambio de clave', 'funciones'] as const
export type FaseFlex = (typeof FASES_FLEX)[number]
export type EtapaFlex = 'precisión' | 'fluidez'
export const UMBRAL_FLUIDEZ_MS = 3000

export const nombreFlex = (n: number, fase: FaseFlex, etapa: EtapaFlex) => `Flexibilidad ${String(n).padStart(2, '0')} · ${fase} · ${etapa}`
const RE = new RegExp(`^Flexibilidad (\\d+) · (${FASES_FLEX.join('|')}) · (precisión|fluidez)$`)
export function leerFlex(grupo: string): { n: number; fase: FaseFlex; etapa: EtapaFlex } | null {
  const m = RE.exec(grupo)
  return m ? { n: Number(m[1]), fase: m[2] as FaseFlex, etapa: m[3] as EtapaFlex } : null
}
export const esGrupoFlex = (grupo: string) => leerFlex(grupo) !== null
export function usaFlexGenerada(secuencia: Json | null | undefined) {
  return leerSecuencia(secuencia).some((p) => p.grupo?.startsWith('Flexibilidad *'))
}

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean }

// Orden: cada fase en precisión y después en fluidez
const PASOS: { fase: FaseFlex; etapa: EtapaFlex }[] = FASES_FLEX.flatMap((fase) => [
  { fase, etapa: 'precisión' as const },
  { fase, etapa: 'fluidez' as const },
])
export function estadoFlex(grupos: string[], dominio: Dominio[]) {
  const sets = [...new Set(grupos)]
    .flatMap((g) => {
      const s = leerFlex(g)
      return s ? [{ grupo: g, ...s }] : []
    })
    .sort((a, b) => a.n - b.n)
  const hecho = (p: { fase: FaseFlex; etapa: EtapaFlex }) =>
    sets.some((s) => s.fase === p.fase && s.etapa === p.etapa && dominio.some((d) => d.grupo === s.grupo && d.fase === 'entrenamiento' && d.posicion_origen === 'A' && d.posicion_destino === 'B' && d.dominado))
  const hechos = PASOS.filter(hecho)
  const pasoActual = PASOS.find((p) => !hecho(p)) ?? null
  const actual = pasoActual ? sets.find((s) => s.fase === pasoActual.fase && s.etapa === pasoActual.etapa)?.grupo ?? null : null
  return {
    hechos,
    pasoActual,
    actual,
    terminado: !pasoActual,
    crear: pasoActual && !actual ? pasoActual : null,
    siguienteN: (sets.at(-1)?.n ?? 0) + 1,
    faseHecha: (f: FaseFlex) => hechos.some((h) => h.fase === f && h.etapa === 'fluidez'),
  }
}

// ----- Ensayos -----
export const SI = 'Sí'
export const NO = 'No'
export const NO_SE_SABE = 'No se sabe'
export type EnsayoFlex = { premisas: string[]; pregunta: string; respuesta: string; opciones: string[]; marco: string; porque: string }

const PALABRAS = ['daxi', 'mepo', 'tolo', 'rifa', 'zape', 'lumi', 'garo', 'pirlo', 'nubo', 'tesi', 'colpa', 'fena', 'kibo', 'saro', 'molu', 'bifo', 'luso', 'pemi']
function barajar<T>(lista: readonly T[]): T[] {
  const c = [...lista]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}
const azar = <T,>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)]
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// Relaciones: tipo de marco y sentido. ig = igual, co = contrario, di = diferente;
// ma/me = más/menos; an/de = antes/después
type Rel = 'ig' | 'co' | 'di' | 'ma' | 'me' | 'an' | 'de'
const FRASE: Record<Rel, (x: string, y: string) => string> = {
  ig: (x, y) => `el ${x} es lo mismo que el ${y}`,
  co: (x, y) => `el ${x} es lo contrario del ${y}`,
  di: (x, y) => `el ${x} es diferente del ${y}`,
  ma: (x, y) => `el ${x} es más grande que el ${y}`,
  me: (x, y) => `el ${x} es más pequeño que el ${y}`,
  an: (x, y) => `el ${x} va antes que el ${y}`,
  de: (x, y) => `el ${x} va después que el ${y}`,
}
const PREGUNTA: Record<Rel, (x: string, y: string) => string> = {
  ig: (x, y) => `¿Es el ${x} lo mismo que el ${y}?`,
  co: (x, y) => `¿Es el ${x} lo contrario del ${y}?`,
  di: (x, y) => `¿Es el ${x} diferente del ${y}?`,
  ma: (x, y) => `¿Es el ${x} más grande que el ${y}?`,
  me: (x, y) => `¿Es el ${x} más pequeño que el ${y}?`,
  an: (x, y) => `¿Va el ${x} antes que el ${y}?`,
  de: (x, y) => `¿Va el ${x} después que el ${y}?`,
}
const INVERSA: Record<Rel, Rel> = { ig: 'ig', co: 'co', di: 'di', ma: 'me', me: 'ma', an: 'de', de: 'an' }

// Relación de x con y que se deriva («?» = no se sabe). Combinar dos: x r1 y, y r2 z → x ? z
function combinar(r1: Rel | '?', r2: Rel | '?'): Rel | '?' {
  if (r1 === '?' || r2 === '?') return '?'
  const coord = (r: Rel) => r === 'ig' || r === 'co'
  if (coord(r1) && coord(r2)) return r1 === r2 ? 'ig' : 'co'
  if (r1 === 'ig') return r2
  if (r2 === 'ig') return r1
  if ((r1 === 'ma' || r1 === 'me') && r1 === r2) return r1
  if ((r1 === 'an' || r1 === 'de') && r1 === r2) return r1
  return '?'
}
// ¿Se cumple la relación preguntada q, sabiendo que la derivada es r?
function responder(r: Rel | '?', q: Rel): string {
  if (r === '?') return NO_SE_SABE
  if (r === q) return SI
  if (q === 'di') return r === 'ig' ? NO : r === 'co' || r === 'ma' || r === 'me' || r === 'an' || r === 'de' ? SI : NO_SE_SABE
  if (r === 'di') return q === 'ig' ? NO : NO_SE_SABE
  // Del mismo tipo de marco, la otra es falsa; de otro tipo, no se sabe (salvo «igual»)
  const familia = (x: Rel) => (x === 'ig' || x === 'co' ? 'c' : x === 'ma' || x === 'me' ? 'm' : 't')
  if (q === 'ig') return NO
  if (familia(q) === familia(r)) return NO
  return NO_SE_SABE
}

const RELS_FASE: Record<FaseFlex, Rel[]> = {
  'igual y contrario': ['ig', 'co'],
  'más y menos': ['ma', 'me'],
  mezclados: ['ig', 'co', 'di', 'ma', 'me', 'an', 'de'],
  'dos premisas': ['ig', 'co', 'ma', 'me', 'an', 'de'],
  'tres premisas': ['ig', 'co', 'ma', 'me', 'an', 'de'],
  'cambio de clave': ['ig', 'co', 'di', 'ma', 'me'],
  funciones: ['ig', 'co'],
}
// Preguntas posibles según el marco de la premisa (las del mismo tipo y, a veces, «diferente»)
const PREGUNTAS_DE: Record<Rel, Rel[]> = { ig: ['ig', 'co', 'di'], co: ['co', 'ig', 'di'], di: ['di', 'ig'], ma: ['ma', 'me'], me: ['me', 'ma'], an: ['an', 'de'], de: ['de', 'an'] }

// Cadena de n premisas entre palabras nuevas; devuelve las frases y la relación del primero
// con el último
function cadena(n: number, rels: Rel[]) {
  const w = barajar(PALABRAS).slice(0, n + 1)
  // Todas del mismo tipo de marco para que haya derivación (si no, casi todo sería «no se sabe»)
  const familias = [rels.filter((r) => r === 'ig' || r === 'co'), rels.filter((r) => r === 'ma' || r === 'me'), rels.filter((r) => r === 'an' || r === 'de')].filter((f) => f.length)
  const f: Rel[] = azar(familias)
  // Comparación y tiempo: casi siempre en el mismo sentido (si no, casi todo es «no se sabe»)
  const ordinal = f.includes('ma') || f.includes('an')
  const sentido = azar(f)
  const rs = Array.from({ length: n }, () => (ordinal ? (Math.random() < 0.8 ? sentido : azar(f)) : azar(f)))
  const frases = rs.map((r, i) => cap(FRASE[r](w[i], w[i + 1])) + '.')
  let total: Rel | '?' = rs[0]
  for (let i = 1; i < n; i++) total = combinar(total, rs[i])
  return { w, rs, frases, total }
}

function ensayo(premisas: string[], q: Rel, x: string, y: string, r: Rel | '?', marco: string): EnsayoFlex {
  const respuesta = responder(r, q)
  return { premisas, pregunta: PREGUNTA[q](x, y), respuesta, opciones: [SI, NO, NO_SE_SABE], marco, porque: premisas.join(' ') }
}

function unaPremisa(rels: Rel[], marco: string): EnsayoFlex {
  const [x, y] = barajar(PALABRAS).slice(0, 2)
  const r = azar(rels)
  const premisa = [cap(FRASE[r](x, y)) + '.']
  // Pregunta en un sentido u otro (mutuo)
  const invertir = Math.random() < 0.5
  const q = azar(PREGUNTAS_DE[r])
  return invertir ? ensayo(premisa, q, y, x, INVERSA[r], marco) : ensayo(premisa, q, x, y, r, marco)
}

function varias(n: number, rels: Rel[], marco: string): EnsayoFlex {
  const c = cadena(n, rels)
  const primero = c.w[0]
  const ultimo = c.w[n]
  const base = c.total === '?' ? (c.rs[0] as Rel) : c.total
  const q = azar(PREGUNTAS_DE[base])
  return Math.random() < 0.5 ? ensayo(c.frases, q, primero, ultimo, c.total, marco) : ensayo(c.frases, q, ultimo, primero, c.total === '?' ? '?' : INVERSA[c.total], marco)
}

// Funciones: «El daxi quema. El mepo es lo contrario del daxi. ¿Tocarías el mepo?»
const FUNCIONES = [
  { tiene: 'quema', accion: '¿Tocarías el', con: NO },
  { tiene: 'está muy rico', accion: '¿Te comerías el', con: SI },
  { tiene: 'muerde', accion: '¿Acariciarías al', con: NO },
  { tiene: 'es muy divertido', accion: '¿Jugarías con el', con: SI },
]
function funciones(): EnsayoFlex {
  const [x, y] = barajar(PALABRAS).slice(0, 2)
  const f = azar(FUNCIONES)
  const r: Rel = Math.random() < 0.5 ? 'ig' : 'co'
  const premisas = [`El ${x} ${f.tiene}.`, cap(FRASE[r](y, x)) + '.']
  const respuesta = r === 'ig' ? f.con : f.con === SI ? NO : SI
  const pregunta = `${f.accion} ${y}?`.replace('al el', 'al')
  return { premisas, pregunta, respuesta, opciones: [SI, NO, NO_SE_SABE], marco: r === 'ig' ? 'funciones: igual' : 'funciones: contrario', porque: premisas.join(' ') }
}

export const TAMANO_BLOQUE_FLEX = 16
export function ensayosFlex(fase: FaseFlex): EnsayoFlex[] {
  const rels = RELS_FASE[fase]
  const lista: EnsayoFlex[] = []
  if (fase === 'cambio de clave') {
    // Las mismas premisas con preguntas de marcos distintos, seguidas
    while (lista.length < TAMANO_BLOQUE_FLEX) {
      const dos = Math.random() < 0.5
      const c = cadena(dos ? 2 : 1, rels)
      const [x, y] = [c.w[0], c.w[dos ? 2 : 1]]
      const base = c.total === '?' ? 'di' : c.total
      for (const q of barajar(PREGUNTAS_DE[base]).slice(0, 3)) lista.push(ensayo(c.frases, q, x, y, c.total, 'cambio de clave'))
    }
    return lista.slice(0, TAMANO_BLOQUE_FLEX)
  }
  const generar = (k: number) =>
    fase === 'funciones' ? (k % 3 === 2 ? unaPremisa(['ig', 'co', 'ma', 'me'], 'mezcla') : funciones()) : fase === 'dos premisas' ? varias(2, rels, fase) : fase === 'tres premisas' ? varias(3, rels, fase) : unaPremisa(rels, fase)
  // Respuestas equilibradas: tantos «sí» como «no» y, con varias premisas, algún «no se sabe»
  // (como mucho una cuarta parte); así responder siempre lo mismo no supera el criterio
  const cupo: Record<string, number> = {
    [SI]: Math.ceil(TAMANO_BLOQUE_FLEX * (fase === 'dos premisas' || fase === 'tres premisas' ? 0.375 : 0.5)),
    [NO]: Math.ceil(TAMANO_BLOQUE_FLEX * (fase === 'dos premisas' || fase === 'tres premisas' ? 0.375 : 0.5)),
    [NO_SE_SABE]: Math.ceil(TAMANO_BLOQUE_FLEX * 0.25),
  }
  for (let k = 0; lista.length < TAMANO_BLOQUE_FLEX && k < 400; k++) {
    const e = generar(k)
    if ((cupo[e.respuesta] ?? 0) <= 0) continue
    cupo[e.respuesta]--
    lista.push(e)
  }
  return barajar(lista)
}
