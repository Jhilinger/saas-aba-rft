// Plantillas de los trazos de grafomotricidad. Cada plantilla es una lista de
// trazos (cada uno, una lista de puntos en el orden en que se dibuja) dentro de
// una caja de altura 1: y = 0 es la línea de arriba de la pauta e y = 1 la de
// abajo. El ancho depende del trazo.

import { plantillaTexto, type TipoLetra } from './letras'

export type Punto = [number, number]
// renglones: alturas de las líneas de la pauta (por defecto, 0 y 1)
export type Plantilla = { ancho: number; trazos: Punto[][]; renglones?: number[] }

const PASOS_CURVA = 64

// Curva paramétrica muestreada
function curva(f: (t: number) => Punto, desde: number, hasta: number, pasos = PASOS_CURVA): Punto[] {
  return Array.from({ length: pasos + 1 }, (_, i) => f(desde + ((hasta - desde) * i) / pasos))
}

// Desplaza y ajusta el ancho al contenido (x mínima = 0)
function normalizar(trazos: Punto[][]): Plantilla {
  const xs = trazos.flat().map((p) => p[0])
  const min = Math.min(...xs)
  const max = Math.max(...xs)
  return { ancho: Math.max(max - min, 0.001), trazos: trazos.map((t) => t.map(([x, y]) => [x - min, y] as Punto)) }
}

// Ángulos en sentido matemático (antihorario en pantalla), y hacia abajo
const enCirculo = (cx: number, cy: number, r: number) => (a: number): Punto => [cx + r * Math.cos(a), cy - r * Math.sin(a)]
const G = Math.PI / 180

export const TRAZOS: Record<string, { nombre: string; crear: () => Plantilla }> = {
  horizontal: { nombre: 'Línea horizontal', crear: () => normalizar([[[0, 0.5], [1.4, 0.5]]]) },
  vertical: { nombre: 'Línea vertical', crear: () => normalizar([[[0, 0], [0, 1]]]) },
  'oblicua-derecha': { nombre: 'Línea oblicua hacia la derecha', crear: () => normalizar([[[0, 0], [0.8, 1]]]) },
  'oblicua-izquierda': { nombre: 'Línea oblicua hacia la izquierda', crear: () => normalizar([[[0.8, 0], [0, 1]]]) },
  cruz: { nombre: 'Cruz', crear: () => normalizar([[[0.5, 0], [0.5, 1]], [[0, 0.5], [1, 0.5]]]) },
  aspa: { nombre: 'Aspa', crear: () => normalizar([[[0, 0], [1, 1]], [[1, 0], [0, 1]]]) },
  zigzag: {
    nombre: 'Zigzag',
    crear: () => normalizar([Array.from({ length: 7 }, (_, i) => [i * 0.3, i % 2 === 0 ? 1 : 0] as Punto)]),
  },
  circulo: { nombre: 'Círculo', crear: () => normalizar([curva(enCirculo(0.5, 0.5, 0.5), 60 * G, 420 * G)]) },
  'curva-c': { nombre: 'Curva abierta (como la c)', crear: () => normalizar([curva(enCirculo(0.5, 0.5, 0.5), 45 * G, 315 * G)]) },
  'curva-u': {
    nombre: 'Curva abierta (como la u)',
    crear: () => normalizar([[[0, 0], ...curva(enCirculo(0.4, 0.6, 0.4), 180 * G, 360 * G), [0.8, 0]]]),
  },
  arco: {
    nombre: 'Arco',
    crear: () => normalizar([[[0, 1], ...curva(enCirculo(0.4, 0.4, 0.4), 180 * G, 0), [0.8, 1]]]),
  },
  ondas: {
    nombre: 'Ondas',
    crear: () => normalizar([curva((t) => [t, 0.5 - 0.38 * Math.sin(2 * Math.PI * t)], 0, 2.5, 120)]),
  },
  // Muelle: bucles redondos que avanzan (cicloide alargada); a la izquierda, el mismo en espejo
  'muelle-derecha': {
    nombre: 'Muelle hacia la derecha',
    crear: () => normalizar([curva((t) => [0.07 * t - 0.4 * Math.sin(t), 0.5 - 0.4 * Math.cos(t)], 0, 8 * Math.PI, 200)]),
  },
  'muelle-izquierda': {
    nombre: 'Muelle hacia la izquierda',
    crear: () => normalizar([curva((t) => [-(0.07 * t - 0.4 * Math.sin(t)), 0.5 - 0.4 * Math.cos(t)], 0, 8 * Math.PI, 200)]),
  },
  'bucles-arriba': {
    nombre: 'Bucles hacia arriba',
    crear: () => normalizar([curva((t) => [0.1 * t - 0.22 * Math.sin(t), 0.55 + 0.45 * Math.cos(t)], 0, 8 * Math.PI, 200)]),
  },
  'bucles-abajo': {
    nombre: 'Bucles hacia abajo',
    crear: () => normalizar([curva((t) => [0.1 * t - 0.22 * Math.sin(t), 0.45 - 0.45 * Math.cos(t)], 0, 8 * Math.PI, 200)]),
  },
  cuadrado: { nombre: 'Cuadrado', crear: () => normalizar([[[0, 0], [0, 1], [1, 1], [1, 0], [0, 0]]]) },
  rectangulo: { nombre: 'Rectángulo', crear: () => normalizar([[[0, 0.2], [0, 0.8], [1.5, 0.8], [1.5, 0.2], [0, 0.2]]]) },
  triangulo: { nombre: 'Triángulo', crear: () => normalizar([[[0.55, 0], [0, 1], [1.1, 1], [0.55, 0]]]) },
  rombo: { nombre: 'Rombo', crear: () => normalizar([[[0.45, 0], [0, 0.5], [0.45, 1], [0.9, 0.5], [0.45, 0]]]) },
  espiral: {
    nombre: 'Espiral',
    crear: () => normalizar([curva((t) => enCirculo(0.5, 0.5, 0.04 + (0.46 * t) / (6 * Math.PI))(t), 0, 6 * Math.PI, 220)]),
  },
}

