import type { Plantilla, Punto } from './trazos'

// Letras y números para escribir en la tableta, en tres tipos: mayúscula de
// palo, minúscula escolar (script) y ligada (modelo de los cuadernos Rubio).
// Cada letra es una lista de trazos en el orden y la dirección en que se
// escriben. Coordenadas: y = 0 línea de arriba (ascendentes y mayúsculas),
// y = 0,5 línea media (minúsculas), y = 1 línea base, y = 1,5 descendentes.
// Revisar con el usuario antes de dar por buenas las formas (página de revisión).

export type TipoLetra = 'palo' | 'script' | 'ligada'
type Glifo = { ancho: number; trazos: Punto[][]; secundarios?: Punto[][] }

// ── Ayudas de dibujo ─────────────────────────────────────────────
const G = Math.PI / 180
// Arco de elipse; ángulos en grados en sentido matemático (creciente = antihorario en pantalla)
function arco(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 40): Punto[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (a0 + ((a1 - a0) * i) / n) * G
    return [cx + rx * Math.cos(a), cy - ry * Math.sin(a)] as Punto
  })
}
function bezier(p0: Punto, p1: Punto, p2: Punto, p3: Punto, n = 24): Punto[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n
    const u = 1 - t
    return [
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ] as Punto
  })
}
// Une tramos en un solo trazo (sin repetir el punto de unión)
function trazo(...tramos: Punto[][]): Punto[] {
  const salida: Punto[] = []
  for (const t of tramos)
    for (const p of t) {
      const u = salida[salida.length - 1]
      if (!u || Math.hypot(u[0] - p[0], u[1] - p[1]) > 1e-6) salida.push(p)
    }
  return salida
}
// Curva suave que pasa por los puntos (Catmull-Rom)
export function suave(puntos: Punto[], porTramo = 10): Punto[] {
  if (puntos.length < 3) return puntos
  const salida: Punto[] = []
  for (let i = 0; i < puntos.length - 1; i++) {
    const p0 = puntos[Math.max(0, i - 1)]
    const p1 = puntos[i]
    const p2 = puntos[i + 1]
    const p3 = puntos[Math.min(puntos.length - 1, i + 2)]
    for (let k = 0; k < porTramo; k++) {
      const t = k / porTramo
      const t2 = t * t
      const t3 = t2 * t
      salida.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ])
    }
  }
  salida.push(puntos[puntos.length - 1])
  return salida
}
const L = (...p: Punto[]): Punto[] => p
const tilde = (x: number, y: number, a = 0.3): Punto[] => bezier([x, y], [x + a * 0.3, y - 0.1], [x + a * 0.6, y + 0.08], [x + a, y - 0.04])
const acento = (x: number, y: number): Punto[] => L([x + 0.07, y], [x - 0.03, y + 0.12])
const punto = (x: number, y: number): Punto[] => L([x, y], [x, y + 0.03])

// ── Números (iguales en los tres tipos) ──────────────────────────
const NUMEROS: Record<string, Glifo> = {
  '0': { ancho: 0.6, trazos: [arco(0.3, 0.5, 0.3, 0.5, 90, 450)] },
  '1': { ancho: 0.4, trazos: [L([0, 0.25], [0.35, 0], [0.35, 1])] },
  '2': { ancho: 0.65, trazos: [trazo(arco(0.32, 0.3, 0.3, 0.3, 160, -35), L([0, 1], [0.65, 1]))] },
  '3': { ancho: 0.6, trazos: [trazo(arco(0.28, 0.26, 0.28, 0.26, 150, -90), arco(0.28, 0.76, 0.32, 0.24, 90, -150))] },
  '4': { ancho: 0.75, trazos: [L([0.55, 0], [0, 0.68], [0.75, 0.68]), L([0.58, 0.35], [0.58, 1])] },
  '5': { ancho: 0.65, trazos: [trazo(L([0.08, 0], [0.06, 0.45]), arco(0.32, 0.7, 0.3, 0.3, 140, -150)), L([0.08, 0], [0.62, 0])] },
  '6': { ancho: 0.65, trazos: [trazo(bezier([0.55, 0], [0.2, 0.1], [0, 0.4], [0.02, 0.7]), arco(0.32, 0.7, 0.3, 0.3, 180, 540))] },
  '7': { ancho: 0.65, trazos: [L([0, 0], [0.65, 0], [0.2, 1])] },
  '8': { ancho: 0.6, trazos: [trazo(arco(0.3, 0.25, 0.25, 0.25, 30, 270), arco(0.3, 0.75, 0.3, 0.25, 90, -270), arco(0.3, 0.25, 0.25, 0.25, -90, 30))] },
  '9': { ancho: 0.62, trazos: [trazo(arco(0.3, 0.3, 0.3, 0.3, 10, 370), L([0.6, 0.3], [0.6, 1]))] },
}

