// Ensayos de «Derivar Relaciones Temporales» (ver temporales-generada.ts). Funciones puras: la
// tableta las llama al empezar cada bloque. Los textos llegan de textos/index.ts.

import type { EstimuloPantalla } from './estimulo-pantalla'
import type { EtapaTemporal, TipoSetTemporal } from './temporales-generada'
import type { Textos } from './textos'

type T_ = Textos['temporales']
type Uso = 'ensenar' | 'probar'

// Objetos del banco sin relación entre sí para las secuencias que aparecen
const OBJETOS: [string, string, Uso][] = [
  ['animales-de-granja/gato', 'el gato', 'ensenar'],
  ['vehiculos/coche', 'el coche', 'ensenar'],
  ['objetos/pelota', 'la pelota', 'ensenar'],
  ['alimentos/manzana', 'la manzana', 'ensenar'],
  ['muebles/silla', 'la silla', 'ensenar'],
  ['animales-de-granja/perro', 'el perro', 'ensenar'],
  ['alimentos/pan', 'el pan', 'ensenar'],
  ['objetos/peluche', 'el peluche', 'ensenar'],
  ['animales-de-granja/pato', 'el pato', 'probar'],
  ['alimentos/helado', 'el helado', 'probar'],
  ['utensilios-de-cocina/vaso', 'el vaso', 'probar'],
  ['animales-de-granja/vaca', 'la vaca', 'probar'],
  ['alimentos/platano', 'el plátano', 'probar'],
  ['animales-de-granja/cerdo', 'el cerdo', 'probar'],
  ['plantas/girasol', 'el girasol', 'probar'],
  ['alimentos/fresa', 'la fresa', 'probar'],
]
// Viñetas de sucesos (scripts/imagenes): tres momentos en orden
const VINETAS: [string[], Uso][] = [
  ...['globo', 'hielo', 'vela', 'manzana', 'torre', 'vaso', 'dibujo'].map((s) => [[1, 2, 3].map((i) => `secuencias/${s}-${i}`), 'ensenar'] as [string[], Uso]),
  [['evaluacion-secuencias/semilla', 'evaluacion-secuencias/riego', 'evaluacion-secuencias/flor'], 'ensenar'],
  [[1, 2, 3].map((i) => `secuencias/tostada-${i}`), 'probar'],
  [[1, 2, 3].map((i) => `secuencias/planta-${i}`), 'probar'],
  [['evaluacion-secuencias/huevo', 'evaluacion-secuencias/huevo-rompiendose', 'evaluacion-secuencias/pollito-nacido'], 'probar'],
]
export const CONCEPTOS_TEMPORALES = [...OBJETOS.map((o) => o[0]), ...VINETAS.flatMap((v) => v[0])]

export type ItemTemp = { pantalla: EstimuloPantalla; nombre?: string }
export type TrozoTemp = { texto: string; luz: number[]; coloca?: { item: number; hueco: number }[] }
export type EnsayoTemp = {
  forma: 'oyente' | 'hablante'
  items: ItemTemp[]
  // Clave: orden en que aparecen las imágenes, una tras otra, antes de la pregunta
  secuencia?: number[]
  trozos: TrozoTemp[]
  pregunta: string
  luzPregunta: number[]
  opciones: string[]
  tocables: number[]
  correcta: number
  // Transformación: tocar los símbolos en este orden
  orden?: number[]
  // Puente: línea del tiempo con tantos huecos
  linea?: number
  esperada?: string
  // Con símbolos: la frase se dice en el orden del tiempo (solo «antes») o no
  congruente?: boolean
  clave: string
}

const al = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)]
export function barajarTemp<T>(lista: T[]): T[] {
  const c = [...lista]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}

// ----- Clave -----

