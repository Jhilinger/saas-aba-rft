// Ensayos de «Derivar Relaciones Espaciales» (ver espaciales-generada.ts). Funciones puras: la
// tableta las llama al empezar cada bloque. Los textos llegan de textos/index.ts.

import type { EstimuloPantalla } from './estimulo-pantalla'
import type { EtapaEspacial, TipoSetEspacial } from './espaciales-generada'
import type { Textos } from './textos'

type T_ = Textos['espaciales']
type Uso = 'ensenar' | 'probar'
export type Rel = 'encima' | 'debajo' | 'dentro' | 'fuera' | 'delante' | 'detras' | 'izquierda' | 'derecha'

// Escenas del banco (scripts/imagenes/escenas-conceptos.mjs): [objeto, artículo, referencia, artículo, uso, relaciones que faltan]
const ESCENAS: [string, string, string, string, Uso, Rel[]][] = [
  ['pelota', 'la', 'caja', 'la', 'ensenar', []],
  ['osito', 'el', 'cesta', 'la', 'ensenar', []],
  ['manzana', 'la', 'bol', 'el', 'ensenar', []],
  ['coche', 'el', 'cubo', 'el', 'ensenar', []],
  ['gato', 'el', 'caja-zapatos', 'la', 'probar', []],
  ['perro', 'el', 'caseta', 'la', 'probar', ['debajo']],
]
// Izquierda y derecha: dos objetos del banco juntos. [objeto, artículo, imagen, referencia, artículo, imagen, uso]
const LADO: [string, string, string, string, string, string, Uso][] = [
  ['pelota', 'la', 'objetos/pelota', 'coche', 'el', 'vehiculos/coche', 'ensenar'],
  ['manzana', 'la', 'alimentos/manzana', 'vaso', 'el', 'utensilios-de-cocina/vaso', 'ensenar'],
  ['gato', 'el', 'animales-de-granja/gato', 'perro', 'el', 'animales-de-granja/perro', 'ensenar'],
  ['peluche', 'el', 'objetos/peluche', 'silla', 'la', 'muebles/silla', 'ensenar'],
  ['helado', 'el', 'alimentos/helado', 'pan', 'el', 'alimentos/pan', 'probar'],
  ['pato', 'el', 'animales-de-granja/pato', 'vaca', 'la', 'animales-de-granja/vaca', 'probar'],
]
export const CONCEPTOS_ESPACIALES = [
  ...ESCENAS.flatMap(([o, , r, , , sin]) => (['encima', 'debajo', 'dentro', 'fuera', 'delante', 'detras'] as Rel[]).filter((x) => !sin.includes(x)).map((x) => `espaciales/${o}-${x}-${r}`)),
  ...LADO.flatMap(([, , a, , , b]) => [a, b]),
]

const PAR: Record<'encima' | 'dentro' | 'delante' | 'lados', [Rel, Rel]> = { encima: ['encima', 'debajo'], dentro: ['dentro', 'fuera'], delante: ['delante', 'detras'], lados: ['izquierda', 'derecha'] }
export const INVERSA: Record<Rel, Rel> = { encima: 'debajo', debajo: 'encima', dentro: 'fuera', fuera: 'dentro', delante: 'detras', detras: 'delante', izquierda: 'derecha', derecha: 'izquierda' }
// Desplazamiento de X respecto de Y cuando «X está <rel> de Y» (x a la derecha, y hacia abajo)
const DELTA: Partial<Record<Rel, [number, number]>> = { encima: [0, -1], debajo: [0, 1], izquierda: [-1, 0], derecha: [1, 0] }

export type ItemEsp = { pantalla: EstimuloPantalla }
export type TrozoEsp = { texto: string; luz: number[]; coloca?: { item: number; celda: number }[] }
export type CuadriculaEsp = { fijos: { item: number; celda: number }[]; responder: boolean; visible: boolean }
export type EnsayoEsp = {
  forma: 'oyente' | 'hablante'
  items: ItemEsp[]
  trozos: TrozoEsp[]
  pregunta: string
  luzPregunta: number[]
  opciones: string[]
  tocables: number[]
  // Índice de la opción, de la tarjeta o de la casilla (0–8) según el tipo de respuesta
  correcta: number
  cuadricula?: CuadriculaEsp
  esperada?: string
  clave: string
}