// ── Signos de puntuación (iguales en los tres tipos) ─────────────
const dieresis = (x: number, y: number): Punto[][] => [punto(x - 0.1, y), punto(x + 0.1, y)]
const PREGUNTA: Punto[] = trazo(arco(0.25, 0.22, 0.22, 0.2, 150, -60), L([0.27, 0.55], [0.25, 0.72]))
const PUNTUACION: Record<string, Glifo> = {
  '.': { ancho: 0.1, trazos: [punto(0.05, 0.95)] },
  ',': { ancho: 0.1, trazos: [L([0.07, 0.93], [0.02, 1.12])] },
  ';': { ancho: 0.1, trazos: [punto(0.06, 0.6), L([0.07, 0.93], [0.02, 1.12])] },
  ':': { ancho: 0.1, trazos: [punto(0.05, 0.6), punto(0.05, 0.95)] },
  '?': { ancho: 0.5, trazos: [PREGUNTA, punto(0.25, 0.95)] },
  // ¿ es la ? girada: primero el punto de arriba y después la curva, de arriba abajo
  '¿': { ancho: 0.5, trazos: [punto(0.25, 0.02), [...PREGUNTA].reverse().map(([x, y]) => [0.5 - x, 1 - y] as Punto)] },
  '!': { ancho: 0.1, trazos: [L([0.05, 0], [0.05, 0.72]), punto(0.05, 0.95)] },
  '¡': { ancho: 0.1, trazos: [punto(0.05, 0.02), L([0.05, 0.28], [0.05, 1])] },
  '-': { ancho: 0.3, trazos: [L([0, 0.6], [0.3, 0.6])] },
  '(': { ancho: 0.25, trazos: [arco(0.35, 0.5, 0.3, 0.55, 120, 240)] },
  ')': { ancho: 0.25, trazos: [arco(-0.1, 0.5, 0.3, 0.55, 60, -60)] },
  "'": { ancho: 0.05, trazos: [L([0.02, 0.02], [0.02, 0.2])] },
}

