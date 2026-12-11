// Ensayos de «Derivar Relaciones de Distinción» (ver distincion-generada.ts). Funciones puras:
// la tableta las llama al empezar cada bloque. Los textos llegan de textos/index.ts.

import type { EstimuloPantalla } from './estimulo-pantalla'
import type { EtapaDistincion, TipoSetDistincion } from './distincion-generada'
import type { Textos } from './textos'

// Objetos de color conocido para el vínculo: el color se pregunta antes de usarlos
export type ConocidoColor = { concepto: string; nombre: string; color: string }
export const CONOCIDOS_COLOR: { ensenar: ConocidoColor[]; probar: ConocidoColor[] } = {
  ensenar: [
    { concepto: 'alimentos/fresa', nombre: 'la fresa', color: 'rojo' },
    { concepto: 'alimentos/platano', nombre: 'el plátano', color: 'amarillo' },
    { concepto: 'alimentos/lechuga', nombre: 'la lechuga', color: 'verde' },
    { concepto: 'alimentos/leche', nombre: 'la leche', color: 'blanco' },
    { concepto: 'animales-de-granja/cerdo', nombre: 'el cerdo', color: 'rosa' },
    { concepto: 'alimentos/chocolate', nombre: 'el chocolate', color: 'marrón' },
  ],
  probar: [
    { concepto: 'alimentos/naranja', nombre: 'la naranja', color: 'naranja' },
    { concepto: 'alimentos/limon', nombre: 'el limón', color: 'amarillo' },
    { concepto: 'plantas/trebol', nombre: 'el trébol', color: 'verde' },
    { concepto: 'animales-de-granja/oveja', nombre: 'la oveja', color: 'blanco' },
    { concepto: 'animales-salvajes/elefante', nombre: 'el elefante', color: 'gris' },
    { concepto: 'animales-de-granja/pollito', nombre: 'el pollito', color: 'amarillo' },
  ],
}
export const TODOS_CONOCIDOS = [...CONOCIDOS_COLOR.ensenar, ...CONOCIDOS_COLOR.probar]
export const conocidoDe = (concepto: string | null | undefined) => TODOS_CONOCIDOS.find((c) => c.concepto === concepto) ?? null
const COLORES_CONOCIDOS = ['rojo', 'amarillo', 'verde', 'blanco', 'rosa', 'marrón', 'naranja', 'gris', 'azul']

export type ItemDist = { pantalla: EstimuloPantalla; tapada?: boolean }
export type TrozoDist = { texto: string; luz: number[] }
export type EnsayoDist = {
  forma: 'oyente' | 'hablante'
  items: ItemDist[]
  trozos: TrozoDist[]
  pregunta: string
  luzPregunta: number[]
  // Respuesta con botones de texto (opciones) o tocando una de las tarjetas (tocables)
  opciones: string[]
  tocables: number[]
  correcta: number
  esperada?: string
  // Tarjetas boca abajo: se dan la vuelta al responder (en la enseñanza)
  revelar: boolean
  clave: string
}

// Una pareja conocido–símbolo del set de vínculo
export type ParVinculo = { conocido: ConocidoColor; sim: string }

type Dim = 'color' | 'forma' | 'tamano'
type Fig = { forma: string; color: number; tamano: number }
const FORMAS = { ensenar: ['circulo', 'cuadrado', 'triangulo', 'estrella', 'corazon', 'rombo'], probar: ['hexagono', 'pentagono', 'ovalo', 'cruz', 'semicirculo', 'rectangulo'] }
const COLORES = { ensenar: [0, 1, 2, 3], probar: [4, 5, 0, 1] }
const TAMANOS = [1, 0.55]

const al = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)]
const otro = <T,>(l: T[], x: T) => al(l.filter((y) => y !== x))
export function barajarDist<T>(lista: T[]): T[] {
  const c = [...lista]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}
const fig = (f: Fig): EstimuloPantalla => ({ fig: 'geometrica', s: f.forma, c: f.color, escala: f.tamano })
// Mitad «lo mismo» y mitad «diferente», barajados sin más de dos seguidos iguales
function alternos(n: number): boolean[] {
  for (let intento = 0; intento < 50; intento++) {
    const l = barajarDist(Array.from({ length: n }, (_, i) => i % 2 === 0))
    if (!l.some((x, i) => i >= 2 && x === l[i - 1] && x === l[i - 2])) return l
  }
  return Array.from({ length: n }, (_, i) => i % 2 === 0)
}