// Imágenes que aparecen una tras otra; después se ven todas en posiciones al azar
function aparecen(k: 2 | 3, i: number, uso: Uso, T: T_): EnsayoTemp {
  const objetos = barajarTemp(OBJETOS.filter((o) => o[2] === uso)).slice(0, k)
  // Posición en pantalla al azar: items[j] = objeto que salió en el lugar orden[j]
  const orden = barajarTemp(Array.from({ length: k }, (_, j) => j))
  const items: ItemTemp[] = orden.map((m) => ({ pantalla: { img: objetos[m][0] }, nombre: objetos[m][1] }))
  const p = (m: number) => orden.indexOf(m)
  const secuencia = Array.from({ length: k }, (_, m) => p(m))
  const antes = i % 2 === 0
  const tipo = i % 6 === 5 ? 'hablante' : i % 3 === 2 ? 'sino' : 'tocar'
  if (k === 3 && tipo === 'tocar' && i % 4 < 2) {
    // Primera o última de las tres
    const primero = i % 4 === 0
    return { forma: 'oyente', items, secuencia, trozos: [], pregunta: T.cualExtremo(primero), luzPregunta: [], opciones: [], tocables: [0, 1, 2], correcta: p(primero ? 0 : 2), clave: `tres:${primero ? 'primero' : 'ultimo'}` }
  }
  // Pareja por la que se pregunta: en las de tres, la primera y la última (Neufeld)
  const [x, y] = k === 2 ? [0, 1] : [0, 2]
  if (tipo === 'sino') {
    // «¿A salió antes/después que B?»: con A la primera o la segunda, y respuesta sí o no
    const aPrimero = Math.floor(i / 3) % 2 === 0
    const [a, b] = aPrimero ? [x, y] : [y, x]
    const verdad = antes === aPrimero
    return { forma: 'oyente', items, secuencia, trozos: [], pregunta: T.siNoSalio(objetos[a][1], antes, objetos[b][1]), luzPregunta: [], opciones: [T.si, T.no], tocables: [], correcta: verdad ? 0 : 1, clave: `${k}:sino:${antes ? 'antes' : 'despues'}` }
  }
  const correcta = p(antes ? x : y)
  if (tipo === 'hablante') {
    return { forma: 'hablante', items, secuencia, trozos: [], pregunta: T.queSalio(antes), luzPregunta: k === 3 ? [p(x), p(y)] : [], opciones: [], tocables: [], correcta, esperada: objetos[antes ? x : y][1], clave: `${k}:hablante:${antes ? 'antes' : 'despues'}` }
  }
  return { forma: 'oyente', items, secuencia, trozos: [], pregunta: T.cualSalio(antes), luzPregunta: k === 3 ? [p(x), p(y)] : [], opciones: [], tocables: k === 3 ? [p(x), p(y)] : [0, 1], correcta, clave: `${k}:tocar:${antes ? 'antes' : 'despues'}` }
}

// Viñetas de un suceso, a la vista y desordenadas: el orden está en el suceso
function vineta(i: number, uso: Uso, T: T_): EnsayoTemp {
  const [imgs] = al(VINETAS.filter((v) => v[1] === uso))
  const orden = barajarTemp([0, 1, 2])
  const items: ItemTemp[] = orden.map((m) => ({ pantalla: { img: imgs[m] } }))
  const p = (m: number) => orden.indexOf(m)
  if (i % 3 === 2) {
    const primero = i % 2 === 0
    return { forma: 'oyente', items, trozos: [], pregunta: T.quePasoExtremo(primero), luzPregunta: [], opciones: [], tocables: [0, 1, 2], correcta: p(primero ? 0 : 2), clave: `vinetas:${primero ? 'primero' : 'final'}` }
  }
  // Dos de las tres, iluminadas: «¿Qué pasó antes / después?»
  const [x, y] = al([[0, 1], [1, 2], [0, 2]] as [number, number][])
  const antes = i % 2 === 0
  return { forma: 'oyente', items, trozos: [], pregunta: T.quePaso(antes), luzPregunta: [p(x), p(y)], opciones: [], tocables: [p(x), p(y)], correcta: p(antes ? x : y), clave: `vinetas:${antes ? 'antes' : 'despues'}` }
}

// ----- Con símbolos -----

const sim = (s: string): ItemTemp => ({ pantalla: { sim: s } })
// Una relación dicha por trozos. x va antes que y; con «después», se nombra primero y
// («y va después que x»): el orden de mención choca con el del tiempo
function decir(x: number, y: number, conAntes: boolean, primero: boolean, T: T_, coloca?: TrozoTemp['coloca']): TrozoTemp[] {
  const [p, q] = conAntes ? [x, y] : [y, x]
  return [{ texto: primero ? T.este : T.yEste, luz: [p] }, { texto: T.relSim(conAntes), luz: [q], coloca }]
}