// ── Mayúscula de palo (altura 0–1) ───────────────────────────────
const P_O = arco(0.475, 0.5, 0.475, 0.5, 90, 450)
const PALO: Record<string, Glifo> = {
  A: { ancho: 1, trazos: [L([0.5, 0], [0, 1]), L([0.5, 0], [1, 1]), L([0.2, 0.62], [0.8, 0.62])] },
  B: { ancho: 0.75, trazos: [L([0, 0], [0, 1]), trazo(L([0, 0], [0.4, 0]), arco(0.4, 0.25, 0.3, 0.25, 90, -90), L([0, 0.5])), trazo(L([0, 0.5], [0.45, 0.5]), arco(0.45, 0.75, 0.3, 0.25, 90, -90), L([0, 1]))] },
  C: { ancho: 0.9, trazos: [arco(0.5, 0.5, 0.45, 0.5, 50, 310)] },
  D: { ancho: 0.85, trazos: [L([0, 0], [0, 1]), trazo(L([0, 0], [0.35, 0]), arco(0.35, 0.5, 0.5, 0.5, 90, -90), L([0, 1]))] },
  E: { ancho: 0.7, trazos: [L([0, 0], [0, 1]), L([0, 0], [0.7, 0]), L([0, 0.5], [0.55, 0.5]), L([0, 1], [0.7, 1])] },
  F: { ancho: 0.7, trazos: [L([0, 0], [0, 1]), L([0, 0], [0.7, 0]), L([0, 0.5], [0.55, 0.5])] },
  G: { ancho: 0.95, trazos: [trazo(arco(0.5, 0.5, 0.45, 0.5, 45, 340), L([0.92, 0.55], [0.6, 0.55]))] },
  H: { ancho: 0.8, trazos: [L([0, 0], [0, 1]), L([0.8, 0], [0.8, 1]), L([0, 0.5], [0.8, 0.5])] },
  I: { ancho: 0.01, trazos: [L([0, 0], [0, 1])] },
  J: { ancho: 0.65, trazos: [trazo(L([0.65, 0], [0.65, 0.72]), arco(0.36, 0.72, 0.29, 0.28, 0, -180))] },
  K: { ancho: 0.78, trazos: [L([0, 0], [0, 1]), L([0.75, 0], [0.03, 0.55], [0.78, 1])] },
  L: { ancho: 0.65, trazos: [L([0, 0], [0, 1], [0.65, 1])] },
  M: { ancho: 1, trazos: [L([0, 0], [0, 1]), L([0, 0], [0.5, 0.65], [1, 0], [1, 1])] },
  N: { ancho: 0.8, trazos: [L([0, 0], [0, 1]), L([0, 0], [0.8, 1], [0.8, 0])] },
  Ñ: { ancho: 0.8, trazos: [L([0, 0], [0, 1]), L([0, 0], [0.8, 1], [0.8, 0])], secundarios: [tilde(0.25, -0.15)] },
  O: { ancho: 0.95, trazos: [P_O] },
  P: { ancho: 0.7, trazos: [L([0, 0], [0, 1]), trazo(L([0, 0], [0.4, 0]), arco(0.4, 0.27, 0.3, 0.27, 90, -90), L([0, 0.54]))] },
  Q: { ancho: 1, trazos: [P_O, L([0.6, 0.72], [1, 1.05])] },
  R: { ancho: 0.75, trazos: [L([0, 0], [0, 1]), trazo(L([0, 0], [0.4, 0]), arco(0.4, 0.27, 0.3, 0.27, 90, -90), L([0, 0.54])), L([0.3, 0.54], [0.75, 1])] },
  S: { ancho: 0.75, trazos: [trazo(arco(0.38, 0.25, 0.33, 0.25, 25, 270), arco(0.38, 0.75, 0.35, 0.25, 90, -160))] },
  T: { ancho: 0.8, trazos: [L([0, 0], [0.8, 0]), L([0.4, 0], [0.4, 1])] },
  U: { ancho: 0.8, trazos: [trazo(L([0, 0], [0, 0.62]), arco(0.4, 0.62, 0.4, 0.38, 180, 360), L([0.8, 0]))] },
  V: { ancho: 0.9, trazos: [L([0, 0], [0.45, 1], [0.9, 0])] },
  W: { ancho: 1.2, trazos: [L([0, 0], [0.3, 1], [0.6, 0.3], [0.9, 1], [1.2, 0])] },
  X: { ancho: 0.8, trazos: [L([0, 0], [0.8, 1]), L([0.8, 0], [0, 1])] },
  Y: { ancho: 0.8, trazos: [L([0, 0], [0.4, 0.5]), L([0.8, 0], [0.4, 0.5], [0.4, 1])] },
  Z: { ancho: 0.8, trazos: [L([0, 0], [0.8, 0], [0, 1], [0.8, 1])] },
}
for (const [con, sin, x] of [['Á', 'A', 0.5], ['É', 'E', 0.3], ['Í', 'I', 0], ['Ó', 'O', 0.47], ['Ú', 'U', 0.4]] as [string, string, number][])
  PALO[con] = { ...PALO[sin], secundarios: [acento(x, -0.28)] }
PALO['Ü'] = { ...PALO.U, secundarios: dieresis(0.4, -0.18) }