// Figura que coincide con «a» en las dimensiones indicadas y difiere en las demás
function figuraCon(a: Fig, iguales: Dim[], uso: 'ensenar' | 'probar'): Fig {
  return {
    forma: iguales.includes('forma') ? a.forma : otro(FORMAS[uso], a.forma),
    color: iguales.includes('color') ? a.color : otro(COLORES[uso], a.color),
    tamano: iguales.includes('tamano') ? a.tamano : otro(TAMANOS, a.tamano),
  }
}
const figuraAzar = (uso: 'ensenar' | 'probar'): Fig => ({ forma: al(FORMAS[uso]), color: al(COLORES[uso]), tamano: al(TAMANOS) })

// ----- Clave -----

function igualDiferente(n: number, uso: 'ensenar' | 'probar', T: Textos['distincion']): EnsayoDist[] {
  return alternos(n).map((igual) => {
    const a = figuraAzar(uso)
    const distinta = figuraCon(a, al([['forma'], ['color'], []] as Dim[][]), uso)
    const igualIzq = Math.random() < 0.5
    const items: ItemDist[] = [{ pantalla: fig(a) }, ...(igualIzq ? [a, distinta] : [distinta, a]).map((f) => ({ pantalla: fig(f) }))]
    const posIgual = igualIzq ? 1 : 2
    return { forma: 'oyente', items, trozos: [], pregunta: igual ? T.tocaIgual : T.tocaDiferente, luzPregunta: [0], opciones: [], tocables: [1, 2], correcta: igual ? posIgual : 3 - posIgual, revelar: false, clave: igual ? 'igual' : 'diferente' }
  })
}

function porDimension(n: number, uso: 'ensenar' | 'probar', mezcladas: boolean, T: Textos['distincion']): EnsayoDist[] {
  const dims: Dim[] = ['color', 'forma', 'tamano']
  // Sin mezclar: en tandas de cuatro de la misma dimensión; mezcladas: cambia cada ensayo
  const orden = barajarDist(dims)
  let anterior: Dim | null = null
  return alternos(n).map((igual, i) => {
    let dim: Dim = mezcladas ? al(dims) : orden[Math.floor(i / 4) % 3]
    if (mezcladas && dim === anterior) dim = dims[(dims.indexOf(dim) + 1) % 3]
    anterior = dim
    const a = figuraAzar(uso)
    // Contra el parecido global: si son iguales en la dimensión pedida, las otras casi
    // siempre difieren; si son diferentes, las otras casi siempre coinciden
    const otras = dims.filter((d) => d !== dim)
    let comunes = otras.filter(() => Math.random() < (igual ? 0.25 : 0.75))
    if (igual && comunes.length === otras.length) comunes = comunes.slice(1)
    const b = figuraCon(a, igual ? [dim, ...comunes] : comunes, uso)
    const D = T.dimensiones[dim]
    const hablante = i % 4 === 3
    return {
      forma: hablante ? 'hablante' : 'oyente',
      items: [{ pantalla: fig(a) }, { pantalla: fig(b) }],
      trozos: [],
      pregunta: D.pregunta,
      luzPregunta: [],
      opciones: hablante ? [] : [D.mismo, D.diferente],
      tocables: [],
      correcta: igual ? 0 : 1,
      esperada: igual ? D.mismo : D.diferente,
      revelar: false,
      clave: `${dim}:${igual ? 'igual' : 'diferente'}`,
    }
  })
}

// Valor de una figura en la dimensión, como se dice en la pregunta
const valorFig = (f: Fig, dim: 'color' | 'forma', T: Textos['distincion']) => (dim === 'color' ? T.colores[f.color] : T.formas[f.forma])
function relacionada(a: Fig, dim: 'color' | 'forma', mismo: boolean, uso: 'ensenar' | 'probar'): Fig {
  // La relación solo dice la dimensión pedida: lo demás, al azar
  const f = figuraAzar(uso)
  if (dim === 'color') f.color = mismo ? a.color : otro(COLORES[uso], a.color)
  else f.forma = mismo ? a.forma : otro(FORMAS[uso], a.forma)
  return f
}

// Una figura a la vista y otra boca abajo: «Debajo hay una figura de color diferente que esta»
function tapado(n: number, uso: 'ensenar' | 'probar', T: Textos['distincion']): EnsayoDist[] {
  return alternos(n).map((mismo, i) => {
    const dim: 'color' | 'forma' = i % 2 === 0 ? 'color' : 'forma'
    const a = figuraAzar(uso)
    const b = relacionada(a, dim, mismo, uso)
    // Se pregunta por el valor de la de arriba («¿es de color rojo?»): sí si es el mismo
    return {
      forma: 'oyente',
      items: [{ pantalla: fig(a) }, { pantalla: fig(b), tapada: true }],
      trozos: [
        { texto: T.debajoDeEsta, luz: [1] },
        { texto: T.hayUna(dim, mismo), luz: [0] },
      ],
      pregunta: T.preguntaFig(dim, valorFig(a, dim, T), 'debajo'),
      luzPregunta: [1],
      opciones: [T.si, T.no],
      tocables: [],
      correcta: mismo ? 0 : 1,
      revelar: true,
      clave: `${dim}:${mismo ? 'igual' : 'diferente'}`,
    }
  })
}