const al = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)]
export function barajarEsp<T>(lista: T[]): T[] {
  const c = [...lista]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const nombre = (n: string) => n.replace('caja-zapatos', 'caja de zapatos')
const de = (art: string, n: string) => (art === 'el' ? `del ${nombre(n)}` : `de ${art} ${nombre(n)}`)
const escena = (o: string, rel: Rel, r: string): EstimuloPantalla => ({ img: `espaciales/${o}-${rel}-${r}` })

// ----- Clave -----

type Pregunta = { pantallas: EstimuloPantalla[]; obj: string; artObj: string; ref: string; artRef: string; rel: Rel }

// Una escena (o pareja de imágenes) del par pedido con la relación indicada
function escenaDe(par: keyof typeof PAR, rel: Rel, uso: Uso): Pregunta {
  if (par === 'lados') {
    const [o, ao, io, r, ar, ir] = al(LADO.filter((l) => l[6] === uso))
    const izq: EstimuloPantalla = { par: [{ img: io }, { img: ir }] }
    const dch: EstimuloPantalla = { par: [{ img: ir }, { img: io }] }
    return { pantallas: rel === 'izquierda' ? [izq, dch] : [dch, izq], obj: o, artObj: ao, ref: r, artRef: ar, rel }
  }
  const [o, ao, r, ar] = al(ESCENAS.filter((e) => e[4] === uso && PAR[par].every((x) => !e[5].includes(x))))
  return { pantallas: [escena(o, rel, r), escena(o, INVERSA[rel], r)], obj: o, artObj: ao, ref: r, artRef: ar, rel }
}

// Tocar la escena: «Toca donde la pelota está encima de la caja»; uno de cada cuatro, de hablante
function tocarEscena(par: keyof typeof PAR, i: number, uso: Uso, T: T_): EnsayoEsp {
  const rel = PAR[par][i % 2]
  const p = escenaDe(par, rel, uso)
  if (i % 4 === 3) {
    return { forma: 'hablante', items: [{ pantalla: p.pantallas[0] }], trozos: [], pregunta: T.donde(p.artObj, nombre(p.obj)), luzPregunta: [], opciones: [], tocables: [], correcta: -1, esperada: cap(`${T.rel[rel]} ${de(p.artRef, p.ref)}`), clave: `${par}:${rel}:hablante` }
  }
  const correctaIzq = Math.random() < 0.5
  const items = (correctaIzq ? p.pantallas : [...p.pantallas].reverse()).map((pantalla) => ({ pantalla }))
  return { forma: 'oyente', items, trozos: [], pregunta: T.toca(p.artObj, nombre(p.obj), T.rel[rel], de(p.artRef, p.ref)), luzPregunta: [], opciones: [], tocables: [0, 1], correcta: correctaIzq ? 0 : 1, clave: `${par}:${rel}` }
}

// Decir la relación (May; Luke): una escena y «¿Dónde está la caja?» → «Debajo de la pelota»
function decirRelacion(par: keyof typeof PAR, i: number, uso: Uso, T: T_): EnsayoEsp {
  const rel = PAR[par][Math.floor(i / 2) % 2]
  const p = escenaDe(par, rel, uso)
  // Por la referencia solo cuando la inversa tiene sentido (no con dentro/fuera)
  const porRef = par !== 'dentro' && i % 2 === 1
  const [ao, o, ar, r, relDicha] = porRef ? [p.artRef, p.ref, p.artObj, p.obj, INVERSA[rel]] : [p.artObj, p.obj, p.artRef, p.ref, rel]
  const opciones = PAR[par].map((x) => cap(`${T.rel[x]} ${de(ar, r)}`))
  const correcta = PAR[par].indexOf(relDicha)
  const hablante = i % 4 >= 2
  return { forma: hablante ? 'hablante' : 'oyente', items: [{ pantalla: p.pantallas[0] }], trozos: [], pregunta: T.donde(ao, nombre(o)), luzPregunta: [], opciones: hablante ? [] : opciones, tocables: [], correcta, esperada: opciones[correcta], clave: `decir:${par}:${porRef ? 'referencia' : 'objeto'}` }
}

// ----- Con símbolos -----

type Dim = 'vertical' | 'frente' | 'lados'
const RELS: Record<Dim, [Rel, Rel]> = { vertical: ['encima', 'debajo'], frente: ['delante', 'detras'], lados: ['izquierda', 'derecha'] }
const sim = (s: string): ItemEsp => ({ pantalla: { sim: s } })
const celda = ([x, y]: [number, number]) => y * 3 + x
// Coordenadas de cada símbolo encajadas en la cuadrícula de 3 × 3
function encajar(pos: [number, number][]): [number, number][] {
  const mx = Math.min(...pos.map((p) => p[0]))
  const my = Math.min(...pos.map((p) => p[1]))
  const ax = Math.max(...pos.map((p) => p[0])) - mx
  const ay = Math.max(...pos.map((p) => p[1])) - my
  // Centrado cuando sobra sitio
  const ox = Math.floor((2 - ax) / 2) - mx
  const oy = Math.floor((2 - ay) / 2) - my
  return pos.map(([x, y]) => [x + ox, y + oy])
}
// Palabras de respuesta: las dos de la dimensión y las dos de otra, en orden fijo
function palabras(dim: Dim): Rel[] {
  const otra: Dim = dim === 'vertical' ? 'lados' : 'vertical'
  return dim === 'lados' ? [...RELS[otra], ...RELS[dim]] : [...RELS[dim], ...RELS[otra]]
}
// Función para la transformación: qué símbolo «gana» según la dimensión
function funcion(dim: Dim, T: T_): { pregunta: string; gana: Rel } {
  if (dim === 'vertical') return { pregunta: T.agua, gana: 'encima' }
  if (dim === 'frente') return { pregunta: T.frente, gana: 'delante' }
  return { pregunta: T.leer, gana: 'izquierda' }
}
// Dicho de una relación por trozos («Este… / …está encima de este.»), en un sentido u otro
function decir(x: number, y: number, rel: Rel, primero: boolean, T: T_, coloca?: TrozoEsp['coloca']): TrozoEsp[] {
  const [p, q, r] = Math.random() < 0.5 ? [x, y, rel] : [y, x, INVERSA[rel]]
  return [{ texto: primero ? T.este : T.yEste, luz: [p] }, { texto: T.relSim(T.rel[r]), luz: [q], coloca }]
}

// Vínculo: dos símbolos; «Este está encima de este» y se pregunta la inversa, se coloca o se transforma
function vinculo(n: number, sims: string[], puente: boolean, T: T_): EnsayoEsp[] {
  const dims: Dim[] = puente ? ['vertical', 'lados'] : ['vertical', 'frente', 'lados']
  return Array.from({ length: n }, (_, i) => {
    const dim = dims[i % dims.length]
    const rel = RELS[dim][Math.floor(i / dims.length) % 2]
    const [sa, sb] = barajarEsp(sims).slice(0, 2)
    // a está <rel> de b; posición en pantalla al azar (la fila no dice nada de la relación)
    const items = [sim(sa), sim(sb)]
    const conCuadricula = dim !== 'frente'
    const pos = conCuadricula ? encajar([[0, 0], [-(DELTA[rel]![0]), -(DELTA[rel]![1])]]) : null
    const coloca = puente && pos ? [{ item: 0, celda: celda(pos[0]) }, { item: 1, celda: celda(pos[1]) }] : undefined
    const trozos = decir(0, 1, rel, true, T, coloca)
    const tipo = conCuadricula ? (['inversa', 'colocar', 'funcion'] as const)[Math.floor(i / 3) % 3] : (['inversa', 'funcion'] as const)[i % 2]
    const cuadVisible = puente && conCuadricula
    if (tipo === 'colocar' && pos) {
      return { forma: 'oyente', items, trozos, pregunta: T.colocar, luzPregunta: [1], opciones: [], tocables: [], correcta: celda(pos[1]), cuadricula: { fijos: [{ item: 0, celda: celda(pos[0]) }], responder: true, visible: true }, clave: `colocar:${rel}` }
    }
    if (tipo === 'funcion') {
      const f = funcion(dim, T)
      // a gana si está en la posición que «gana»
      const correcta = rel === f.gana ? 0 : 1
      return { forma: 'oyente', items, trozos, pregunta: f.pregunta, luzPregunta: [0, 1], opciones: [], tocables: [0, 1], correcta, cuadricula: cuadVisible ? { fijos: [], responder: false, visible: true } : undefined, clave: `funcion:${rel}` }
    }
    const ops = palabras(dim)
    const correcta = ops.indexOf(INVERSA[rel])
    const hablante = i % 4 === 3 && !puente
    return {
      forma: hablante ? 'hablante' : 'oyente',
      items,
      trozos,
      pregunta: T.dondeEste,
      luzPregunta: [1],
      opciones: hablante ? [] : ops.map((r) => cap(T.rel[r])),
      tocables: [],
      correcta,
      esperada: cap(`${T.rel[INVERSA[rel]]} ${T.deEste}`),
      cuadricula: cuadVisible ? { fijos: [], responder: false, visible: true } : undefined,
      clave: `inversa:${rel}`,
    }
  })
}

// Redes: tres símbolos en una o dos dimensiones, o la red de cuatro de May
function redes(etapa: 'una' | 'dos' | 'cuatro', n: number, sims: string[], puente: boolean, T: T_): EnsayoEsp[] {
  return Array.from({ length: n }, (_, i) => {
    const k = etapa === 'cuatro' ? 4 : 3
    const elegidos = barajarEsp(sims).slice(0, k)
    // Relaciones encadenadas (a–b, b–c[, c–d]) y coordenadas resultantes
    let rels: Rel[]
    if (etapa === 'una') {
      const d = al(['vertical', 'lados'] as Dim[])
      const r = RELS[d][i % 2]
      rels = [r, r]
    } else if (etapa === 'dos') {
      const h = al(RELS.lados)
      const v = al(RELS.vertical)
      rels = i % 2 === 0 ? [h, v] : [v, h]
    } else {
      // May: A izq B, B encima C, C dcha D (con espejos para variar) → A encima D
      const espejoH = Math.random() < 0.5
      const espejoV = Math.random() < 0.5
      const h: Rel = espejoH ? 'derecha' : 'izquierda'
      const v: Rel = espejoV ? 'debajo' : 'encima'
      rels = [h, v, INVERSA[h]]
    }
    // a está rels[0] de b → b = a − delta
    const coords: [number, number][] = [[0, 0]]
    for (const r of rels) {
      const [x, y] = coords.at(-1)!
      coords.push([x - DELTA[r]![0], y - DELTA[r]![1]])
    }
    const pos = encajar(coords)
    // Orden en pantalla al azar: items[j] = símbolo del miembro orden[j]
    const orden = barajarEsp(Array.from({ length: k }, (_, j) => j))
    const items = orden.map((m) => sim(elegidos[m]))
    const p = (m: number) => orden.indexOf(m)
    const trozos: TrozoEsp[] = rels.flatMap((r, j) => decir(p(j), p(j + 1), r, j === 0, T, puente ? [{ item: p(j), celda: celda(pos[j]) }, { item: p(j + 1), celda: celda(pos[j + 1]) }] : undefined))
    const ult = k - 1
    const cuad = (responder: boolean, fijos: CuadriculaEsp['fijos']): CuadriculaEsp | undefined => (responder || puente ? { fijos, responder, visible: true } : undefined)
    const tipos = etapa === 'dos' ? (['arriba', 'izquierda', 'colocar'] as const) : (['palabra', 'arriba', 'colocar'] as const)
    const tipo = tipos[i % 3]
    const [ax, ay] = pos[0]
    const [cx, cy] = pos[ult]
    if (tipo === 'colocar') {
      return { forma: 'oyente', items, trozos, pregunta: T.colocar, luzPregunta: [p(ult)], opciones: [], tocables: [], correcta: celda(pos[ult]), cuadricula: { fijos: [{ item: p(0), celda: celda(pos[0]) }], responder: true, visible: true }, clave: `${etapa}:colocar` }
    }
    if (tipo === 'palabra') {
      // ¿Dónde está el primero respecto al último? (en una dimensión o en la red de cuatro hay una sola palabra)
      const relAC: Rel = ay < cy ? 'encima' : ay > cy ? 'debajo' : ax < cx ? 'izquierda' : 'derecha'
      const dim: Dim = relAC === 'encima' || relAC === 'debajo' ? 'vertical' : 'lados'
      const ops = palabras(dim)
      const hablante = i % 4 === 0 && !puente
      return {
        forma: hablante ? 'hablante' : 'oyente',
        items,
        trozos: [...trozos, { texto: T.dondeEsteRespecto, luz: [p(0)] }],
        pregunta: T.respectoAEste,
        luzPregunta: [p(ult)],
        opciones: hablante ? [] : ops.map((r) => cap(T.rel[r])),
        tocables: [],
        correcta: ops.indexOf(relAC),
        esperada: cap(`${T.rel[relAC]} ${T.deEste}`),
        cuadricula: cuad(false, []),
        clave: `${etapa}:palabra:${relAC}`,
      }
    }
    // Tocar el que está más arriba / más a la izquierda (o la función: el agua, leer)
    const vertical = tipo === 'arriba' ? ay !== cy : ax === cx
    const usarFuncion = i % 2 === 1
    const pregunta = vertical ? (usarFuncion ? T.agua : T.masArriba) : usarFuncion ? T.leer : T.masIzquierda
    const ganaPrimero = vertical ? ay < cy : ax < cx
    return { forma: 'oyente', items, trozos, pregunta, luzPregunta: [p(0), p(ult)], opciones: [], tocables: [p(0), p(ult)], correcta: ganaPrimero ? p(0) : p(ult), cuadricula: cuad(false, []), clave: `${etapa}:${vertical ? 'vertical' : 'lados'}${usarFuncion ? ':funcion' : ''}` }
  })
}

// Ensayos del bloque según la etapa y el tipo de set
export function ensayosEspaciales(etapa: EtapaEspacial, tipo: TipoSetEspacial, sims: string[], T: T_): EnsayoEsp[] {
  const n = tipo === 'probar' ? 8 : 12
  const uso: Uso = tipo === 'probar' ? 'probar' : 'ensenar'
  const puente = tipo === 'puente'
  switch (etapa) {
    case 'encima':
    case 'dentro':
    case 'delante':
    case 'lados':
      return barajarEsp(Array.from({ length: n }, (_, i) => tocarEscena(etapa, i, uso, T)))
    case 'decir':
      return barajarEsp(Array.from({ length: n }, (_, i) => decirRelacion((['encima', 'delante', 'lados', 'dentro'] as const)[i % 4], i, uso, T)))
    case 'mezcladas':
      return barajarEsp(Array.from({ length: n }, (_, i) => (i % 2 === 0 ? tocarEscena((['encima', 'dentro', 'delante', 'lados'] as const)[(i / 2) % 4], i, uso, T) : decirRelacion((['encima', 'delante', 'lados'] as const)[((i - 1) / 2) % 3], i, uso, T))))
    case 'vinculo':
      return vinculo(n, sims, puente, T)
    case 'una':
    case 'dos':
    case 'cuatro':
      return redes(etapa, n, sims, puente, T)
  }
}