// ── Minúscula escolar (script) ───────────────────────────────────
const S_O = (cx: number) => arco(cx, 0.75, 0.25, 0.25, 30, 390)
const SCRIPT: Record<string, Glifo> = {
  a: { ancho: 0.5, trazos: [trazo(S_O(0.25), L([0.5, 0.5], [0.5, 1]))] },
  b: { ancho: 0.5, trazos: [L([0, 0], [0, 1]), arco(0.25, 0.75, 0.25, 0.25, 180, -180)] },
  c: { ancho: 0.45, trazos: [arco(0.25, 0.75, 0.25, 0.25, 45, 315)] },
  d: { ancho: 0.5, trazos: [S_O(0.25), L([0.5, 0], [0.5, 1])] },
  e: { ancho: 0.5, trazos: [trazo(L([0.02, 0.75], [0.5, 0.75]), arco(0.25, 0.75, 0.25, 0.25, 0, 320))] },
  f: { ancho: 0.5, trazos: [trazo(arco(0.42, 0.15, 0.15, 0.15, 20, 180), L([0.27, 1])), L([0.05, 0.5], [0.5, 0.5])] },
  g: { ancho: 0.5, trazos: [trazo(S_O(0.25), L([0.5, 0.5], [0.5, 1.3]), arco(0.27, 1.3, 0.23, 0.2, 0, -160))] },
  h: { ancho: 0.5, trazos: [L([0, 0], [0, 1]), trazo(arco(0.25, 0.75, 0.25, 0.25, 170, 0), L([0.5, 1]))] },
  i: { ancho: 0.01, trazos: [L([0, 0.5], [0, 1])], secundarios: [punto(0, 0.3)] },
  j: { ancho: 0.3, trazos: [trazo(L([0.3, 0.5], [0.3, 1.3]), arco(0.12, 1.3, 0.18, 0.2, 0, -170))], secundarios: [punto(0.3, 0.3)] },
  k: { ancho: 0.45, trazos: [L([0, 0], [0, 1]), L([0.42, 0.5], [0.02, 0.78], [0.45, 1])] },
  l: { ancho: 0.01, trazos: [L([0, 0], [0, 1])] },
  m: { ancho: 0.8, trazos: [L([0, 0.5], [0, 1]), trazo(arco(0.2, 0.75, 0.2, 0.22, 170, 0), L([0.4, 1])), trazo(arco(0.6, 0.75, 0.2, 0.22, 170, 0), L([0.8, 1]))] },
  n: { ancho: 0.5, trazos: [L([0, 0.5], [0, 1]), trazo(arco(0.25, 0.75, 0.25, 0.25, 170, 0), L([0.5, 1]))] },
  ñ: { ancho: 0.5, trazos: [L([0, 0.5], [0, 1]), trazo(arco(0.25, 0.75, 0.25, 0.25, 170, 0), L([0.5, 1]))], secundarios: [tilde(0.05, 0.36, 0.4)] },
  o: { ancho: 0.5, trazos: [arco(0.25, 0.75, 0.25, 0.25, 90, 450)] },
  p: { ancho: 0.5, trazos: [L([0, 0.5], [0, 1.5]), arco(0.25, 0.75, 0.25, 0.25, 180, -180)] },
  q: { ancho: 0.5, trazos: [trazo(S_O(0.25), L([0.5, 0.5], [0.5, 1.5]))] },
  r: { ancho: 0.4, trazos: [L([0, 0.5], [0, 1]), arco(0.25, 0.75, 0.25, 0.25, 175, 60)] },
  s: { ancho: 0.42, trazos: [trazo(arco(0.21, 0.625, 0.19, 0.125, 30, 270), arco(0.21, 0.875, 0.21, 0.125, 90, -160))] },
  t: { ancho: 0.42, trazos: [trazo(L([0.17, 0.15], [0.17, 0.88]), arco(0.32, 0.88, 0.15, 0.12, 180, 330)), L([0, 0.5], [0.4, 0.5])] },
  u: { ancho: 0.5, trazos: [trazo(L([0, 0.5], [0, 0.75]), arco(0.25, 0.75, 0.25, 0.25, 180, 360), L([0.5, 0.5])), L([0.5, 0.5], [0.5, 1])] },
  v: { ancho: 0.5, trazos: [L([0, 0.5], [0.25, 1], [0.5, 0.5])] },
  w: { ancho: 0.72, trazos: [L([0, 0.5], [0.18, 1], [0.36, 0.62], [0.54, 1], [0.72, 0.5])] },
  x: { ancho: 0.45, trazos: [L([0, 0.5], [0.45, 1]), L([0.45, 0.5], [0, 1])] },
  y: { ancho: 0.5, trazos: [L([0, 0.5], [0.25, 1]), L([0.5, 0.5], [0.1, 1.5])] },
  z: { ancho: 0.45, trazos: [L([0, 0.5], [0.45, 0.5], [0, 1], [0.45, 1])] },
}
for (const [con, sin, x] of [['á', 'a', 0.25], ['é', 'e', 0.25], ['í', 'i', 0], ['ó', 'o', 0.25], ['ú', 'u', 0.25]] as [string, string, number][])
  SCRIPT[con] = { ...SCRIPT[sin], secundarios: [acento(x, 0.3)] }
SCRIPT['ü'] = { ...SCRIPT.u, secundarios: dieresis(0.25, 0.35) }