// Una a la vista y dos boca abajo, encadenadas; se pregunta por la de en medio o la última
function tresTarjetas(n: number, uso: 'ensenar' | 'probar', T: Textos['distincion']): EnsayoDist[] {
  const combinaciones: [boolean, boolean][] = [[true, true], [true, false], [false, true], [false, false]]
  return Array.from({ length: n }, (_, i) => {
    const dim: 'color' | 'forma' = Math.floor(i / 2) % 2 === 0 ? 'color' : 'forma'
    const [r1, r2] = combinaciones[i % 4]
    const a = figuraAzar(uso)
    const b = relacionada(a, dim, r1, uso)
    let c = relacionada(b, dim, r2, uso)
    // Dos distinciones: la última unas veces coincide con la primera y otras no (y nunca con la de en medio)
    if (!r1 && !r2) {
      const vale = (f: Fig) => (dim === 'color' ? f.color : f.forma)
      const usos = dim === 'color' ? COLORES[uso] : FORMAS[uso]
      const libres = (usos as (string | number)[]).filter((v) => v !== vale(a) && v !== vale(b))
      const v = Math.random() < 0.5 ? vale(a) : al(libres)
      c = dim === 'color' ? { ...c, color: v as number } : { ...c, forma: v as string }
    }
    const porUltima = i % 3 !== 2
    const correcta = porUltima ? (r1 && r2 ? 0 : !r1 && !r2 ? 2 : 1) : r1 ? 0 : 1
    return {
      forma: 'oyente',
      items: [{ pantalla: fig(a) }, { pantalla: fig(b), tapada: true }, { pantalla: fig(c), tapada: true }],
      trozos: [
        { texto: T.debajoDeEsta, luz: [1] },
        { texto: T.hayUna(dim, r1), luz: [0] },
        { texto: T.yDebajoDeEsta, luz: [2] },
        { texto: T.unaQueMedio(dim, r2), luz: [1] },
      ],
      pregunta: T.preguntaFig(dim, valorFig(a, dim, T), porUltima ? 'ultima' : 'medio'),
      luzPregunta: [porUltima ? 2 : 1],
      opciones: [T.si, T.no, T.noSeSabe],
      tocables: [],
      correcta,
      revelar: true,
      clave: `${r1 ? '=' : '≠'}${r2 ? '=' : '≠'}:${porUltima ? 'C' : 'B'}`,
    }
  })
}

// ----- Vínculo: conocido de color y símbolo -----

function vinculo(n: number, pares: ParVinculo[], T: Textos['distincion']): EnsayoDist[] {
  const tipos = ['mutuo', 'color', 'tamano'] as const
  return alternos(n).map((mismo, i) => {
    const { conocido, sim } = pares[i % pares.length]
    const tipo = tipos[Math.floor(i / 2) % 3]
    const hablante = i % 4 === 3 && tipo === 'mutuo'
    const conIzq = Math.random() < 0.5
    const items: ItemDist[] = conIzq ? [{ pantalla: { img: conocido.concepto } }, { pantalla: { sim } }] : [{ pantalla: { sim } }, { pantalla: { img: conocido.concepto } }]
    const pc = conIzq ? 0 : 1
    const ps = 1 - pc
    const trozos: TrozoDist[] = [
      { texto: T.este, luz: [ps] },
      { texto: T.relConocido(mismo, conocido.nombre), luz: [pc] },
    ]
    if (tipo === 'mutuo') {
      const D = T.dimensiones.color
      return { forma: hablante ? 'hablante' : 'oyente', items, trozos, pregunta: T.preguntaMutuo(conocido.nombre), luzPregunta: [pc, ps], opciones: hablante ? [] : [D.mismo, D.diferente], tocables: [], correcta: mismo ? 0 : 1, esperada: mismo ? D.mismo : D.diferente, revelar: false, clave: `mutuo:${mismo ? 'igual' : 'diferente'}` }
    }
    if (tipo === 'color') {
      // A veces se pregunta por el color del conocido y a veces por otro (con «lo mismo»,
      // otro color es «No»; con «diferente», otro color no se sabe)
      const propio = i % 3 !== 2
      const color = propio ? conocido.color : otro(COLORES_CONOCIDOS, conocido.color)
      const correcta = propio ? (mismo ? 0 : 1) : mismo ? 1 : 2
      return { forma: 'oyente', items, trozos, pregunta: T.preguntaColor(color), luzPregunta: [ps], opciones: [T.si, T.no, T.noSeSabe], tocables: [], correcta, revelar: false, clave: `transformacion:${mismo ? 'igual' : 'diferente'}:${propio ? 'propio' : 'otro'}` }
    }
    return { forma: 'oyente', items, trozos, pregunta: T.preguntaTamano(conocido.nombre), luzPregunta: [ps, pc], opciones: [T.si, T.no, T.noSeSabe], tocables: [], correcta: 2, revelar: false, clave: `no dicha:${mismo ? 'igual' : 'diferente'}` }
  })
}