// «trazo:muelle-derecha» → plantilla (los estímulos guardan el trazo en concepto_imagen)
export const PREFIJO_TRAZO = 'trazo:'
// «texto:ligada:mamá» → la palabra en ese tipo de letra (lo que se guarda al copiar letras)
export const claveTexto = (texto: string, tipo: TipoLetra) => `texto:${tipo}:${texto}`
export function plantillaDeConcepto(concepto: string | null | undefined): Plantilla | null {
  if (concepto?.startsWith('texto:')) {
    const [, tipo, ...resto] = concepto.split(':')
    return tipo === 'palo' || tipo === 'script' || tipo === 'ligada' ? plantillaTexto(resto.join(':'), tipo) : null
  }
  if (!concepto?.startsWith(PREFIJO_TRAZO)) return null
  return TRAZOS[concepto.slice(PREFIJO_TRAZO.length)]?.crear() ?? null
}

// Escala una plantilla a píxeles: altura h, esquina superior izquierda (x0, y0)
export function aPixeles(p: Plantilla, h: number, x0: number, y0: number): Punto[][] {
  return p.trazos.map((t) => t.map(([x, y]) => [x0 + x * h, y0 + y * h] as Punto))
}

// Puntos cada «paso» píxeles a lo largo de un trazo
export function remuestrear(trazo: Punto[], paso: number): Punto[] {
  if (trazo.length < 2) return [...trazo]
  const salida: Punto[] = [trazo[0]]
  let resto = 0
  for (let i = 1; i < trazo.length; i++) {
    const [ax, ay] = trazo[i - 1]
    const [bx, by] = trazo[i]
    const largo = Math.hypot(bx - ax, by - ay)
    let d = paso - resto
    while (d <= largo) {
      const f = d / largo
      salida.push([ax + (bx - ax) * f, ay + (by - ay) * f])
      d += paso
    }
    resto = largo - (d - paso)
  }
  const ultimo = trazo[trazo.length - 1]
  const fin = salida[salida.length - 1]
  if (Math.hypot(ultimo[0] - fin[0], ultimo[1] - fin[1]) > paso / 3) salida.push(ultimo)
  return salida
}

export function longitud(trazo: Punto[]): number {
  let l = 0
  for (let i = 1; i < trazo.length; i++) l += Math.hypot(trazo[i][0] - trazo[i - 1][0], trazo[i][1] - trazo[i - 1][1])
  return l
}