// ── Ligada (modelo Rubio) ────────────────────────────────────────
// Minúsculas: puntos por los que pasa el trazo (curva suave), desde el enlace
// de entrada en la línea base (0, 1) hasta el de salida. «alta»: la letra
// acaba arriba (o, b, v, w) y la siguiente se enlaza desde ahí, sin bajar.
type Ligada = { ancho: number; puntos: Punto[]; alta?: boolean; secundarios?: Punto[][] }
const P = (...p: Punto[]) => p
// Letras de óvalo (a, c, d, g, o, q): el enlace sube por la izquierda, pasa por
// encima hasta el punto de arranque (arriba a la derecha) y el óvalo se hace
// hacia la izquierda, sin cruzarlo
const ENTRADA_OVALO: Punto[] = P([0, 1], [0.04, 0.75], [0.12, 0.56], [0.28, 0.5], [0.44, 0.55])
const OVALO: Punto[] = P([0.34, 0.51], [0.22, 0.54], [0.15, 0.66], [0.15, 0.85], [0.27, 0.98], [0.4, 0.88], [0.45, 0.62])
const BUCLE_ARRIBA = (x: number): Punto[] => P([x + 0.05, 0.6], [x + 0.15, 0.15], [x + 0.08, 0], [x, 0.15])
const LIGADA_MIN: Record<string, Ligada> = {
  a: { ancho: 0.62, puntos: P(...ENTRADA_OVALO, ...OVALO, [0.46, 0.52], [0.46, 0.9], [0.62, 1]) },
  b: { ancho: 0.45, alta: true, puntos: P([0, 1], ...BUCLE_ARRIBA(0.05), [0.05, 0.95], [0.22, 0.98], [0.34, 0.75], [0.26, 0.56], [0.45, 0.55]) },
  c: { ancho: 0.52, puntos: P(...ENTRADA_OVALO, [0.34, 0.51], [0.22, 0.54], [0.15, 0.66], [0.15, 0.85], [0.27, 0.98], [0.52, 0.98]) },
  d: { ancho: 0.62, puntos: P(...ENTRADA_OVALO, ...OVALO, [0.47, 0.3], [0.48, 0], [0.48, 0.9], [0.62, 1]) },
  e: { ancho: 0.45, puntos: P([0, 1], [0.15, 0.9], [0.33, 0.68], [0.3, 0.53], [0.18, 0.55], [0.12, 0.75], [0.18, 0.95], [0.3, 1], [0.45, 0.98]) },
  f: { ancho: 0.32, puntos: P([0, 1], ...BUCLE_ARRIBA(0.05), [0.05, 1], [0.05, 1.4], [0, 1.45], [-0.03, 1.3], [0.12, 1.02], [0.32, 1]) },
  g: { ancho: 0.62, puntos: P(...ENTRADA_OVALO, ...OVALO, [0.46, 0.52], [0.46, 1.3], [0.37, 1.45], [0.24, 1.38], [0.32, 1.1], [0.62, 1]) },
  h: { ancho: 0.5, puntos: P([0, 1], ...BUCLE_ARRIBA(0.05), [0.05, 1], [0.1, 0.7], [0.22, 0.55], [0.34, 0.65], [0.34, 0.92], [0.5, 1]) },
  i: { ancho: 0.32, puntos: P([0, 1], [0.12, 0.8], [0.2, 0.55], [0.2, 0.9], [0.32, 1]), secundarios: [punto(0.2, 0.35)] },
  j: { ancho: 0.35, puntos: P([0, 1], [0.12, 0.8], [0.2, 0.55], [0.2, 1.3], [0.12, 1.45], [0.02, 1.38], [0.1, 1.1], [0.35, 1]), secundarios: [punto(0.2, 0.35)] },
  k: { ancho: 0.5, puntos: P([0, 1], ...BUCLE_ARRIBA(0.05), [0.05, 1], [0.1, 0.7], [0.25, 0.55], [0.32, 0.65], [0.15, 0.76], [0.25, 0.85], [0.32, 0.98], [0.5, 1]) },
  l: { ancho: 0.32, puntos: P([0, 1], ...BUCLE_ARRIBA(0.05), [0.05, 0.9], [0.17, 1], [0.32, 0.98]) },
  m: { ancho: 0.68, puntos: P([0, 1], [0.08, 0.75], [0.12, 0.55], [0.12, 1], [0.15, 0.72], [0.25, 0.55], [0.33, 0.65], [0.33, 1], [0.36, 0.72], [0.46, 0.55], [0.55, 0.65], [0.55, 0.92], [0.68, 1]) },
  n: { ancho: 0.47, puntos: P([0, 1], [0.08, 0.75], [0.12, 0.55], [0.12, 1], [0.15, 0.72], [0.25, 0.55], [0.34, 0.65], [0.34, 0.92], [0.47, 1]) },
  o: { ancho: 0.58, alta: true, puntos: P(...ENTRADA_OVALO, ...OVALO, [0.44, 0.54], [0.58, 0.55]) },
  p: { ancho: 0.5, puntos: P([0, 1], [0.08, 0.75], [0.12, 0.55], [0.12, 1.45], [0.12, 1], [0.15, 0.7], [0.27, 0.55], [0.38, 0.68], [0.33, 0.95], [0.18, 0.98], [0.32, 1], [0.5, 1]) },
  q: { ancho: 0.62, puntos: P(...ENTRADA_OVALO, ...OVALO, [0.46, 0.52], [0.46, 1.45], [0.5, 1.2], [0.62, 1]) },
  r: { ancho: 0.45, puntos: P([0, 1], [0.1, 0.7], [0.12, 0.55], [0.2, 0.6], [0.26, 0.62], [0.3, 0.55], [0.3, 0.9], [0.45, 1]) },
  s: { ancho: 0.45, puntos: P([0, 1], [0.12, 0.75], [0.2, 0.52], [0.3, 0.75], [0.32, 0.92], [0.18, 0.98], [0.1, 0.92], [0.25, 1], [0.45, 0.98]) },
  t: { ancho: 0.42, puntos: P([0, 1], [0.12, 0.6], [0.2, 0.2], [0.2, 0.9], [0.3, 1], [0.42, 0.98]), secundarios: [L([0.05, 0.5], [0.38, 0.5])] },
  u: { ancho: 0.5, puntos: P([0, 1], [0.08, 0.75], [0.12, 0.55], [0.12, 0.9], [0.22, 1], [0.33, 0.9], [0.36, 0.55], [0.36, 0.92], [0.5, 1]) },
  v: { ancho: 0.48, alta: true, puntos: P([0, 1], [0.08, 0.75], [0.12, 0.55], [0.18, 0.85], [0.25, 1], [0.34, 0.8], [0.38, 0.55], [0.34, 0.52], [0.3, 0.56], [0.48, 0.55]) },
  w: { ancho: 0.65, alta: true, puntos: P([0, 1], [0.08, 0.75], [0.12, 0.55], [0.15, 0.9], [0.22, 1], [0.3, 0.85], [0.33, 0.6], [0.36, 0.9], [0.44, 1], [0.52, 0.8], [0.55, 0.55], [0.51, 0.52], [0.47, 0.56], [0.65, 0.55]) },
  x: { ancho: 0.45, puntos: P([0, 1], [0.1, 0.65], [0.18, 0.55], [0.28, 0.75], [0.36, 0.95], [0.45, 1]), secundarios: [L([0.38, 0.55], [0.12, 1])] },
  y: { ancho: 0.5, puntos: P([0, 1], [0.08, 0.75], [0.12, 0.55], [0.12, 0.9], [0.22, 1], [0.33, 0.9], [0.36, 0.55], [0.36, 1.3], [0.28, 1.45], [0.16, 1.38], [0.24, 1.1], [0.5, 1]) },
  z: { ancho: 0.45, puntos: P([0, 1], [0.1, 0.65], [0.15, 0.55], [0.38, 0.55], [0.12, 0.98], [0.3, 1.1], [0.36, 1.3], [0.25, 1.45], [0.15, 1.35], [0.3, 1.1], [0.45, 1]) },
}
LIGADA_MIN['ñ'] = { ...LIGADA_MIN.n, secundarios: [tilde(0.08, 0.36, 0.35)] }
LIGADA_MIN['ü'] = { ...LIGADA_MIN.u, secundarios: dieresis(0.24, 0.36) }
for (const [con, sin, x] of [['á', 'a', 0.28], ['é', 'e', 0.22], ['í', 'i', 0.2], ['ó', 'o', 0.2], ['ú', 'u', 0.24]] as [string, string, number][])
  LIGADA_MIN[con] = { ...LIGADA_MIN[sin], secundarios: [...(LIGADA_MIN[sin].secundarios ?? []).filter(() => sin !== 'i'), acento(x, 0.32)] }