// ----- Redes: tres símbolos -----

function redes(n: number, sims: string[], conIndeterminadas: boolean, T: Textos['distincion']): EnsayoDist[] {
  const det: [boolean, boolean][] = [[true, true], [true, false], [false, true]]
  return Array.from({ length: n }, (_, i) => {
    const [r1, r2] = conIndeterminadas && i % 2 === 0 ? [false, false] : det[Math.floor(i / (conIndeterminadas ? 2 : 1)) % 3]
    const elegidos = barajarDist(sims).slice(0, 3)
    // Posición en pantalla de A, B y C (al azar) y sentido en que se dice cada relación
    const pos = barajarDist([0, 1, 2])
    const [pa, pb, pc] = pos
    const items: ItemDist[] = [0, 1, 2].map((k) => ({ pantalla: { sim: elegidos[pos.indexOf(k)] } }))
    const dicho = (x: number, y: number, mismo: boolean, primero: boolean): TrozoDist[] => {
      const [p, q] = Math.random() < 0.5 ? [x, y] : [y, x]
      return [{ texto: primero ? T.este : T.yEste, luz: [p] }, { texto: T.relSimbolo(mismo), luz: [q] }]
    }
    const color = al(T.colores)
    const transformacion = Math.floor(i / 2) % 2 === 1
    const hablante = !transformacion && i % 4 === 0
    // Respuesta: = y = → igual; una distinta → diferente; dos distinciones → no se sabe
    const ac = r1 && r2 ? 0 : !r1 && !r2 ? 2 : 1
    const trozos = [...dicho(pa, pb, r1, true), ...dicho(pb, pc, r2, false), ...(transformacion ? [{ texto: T.esColor(color), luz: [pa] }] : [])]
    const respuestas = [T.si, T.no, T.noSeSabe]
    return {
      forma: hablante ? 'hablante' : 'oyente',
      items,
      trozos,
      pregunta: transformacion ? T.preguntaColor(color) : T.preguntaAC,
      luzPregunta: transformacion ? [pc] : [pa, pc],
      opciones: hablante ? [] : respuestas,
      tocables: [],
      correcta: ac,
      esperada: respuestas[ac],
      revelar: false,
      clave: `${r1 ? '=' : '≠'}${r2 ? '=' : '≠'}:${transformacion ? 'transformacion' : 'relacion'}`,
    }
  })
}

// Ensayos del bloque según la etapa y el tipo de set
export function ensayosDistincion(etapa: EtapaDistincion, tipo: TipoSetDistincion, datos: { pares: ParVinculo[]; sims: string[] }, T: Textos['distincion']): EnsayoDist[] {
  const n = tipo === 'probar' ? 8 : 12
  const uso = tipo === 'probar' ? 'probar' : 'ensenar'
  // Puente: con tarjetas boca abajo que se dan la vuelta (dos en el vínculo, tres en redes)
  if (tipo === 'puente') return etapa === 'vinculo' ? tapado(n, 'ensenar', T) : tresTarjetas(n, 'ensenar', T)
  switch (etapa) {
    case 'igual':
      return igualDiferente(n, uso, T)
    case 'dimension':
      return porDimension(n, uso, false, T)
    case 'mezcladas':
      return porDimension(n, uso, true, T)
    case 'tapado':
      return tapado(n, uso, T)
    case 'tres':
      return tresTarjetas(n, uso, T)
    case 'vinculo':
      return vinculo(n, datos.pares, T)
    case 'redes':
      return redes(n, datos.sims, false, T)
    case 'indeterminadas':
      return redes(n, datos.sims, true, T)
  }
}