// Vínculo (2 símbolos) y redes (3): miembros en orden de tiempo 0, 1[, 2]
function conSimbolos(k: 2 | 3, n: number, sims: string[], puente: boolean, T: T_): EnsayoTemp[] {
  // Mitad congruentes (todo con «antes») y mitad con al menos un «después»
  const congruencias = barajarTemp(Array.from({ length: n }, (_, i) => i % 2 === 0))
  return congruencias.map((congruente, i) => {
    const elegidos = barajarTemp(sims).slice(0, k)
    const orden = barajarTemp(Array.from({ length: k }, (_, j) => j))
    const items = orden.map((m) => sim(elegidos[m]))
    const p = (m: number) => orden.indexOf(m)
    // Claves de cada relación (miembro j con j+1)
    let claves: boolean[] = Array.from({ length: k - 1 }, () => true)
    if (!congruente) {
      claves = claves.map(() => Math.random() < 0.5)
      if (claves.every(Boolean)) claves[Math.floor(Math.random() * claves.length)] = false
    }
    const trozos = claves.flatMap((conAntes, j) => decir(p(j), p(j + 1), conAntes, j === 0, T, puente ? [{ item: p(j), hueco: j }, { item: p(j + 1), hueco: j + 1 }] : undefined))
    const ult = k - 1
    const tipo = (['tocar', 'sino', 'ordenar'] as const)[i % 3]
    const antes = Math.floor(i / 3) % 2 === 0
    const base = { items, trozos, linea: puente ? k : undefined, congruente }
    const etiqueta = `${k === 2 ? 'vinculo' : 'redes'}:${congruente ? 'congruente' : 'incongruente'}`
    if (tipo === 'ordenar') {
      return { ...base, forma: 'oyente', pregunta: T.ordenar, luzPregunta: [], opciones: [], tocables: Array.from({ length: k }, (_, j) => j), correcta: -1, orden: Array.from({ length: k }, (_, m) => p(m)), clave: `${etiqueta}:ordenar` }
    }
    if (tipo === 'sino') {
      // «¿Este… va antes/después que este?» sobre los extremos, en un orden u otro
      const aPrimero = Math.random() < 0.5
      const [a, b] = aPrimero ? [0, ult] : [ult, 0]
      const verdad = antes === aPrimero
      return { ...base, forma: 'oyente', trozos: [...trozos, { texto: T.esteVa, luz: [p(a)] }], pregunta: T.vaQueEste(antes), luzPregunta: [p(b)], opciones: [T.si, T.no], tocables: [], correcta: verdad ? 0 : 1, clave: `${etiqueta}:sino` }
    }
    return { ...base, forma: 'oyente', pregunta: T.cualVa(antes), luzPregunta: [p(0), p(ult)], opciones: [], tocables: [p(0), p(ult)], correcta: p(antes ? 0 : ult), clave: `${etiqueta}:tocar` }
  })
}

// Ensayos del bloque según la etapa y el tipo de set
export function ensayosTemporales(etapa: EtapaTemporal, tipo: TipoSetTemporal, sims: string[], T: T_): EnsayoTemp[] {
  const n = tipo === 'probar' ? 8 : 12
  const uso: Uso = tipo === 'probar' ? 'probar' : 'ensenar'
  const puente = tipo === 'puente'
  switch (etapa) {
    case 'dos':
      return Array.from({ length: n }, (_, i) => aparecen(2, i, uso, T))
    case 'tres':
      return Array.from({ length: n }, (_, i) => aparecen(3, i, uso, T))
    case 'vinetas':
      return Array.from({ length: n }, (_, i) => vineta(i, uso, T))
    case 'mezcladas':
      return barajarTemp(Array.from({ length: n }, (_, i) => (i % 3 === 0 ? aparecen(2, i, uso, T) : i % 3 === 1 ? aparecen(3, i, uso, T) : vineta(i, uso, T))))
    case 'vinculo':
      return conSimbolos(2, n, sims, puente, T)
    case 'redes':
      return conSimbolos(3, n, sims, puente, T)
  }
}