// Mayúsculas ligadas (altura 0–1; algunas con descendente). No se enlazan con
// la letra siguiente: después se empieza la minúscula con su enlace.
const LIGADA_MAY: Record<string, { ancho: number; trazos: Punto[][] }> = {
  A: { ancho: 0.75, trazos: [P([0, 1], [0.3, 0.5], [0.5, 0], [0.62, 0.5], [0.75, 1]), P([0.2, 0.62], [0.68, 0.58])] },
  B: { ancho: 0.7, trazos: [P([0.15, 0.08], [0.2, 1]), P([0.1, 0.15], [0.4, 0], [0.6, 0.15], [0.45, 0.45], [0.25, 0.5], [0.55, 0.58], [0.65, 0.8], [0.4, 1], [0.15, 0.95])] },
  C: { ancho: 0.75, trazos: [P([0.7, 0.15], [0.55, 0], [0.25, 0.1], [0.05, 0.5], [0.2, 0.9], [0.5, 1], [0.75, 0.85])] },
  D: { ancho: 0.78, trazos: [P([0.2, 0.05], [0.2, 1], [0.05, 0.92], [0.15, 0.85], [0.5, 1], [0.75, 0.7], [0.7, 0.25], [0.45, 0], [0.15, 0.05], [0.05, 0.15])] },
  E: { ancho: 0.7, trazos: [P([0.65, 0.15], [0.45, 0], [0.2, 0.1], [0.25, 0.4], [0.45, 0.5], [0.15, 0.6], [0.1, 0.85], [0.35, 1], [0.7, 0.88])] },
  F: { ancho: 0.75, trazos: [P([0.05, 0.05], [0.75, 0]), P([0.45, 0], [0.4, 0.6], [0.3, 0.95], [0.1, 0.9]), P([0.2, 0.5], [0.55, 0.5])] },
  G: { ancho: 0.7, trazos: [P([0.65, 0.15], [0.45, 0], [0.15, 0.15], [0.05, 0.55], [0.25, 0.95], [0.55, 0.95], [0.65, 0.6], [0.65, 1.3], [0.5, 1.45], [0.35, 1.3], [0.7, 1])] },
  H: { ancho: 0.72, trazos: [P([0.15, 0], [0.1, 1]), P([0.65, 0], [0.6, 1]), P([0.1, 0.5], [0.62, 0.5])] },
  I: { ancho: 0.5, trazos: [P([0.1, 0.15], [0.35, 0], [0.45, 0.3], [0.35, 0.9], [0.15, 1], [0.05, 0.85])] },
  J: { ancho: 0.6, trazos: [P([0.15, 0.15], [0.4, 0], [0.5, 0.3], [0.45, 1.2], [0.3, 1.45], [0.15, 1.3], [0.4, 1.05], [0.6, 1])] },
  K: { ancho: 0.72, trazos: [P([0.15, 0], [0.1, 1]), P([0.65, 0], [0.15, 0.55], [0.5, 0.7], [0.68, 1])] },
  L: { ancho: 0.72, trazos: [P([0.55, 0.1], [0.4, 0], [0.3, 0.2], [0.3, 0.8], [0.1, 1], [0.05, 0.9], [0.25, 0.92], [0.72, 1])] },
  M: { ancho: 0.78, trazos: [P([0, 1], [0.15, 0.4], [0.25, 0], [0.35, 0.5], [0.4, 0.9], [0.5, 0.4], [0.6, 0], [0.7, 0.5], [0.78, 1])] },
  N: { ancho: 0.72, trazos: [P([0, 1], [0.15, 0.4], [0.25, 0], [0.4, 0.5], [0.55, 1], [0.65, 0.5], [0.72, 0])] },
  O: { ancho: 0.72, trazos: [P([0.45, 0], [0.15, 0.15], [0.05, 0.55], [0.3, 1], [0.6, 0.85], [0.7, 0.4], [0.5, 0.02], [0.35, 0.1])] },
  P: { ancho: 0.68, trazos: [P([0.15, 0.05], [0.15, 1]), P([0.1, 0.15], [0.4, 0], [0.65, 0.2], [0.5, 0.5], [0.15, 0.55])] },
  Q: { ancho: 0.78, trazos: [P([0.45, 0], [0.15, 0.15], [0.05, 0.55], [0.3, 1], [0.6, 0.85], [0.7, 0.4], [0.5, 0.02], [0.35, 0.1]), P([0.3, 0.85], [0.78, 1.05])] },
  R: { ancho: 0.72, trazos: [P([0.15, 0.05], [0.15, 1]), P([0.1, 0.15], [0.4, 0], [0.65, 0.2], [0.5, 0.5], [0.15, 0.55], [0.4, 0.62], [0.55, 0.8], [0.72, 1])] },
  S: { ancho: 0.68, trazos: [P([0.65, 0.1], [0.45, 0], [0.2, 0.12], [0.25, 0.4], [0.55, 0.6], [0.55, 0.9], [0.3, 1], [0.05, 0.85])] },
  T: { ancho: 0.75, trazos: [P([0.05, 0.05], [0.75, 0]), P([0.45, 0], [0.4, 0.6], [0.3, 0.95], [0.1, 0.9])] },
  U: { ancho: 0.75, trazos: [P([0, 0.1], [0.1, 0], [0.15, 0.5], [0.25, 0.95], [0.45, 0.95], [0.6, 0.5], [0.62, 0], [0.62, 0.9], [0.75, 1])] },
  V: { ancho: 0.72, trazos: [P([0, 0.1], [0.1, 0], [0.2, 0.5], [0.35, 1], [0.55, 0.4], [0.72, 0])] },
  W: { ancho: 0.75, trazos: [P([0, 0.1], [0.1, 0], [0.18, 0.6], [0.28, 1], [0.4, 0.5], [0.48, 0.9], [0.6, 0.4], [0.75, 0])] },
  X: { ancho: 0.7, trazos: [P([0, 0], [0.7, 1]), P([0.7, 0], [0, 1])] },
  Y: { ancho: 0.7, trazos: [P([0, 0.1], [0.1, 0], [0.15, 0.5], [0.3, 0.7], [0.5, 0.4], [0.6, 0], [0.55, 1.2], [0.4, 1.45], [0.25, 1.3], [0.5, 1.05], [0.7, 1])] },
  Z: { ancho: 0.7, trazos: [P([0.05, 0.05], [0.7, 0], [0.1, 1], [0.7, 0.95])] },
}
LIGADA_MAY['Ñ'] = { ...LIGADA_MAY.N, trazos: [...LIGADA_MAY.N.trazos, tilde(0.2, -0.15)] }

const INCLINACION = 0.18 // la ligada se escribe inclinada hacia la derecha
const ESPACIO = 0.25 // entre letras de palo y script
const BLANCO = 0.5 // entre palabras

const minusculas = (t: string) => t.toLocaleLowerCase('es-ES')
const mayusculas = (t: string) => t.toLocaleUpperCase('es-ES')

// Texto en el tipo de letra pedido: palo en mayúsculas, script en minúsculas y
// ligada tal cual (una palabra toda en mayúsculas, en minúsculas)
export function textoParaTipo(texto: string, tipo: TipoLetra): string {
  const t = texto.replace(/["«»]/g, '').trim()
  if (tipo === 'palo') return mayusculas(t)
  if (tipo === 'script') return minusculas(t)
  // Una palabra entera en mayúsculas pasa a minúsculas; una mayúscula suelta se respeta
  return [...t].length > 1 && t === mayusculas(t) ? minusculas(t) : t
}

// Plantilla de un texto (letra, sílaba, palabra o número)
export function plantillaTexto(texto: string, tipo: TipoLetra): Plantilla | null {
  const t = textoParaTipo(texto, tipo)
  const trazos: Punto[][] = []
  let x = 0

  if (tipo !== 'ligada') {
    const tabla = tipo === 'palo' ? PALO : SCRIPT
    for (const ch of t) {
      if (ch === ' ') {
        x += BLANCO
        continue
      }
      const g = tabla[ch] ?? NUMEROS[ch] ?? PUNTUACION[ch]
      if (!g) continue
      for (const s of [...g.trazos, ...(g.secundarios ?? [])]) trazos.push(s.map(([a, b]) => [a + x, b] as Punto))
      x += g.ancho + ESPACIO
    }
  } else {
    // Las minúsculas de una palabra van en un solo trazo; los puntos, las
    // tildes y los cruces, al acabar la palabra
    let actual: Punto[] = []
    let pendientes: Punto[][] = []
    let anteriorAlta = false
    const cerrarPalabra = () => {
      if (actual.length) trazos.push(suave(actual))
      trazos.push(...pendientes)
      actual = []
      pendientes = []
      anteriorAlta = false
    }
    for (const ch of t) {
      const min = LIGADA_MIN[ch]
      if (min) {
        const puntos = (anteriorAlta && actual.length ? min.puntos.slice(1) : min.puntos).map(([a, b]) => [a + x, b] as Punto)
        actual.push(...puntos)
        pendientes.push(...(min.secundarios ?? []).map((s) => s.map(([a, b]) => [a + x, b] as Punto)))
        anteriorAlta = !!min.alta
        x += min.ancho
        continue
      }
      // Mayúscula, número, signo o espacio: corta el enlace
      if (actual.length) trazos.push(suave(actual))
      actual = []
      anteriorAlta = false
      if (ch === ' ') {
        cerrarPalabra()
        x += BLANCO
        continue
      }
      const may = LIGADA_MAY[ch]
      if (may) {
        for (const s of may.trazos) {
          const desplazado = s.map(([a, b]) => [a + x, b] as Punto)
          trazos.push(desplazado.length > 2 ? suave(desplazado) : desplazado)
        }
        x += may.ancho + 0.05
        continue
      }
      const num = NUMEROS[ch] ?? PUNTUACION[ch]
      if (num) {
        for (const s of num.trazos) trazos.push(s.map(([a, b]) => [a + x, b] as Punto))
        x += num.ancho + ESPACIO
      }
    }
    cerrarPalabra()
    // Inclinación hacia la derecha
    for (let k = 0; k < trazos.length; k++) trazos[k] = trazos[k].map(([a, b]) => [a + (1 - b) * INCLINACION, b] as Punto)
  }

  if (!trazos.length) return null
  const xs = trazos.flat().map((p) => p[0])
  const min = Math.min(...xs)
  const max = Math.max(...xs)
  return {
    ancho: Math.max(max - min, 0.01),
    trazos: trazos.map((s) => s.map(([a, b]) => [a - min, b] as Punto)),
    renglones: tipo === 'palo' && !/[a-zñáéíóú]/.test(t) ? [0, 1] : [0, 0.5, 1],
  }
}

// Letras disponibles en cada tipo (para la página de revisión)
export const LETRAS: Record<TipoLetra, string[]> = {
  palo: [...Object.keys(PALO), ...Object.keys(NUMEROS), ...Object.keys(PUNTUACION)],
  script: [...Object.keys(SCRIPT), ...Object.keys(NUMEROS)],
  ligada: [...Object.keys(LIGADA_MIN), ...Object.keys(LIGADA_MAY)],
}
