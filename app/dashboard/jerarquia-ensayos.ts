// Ensayos de «Derivar Relaciones Jerárquicas» (ver jerarquia-generada.ts). Funciones puras: la
// tableta las llama al empezar cada bloque. Los textos llegan de textos/index.ts.
// Cada ensayo pregunta por uno de los rasgos del patrón jerárquico (Villarroel, Luciano y Ruiz,
// 2024): de arriba abajo, de abajo arriba como «algunos, no todos», distinción entre ramas y la
// función dominante; y mezcla formas de respuesta (sí/no, tocar, «toca todo lo que es verdad»,
// «¿qué tienen en común?», «una parte… y otra…»), porque el sí/no solo enseña la forma del test
// (Budziszewska et al., 2022) y la forma de preguntar cambia lo que se deriva (manuscrito).

import type { EtapaJer, TipoSetJer } from './jerarquia-generada'
import { MUNDOS, PAREJAS_PROHIBIDAS, PROPS_INVENTADAS, REORGANIZAR, type Apartado, type Mundo, type Obj, type Prop, type Uso } from './jerarquia-banco'
import type { Textos } from './textos'

type T_ = Textos['jerarquia']

// Forma de la respuesta (los aciertos se dan también por forma al acabar el bloque)
export type FormaJer = 'sino' | 'toca' | 'todo' | 'comun' | 'parte' | 'mas' | 'hablante'

export type ItemJer =
  | { k: 'img'; img: string; marcas?: string[] }
  | { k: 'sim'; sim: string }
  | { k: 'hueco' }
  // Caja: con título (o con un símbolo de cabecera, `cabecera`), sus propiedades (cada una a la
  // vista desde el trozo `desde`) y lo que contiene
  | { k: 'caja'; titulo?: string; cabecera?: number; props: { txt: string; e?: string; desde?: number }[]; hijos: number[] }

export type TrozoJer = {
  texto: string
  luz: number[]
  // Segunda luz, un poco después y de otro color («Este… es de estos»)
  luz2?: number[]
  // Cambia lo que se ve (reorganizar: se quitan las cajas)
  raiz?: number[]
}

export type EnsayoJer = {
  forma: 'oyente' | 'hablante'
  formaResp: FormaJer
  items: ItemJer[]
  raiz: number[]
  trozos: TrozoJer[]
  pregunta: string
  luzPregunta: number[]
  luzPregunta2?: number[]
  // Tocar tarjetas: cualquiera de `correctas` vale (o todas, si `multi`)
  tocables: number[]
  correctas: number[]
  opciones: string[]
  correctasOpcion: number[]
  // «Toca todo»: se eligen varias y se pulsa «Ya está»
  multi?: boolean
  esperada?: string
  puente?: boolean
  clave: string
}

const al = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)]
export function barajarJer<T>(lista: T[]): T[] {
  const c = [...lista]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const mundosDe = (uso: Uso) => MUNDOS.filter((m) => m.uso === uso)
const prohibida = (a: string, b: string) => PAREJAS_PROHIBIDAS.some(([x, y]) => (x === a && y === b) || (x === b && y === a))

// Pregunta de sí o no
function sino(si: boolean, T: T_) {
  return { opciones: [T.si, T.no], correctasOpcion: [si ? 0 : 1], tocables: [] as number[], correctas: [] as number[], formaResp: 'sino' as FormaJer }
}
// Opciones barajadas con las correctas marcadas
function opcionesDe(correctas: string[], falsas: string[]) {
  const todas = barajarJer([...new Set([...correctas, ...falsas])])
  return { opciones: todas, correctasOpcion: correctas.map((c) => todas.indexOf(c)) }
}
const listaQue = (props: string[], T: T_) => T.sabe(props)

// Tipos de pregunta de cada etapa repartidos por el bloque: todos salen, en orden al azar
function repartir<K>(tipos: K[], n: number): K[] {
  const r: K[] = []
  while (r.length < n) r.push(...barajarJer(tipos))
  return barajarJer(r.slice(0, n))
}

// ----- Clave -----

// Objetos de un mundo: al menos uno de cada apartado (así lo propio de uno no es de todos)
function objetosMundo(m: Mundo, k: number): Obj[] {
  const [a, b] = m.aps
  const primero = [al(a.objs), al(b.objs)]
  const resto = barajarJer([...a.objs, ...b.objs].filter((x) => !primero.includes(x)))
  return barajarJer([...primero, ...resto].slice(0, k))
}

// Dos cajas que no se mezclan (Luciano et al., 2009: comida y juguetes): cada objeto entra con
// la marca de su caja y conserva lo suyo (Villarroel et al., 2024)
type TipoCajas = 'abajo' | 'distincion' | 'todos' | 'alguno' | 'todo' | 'cual' | 'hablante'
const TIPOS_CAJAS: TipoCajas[] = ['abajo', 'distincion', 'todos', 'alguno', 'todo', 'cual', 'hablante']
function cajas(tipo: TipoCajas, uso: Uso, T: T_): EnsayoJer {
  let A: Mundo, B: Mundo
  do {
    ;[A, B] = barajarJer(mundosDe(uso)).slice(0, 2)
  } while (prohibida(A.id, B.id))
  const objsA = objetosMundo(A, 3)
  const objsB = objetosMundo(B, 2)
  const items: ItemJer[] = [...objsA, ...objsB].map((x, j) => ({ k: 'img', img: x.img, marcas: [(j < objsA.length ? A : B).prop.e!] }))
  const ia = objsA.map((_, j) => j)
  const ib = objsB.map((_, j) => objsA.length + j)
  const cA = items.push({ k: 'caja', titulo: A.caja, props: [{ txt: cap(A.prop.p), e: A.prop.e }], hijos: ia }) - 1
  const cB = items.push({ k: 'caja', titulo: B.caja, props: [{ txt: cap(B.prop.p), e: B.prop.e }], hijos: ib }) - 1
  const raiz = barajarJer([cA, cB])
  const t0 = Math.floor(Math.random() * objsA.length)
  const o = objsA[t0]
  const io = ia[t0]
  const trozos: TrozoJer[] = raiz.map((c) => ({ texto: T.enEstaCaja((c === cA ? A : B).prop.s), luz: [c] }))
  const propio: TrozoJer = { texto: `${cap(o.n)} ${o.q.s}.`, luz: [io] }
  const base = { items, raiz, trozos, clave: `cajas:${tipo}` }
  const otroPropio = al(objsB).q.s
  switch (tipo) {
    case 'abajo':
      return { ...base, forma: 'oyente', pregunta: T.preg(o.n, A.prop.s), luzPregunta: [io], ...sino(true, T) }
    case 'distincion':
      return { ...base, forma: 'oyente', pregunta: T.preg(o.n, B.prop.s), luzPregunta: [io], ...sino(false, T) }
    case 'todos':
      return { ...base, forma: 'oyente', trozos: [...trozos, propio], pregunta: T.todoCaja(o.q.s), luzPregunta: [cA], ...sino(false, T) }
    case 'alguno':
      return { ...base, forma: 'oyente', trozos: [...trozos, propio], pregunta: T.algunaCaja(o.q.s), luzPregunta: [cA], ...sino(true, T) }
    case 'todo':
      return { ...base, forma: 'oyente', formaResp: 'todo', multi: true, trozos: [...trozos, propio], pregunta: T.tocaTodo(o.n), luzPregunta: [io], tocables: [], correctas: [], ...opcionesDe([A.prop.s, o.q.s], [B.prop.s, otroPropio]) }
    case 'cual':
      return { ...base, forma: 'oyente', formaResp: 'toca', pregunta: T.tocaAlgoQue(B.prop.s), luzPregunta: [], tocables: [...ia, ...ib], correctas: ib, opciones: [], correctasOpcion: [] }
    case 'hablante':
      return { ...base, forma: 'hablante', formaResp: 'hablante', trozos: [...trozos, propio], pregunta: T.queSabes(o.n), luzPregunta: [io], tocables: [], correctas: [], opciones: [], correctasOpcion: [], esperada: listaQue([A.prop.s, o.q.s], T) }
  }
}

// Caja con dos apartados (tres niveles), con la pregunta de la inclusión de clase de Luciano et
// al. (2009) y Ming et al. (2018): «¿Hay más frutas o más cosas de comer?»
type TipoAp = 'abajoCaja' | 'abajoAp' | 'distincion' | 'comun' | 'mas' | 'parte' | 'todos' | 'todo' | 'hablante'
const TIPOS_AP: TipoAp[] = ['abajoCaja', 'abajoAp', 'distincion', 'comun', 'mas', 'parte', 'todos', 'todo', 'hablante']
function apartados(tipo: TipoAp, uso: Uso, T: T_): EnsayoJer {
  const M = al(mundosDe(uso))
  // El apartado grande (S1) tiene más objetos que el otro: así la inclusión de clase es una prueba
  const [S1, S2] = M.aps[0].objs.length >= M.aps[1].objs.length ? M.aps : [M.aps[1], M.aps[0]]
  const n1 = Math.min(3, S1.objs.length)
  const n2 = Math.max(1, Math.min(n1 - 1, 2, S2.objs.length))
  const o1 = barajarJer(S1.objs).slice(0, n1)
  const o2 = barajarJer(S2.objs).slice(0, n2)
  const items: ItemJer[] = [...o1.map((x) => ({ k: 'img', img: x.img, marcas: [M.prop.e!, S1.prop.e!] }) as ItemJer), ...o2.map((x) => ({ k: 'img', img: x.img, marcas: [M.prop.e!, S2.prop.e!] }) as ItemJer)]
  const i1 = o1.map((_, j) => j)
  const i2 = o2.map((_, j) => n1 + j)
  const c1 = items.push({ k: 'caja', titulo: cap(S1.pl), props: [{ txt: cap(S1.prop.p), e: S1.prop.e }], hijos: i1 }) - 1
  const c2 = items.push({ k: 'caja', titulo: cap(S2.pl), props: [{ txt: cap(S2.prop.p), e: S2.prop.e }], hijos: i2 }) - 1
  const cM = items.push({ k: 'caja', titulo: M.caja, props: [{ txt: cap(M.prop.p), e: M.prop.e }], hijos: barajarJer([c1, c2]) }) - 1
  const raiz = [cM]
  const trozos: TrozoJer[] = [{ texto: T.enEstaCaja(M.prop.s), luz: [cM] }, ...barajarJer([[c1, S1], [c2, S2]] as [number, Apartado][]).map(([c, S]) => ({ texto: T.enEsteApartado(S.prop.s), luz: [c] }))]
  // El objeto de la pregunta, de uno u otro apartado
  const deUno = tipo === 'todos' || tipo === 'mas' ? true : Math.random() < 0.5
  const [S, Sx, os, ix, oxs, ixx] = deUno ? [S1, S2, o1, i1, o2, i2] : [S2, S1, o2, i2, o1, i1]
  const t0 = Math.floor(Math.random() * os.length)
  const o = os[t0]
  const io = ix[t0]
  const propio: TrozoJer = { texto: `${cap(o.n)} ${o.q.s}.`, luz: [io] }
  const base = { items, raiz, trozos, clave: `apartados:${tipo}` }
  switch (tipo) {
    case 'abajoCaja':
      return { ...base, forma: 'oyente', pregunta: T.preg(o.n, M.prop.s), luzPregunta: [io], ...sino(true, T) }
    case 'abajoAp':
      return { ...base, forma: 'oyente', pregunta: T.preg(o.n, S.prop.s), luzPregunta: [io], ...sino(true, T) }
    case 'distincion':
      return { ...base, forma: 'oyente', pregunta: T.preg(o.n, Sx.prop.s), luzPregunta: [io], ...sino(false, T) }
    case 'comun': {
      const k = Math.floor(Math.random() * oxs.length)
      return { ...base, forma: 'oyente', formaResp: 'comun', pregunta: T.enComun(o.n, oxs[k].n), luzPregunta: [io, ixx[k]], tocables: [], correctas: [], ...opcionesDe([M.prop.p], [S.prop.p, Sx.prop.p, o.q.p]) }
    }
    case 'mas':
      return { ...base, forma: 'oyente', formaResp: 'mas', pregunta: T.masQue(S1.pl, M.pl), luzPregunta: [], tocables: [], correctas: [], opciones: [T.mas(S1.pl), T.mas(M.pl)], correctasOpcion: [1] }
    case 'parte':
      return { ...base, forma: 'oyente', formaResp: 'parte', pregunta: T.verdadCaja, luzPregunta: [cM], tocables: [], correctas: [], ...opcionesDe([T.unaParte(S1.prop.s, S2.prop.s)], [T.todo(S1.prop.s), T.todo(S2.prop.s)]) }
    case 'todos':
      return { ...base, forma: 'oyente', trozos: [...trozos, propio], pregunta: T.todoCaja(o.q.s), luzPregunta: [cM], ...sino(false, T) }
    case 'todo':
      return { ...base, forma: 'oyente', formaResp: 'todo', multi: true, trozos: [...trozos, propio], pregunta: T.tocaTodo(o.n), luzPregunta: [io], tocables: [], correctas: [], ...opcionesDe([M.prop.s, S.prop.s, o.q.s], [Sx.prop.s]) }
    case 'hablante':
      return { ...base, forma: 'hablante', formaResp: 'hablante', trozos: [...trozos, propio], pregunta: T.queSabes(o.n), luzPregunta: [io], tocables: [], correctas: [], opciones: [], correctasOpcion: [], esperada: listaQue([M.prop.s, S.prop.s, o.q.s], T) }
  }
}

// Reorganizar: los mismos objetos juntos por un criterio y después por otro
type TipoReorg = 'todos' | 'comunNuevo' | 'comunAntes' | 'van' | 'hablante'
const TIPOS_REORG: TipoReorg[] = ['todos', 'comunNuevo', 'comunAntes', 'van', 'hablante']
function reorganizar(tipo: TipoReorg, uso: Uso, T: T_): EnsayoJer {
  const R = al(REORGANIZAR.filter((r) => r.uso === uso))
  // Primero un criterio y después el otro, al azar
  const [X, gX, Y, gY] = Math.random() < 0.5 ? [R.a, R.ga, R.b, R.gb] : [R.b, R.gb, R.a, R.ga]
  const items: ItemJer[] = R.objs.map((x) => ({ k: 'img', img: x.img }))
  const cX1 = items.push({ k: 'caja', props: [{ txt: cap(X[0].p), e: X[0].e }], hijos: gX[0] }) - 1
  const cX2 = items.push({ k: 'caja', props: [{ txt: cap(X[1].p), e: X[1].e }], hijos: gX[1] }) - 1
  const sueltos = barajarJer([0, 1, 2, 3])
  // El grupo nuevo que se pregunta: uno u otro
  const yi = Math.random() < 0.5 ? 0 : 1
  const Yp = Y[yi]
  const trozos: TrozoJer[] = [
    { texto: T.juntos(X[0].p), luz: [cX1] },
    { texto: T.yJuntos(X[1].p), luz: [cX2] },
    { texto: T.ahoraJuntamos(Yp.p), luz: [], raiz: sueltos },
  ]
  const raiz = barajarJer([cX1, cX2])
  const base = { items, raiz, trozos, clave: `reorganizar:${tipo}` }
  const n = (k: number) => R.objs[k].n
  const props = [X[0].p, X[1].p, Y[0].p, Y[1].p]
  switch (tipo) {
    case 'todos':
      return { ...base, forma: 'oyente', formaResp: 'todo', multi: true, pregunta: T.tocaTodos(Yp.p), luzPregunta: [], tocables: [0, 1, 2, 3], correctas: gY[yi], opciones: [], correctasOpcion: [] }
    case 'comunNuevo': {
      const [a, b] = gY[yi]
      return { ...base, forma: 'oyente', formaResp: 'comun', pregunta: T.enComun(n(a), n(b)), luzPregunta: [a, b], tocables: [], correctas: [], ...opcionesDe([Yp.p], props.filter((p) => p !== Yp.p)) }
    }
    case 'comunAntes': {
      const xi = Math.random() < 0.5 ? 0 : 1
      const [a, b] = gX[xi]
      return { ...base, forma: 'oyente', formaResp: 'comun', pregunta: T.enComun(n(a), n(b)), luzPregunta: [a, b], tocables: [], correctas: [], ...opcionesDe([X[xi].p], props.filter((p) => p !== X[xi].p)) }
    }
    case 'van': {
      const juntos = Math.random() < 0.5
      const [a, b] = juntos ? gY[yi] : [gY[yi][Math.floor(Math.random() * 2)], gY[1 - yi][Math.floor(Math.random() * 2)]]
      return { ...base, forma: 'oyente', pregunta: T.vanJuntos(n(a), n(b)), luzPregunta: [a, b], ...sino(juntos, T) }
    }
    case 'hablante': {
      const [a, b] = gY[yi]
      return { ...base, forma: 'hablante', formaResp: 'hablante', pregunta: T.enQueSeParecen(n(a), n(b)), luzPregunta: [a, b], tocables: [], correctas: [], opciones: [], correctasOpcion: [], esperada: T.enQue(Yp.p) }
    }
  }
}

// ----- Con símbolos -----

const art = (S: Apartado) => (S.f ? 'las' : 'los')

// Vínculo: dos símbolos, cada uno de un apartado de un mundo conocido (el del bloque, que la
// tableta comprueba antes). La mitad de las veces el primero entra por coordinación: «está en el
// mismo grupo que la manzana» (Luciano et al., 2009). La relación se dice en un solo sentido
type TipoVinc = 'cual' | 'abajoCaja' | 'abajoAp' | 'distincion' | 'todos' | 'alguno' | 'comun' | 'todo' | 'hablante'
const TIPOS_VINC: TipoVinc[] = ['cual', 'abajoCaja', 'abajoAp', 'distincion', 'todos', 'alguno', 'comun', 'todo', 'hablante']
function vinculo(tipo: TipoVinc, M: Mundo, sims: string[], coord: boolean, puente: boolean, T: T_): EnsayoJer {
  const [S1, S2] = barajarJer([...M.aps])
  const [s0, s1] = barajarJer(sims).slice(0, 2)
  const k1 = al(S1.objs)
  const k2 = al(S2.objs)
  const q = al(PROPS_INVENTADAS)
  const otra = al(PROPS_INVENTADAS.filter((p) => p !== q))
  // 0 y 1: símbolos; 2 y 3: un objeto conocido de cada apartado
  const items: ItemJer[] = [{ k: 'sim', sim: s0 }, { k: 'sim', sim: s1 }, { k: 'img', img: k1.img }, { k: 'img', img: k2.img }]
  let raiz = [0, 1, 2, 3]
  if (puente) {
    const c1 = items.push({ k: 'caja', titulo: cap(S1.pl), props: [{ txt: cap(S1.prop.p) }], hijos: [0, 2] }) - 1
    const c2 = items.push({ k: 'caja', titulo: cap(S2.pl), props: [{ txt: cap(S2.prop.p) }], hijos: [1, 3] }) - 1
    raiz = [items.push({ k: 'caja', titulo: M.caja, props: [{ txt: cap(M.prop.p) }], hijos: [c1, c2] }) - 1]
  }
  const rel0: TrozoJer = coord ? { texto: T.esteMismoGrupo(k1.n), luz: [0], luz2: [2] } : { texto: T.esteEs(S1.sing), luz: [0] }
  const rel1: TrozoJer = { texto: T.yEsteEs(S2.sing), luz: [1] }
  const trozos = [rel0, rel1]
  const propio: TrozoJer = { texto: T.esteProp(q.s), luz: [0] }
  const base = { items, raiz, trozos, puente, clave: `vinculo:${coord ? 'coordinacion' : 'esUn'}:${tipo}` }
  const todos = S1.f ? T.todas : T.todos
  const alguno = S1.f ? T.alguna : T.alguno
  switch (tipo) {
    case 'cual':
      return { ...base, forma: 'oyente', formaResp: 'toca', pregunta: T.cualEs(S1.sing), luzPregunta: [], tocables: [0, 1], correctas: [0], opciones: [], correctasOpcion: [] }
    case 'abajoCaja':
      return { ...base, forma: 'oyente', pregunta: T.pregEste(M.prop.s), luzPregunta: [0], ...sino(true, T) }
    case 'abajoAp':
      return { ...base, forma: 'oyente', pregunta: T.pregEste(S1.prop.s), luzPregunta: [0], ...sino(true, T) }
    case 'distincion':
      return { ...base, forma: 'oyente', pregunta: T.pregEste(S2.prop.s), luzPregunta: [0], ...sino(false, T) }
    case 'todos':
      return { ...base, forma: 'oyente', trozos: [...trozos, propio], pregunta: `¿${todos} ${art(S1)} ${S1.pl} ${q.p}?`, luzPregunta: [], ...sino(false, T) }
    case 'alguno':
      return { ...base, forma: 'oyente', trozos: [...trozos, propio], pregunta: `¿${alguno} ${art(S1)} ${S1.pl} ${q.s}?`, luzPregunta: [], ...sino(true, T) }
    case 'comun':
      return { ...base, forma: 'oyente', formaResp: 'comun', trozos: [...trozos, propio], pregunta: T.enComunEste(k2.n), luzPregunta: [0, 3], tocables: [], correctas: [], ...opcionesDe([M.prop.p], [S1.prop.p, S2.prop.p, q.p]) }
    case 'todo':
      return { ...base, forma: 'oyente', formaResp: 'todo', multi: true, trozos: [...trozos, propio], pregunta: T.tocaTodoEste, luzPregunta: [0], tocables: [], correctas: [], ...opcionesDe([M.prop.s, S1.prop.s, q.s], [S2.prop.s, otra.s]) }
    case 'hablante':
      return { ...base, forma: 'hablante', formaResp: 'hablante', trozos: [...trozos, propio], pregunta: T.queSabesEste, luzPregunta: [0], tocables: [], correctas: [], opciones: [], correctasOpcion: [], esperada: listaQue([M.prop.s, S1.prop.s, q.s], T) }
  }
}

// Redes: cinco símbolos en tres niveles y dos ramas (X; B1 y B2 son de X; D1 es de B1 y D2 de
// B2), con una función inventada en cada nodo, como los Nurvani del manuscrito. Las relaciones se
// dicen hacia arriba («este es de estos») y nunca al revés (Gil et al., 2014)
type TipoRed = 'incl' | 'distincion' | 'abajo' | 'abajoB' | 'ramas' | 'todos' | 'alguno' | 'comun' | 'parte' | 'todo' | 'hablante'
const TIPOS_RED: TipoRed[] = ['incl', 'distincion', 'abajo', 'abajoB', 'ramas', 'todos', 'alguno', 'comun', 'parte', 'todo', 'hablante']
// Estructura de la red en cajas (puente y completar): X contiene B1 y B2, que contienen D1 y D2
function cajasRed(items: ItemJer[], pos: number[], props: (Prop | null)[], desde: number[], huecos?: Record<number, number>) {
  const hoja = (n: number) => huecos?.[n] ?? pos[n]
  const cabe = (n: number) => huecos?.[n] ?? pos[n]
  const caja = (n: number, hijos: number[]) => items.push({ k: 'caja', cabecera: cabe(n), props: props[n] ? [{ txt: cap(props[n]!.p), desde: desde[n] }] : [], hijos }) - 1
  const b1 = caja(1, [hoja(3)])
  const b2 = caja(2, [hoja(4)])
  return caja(0, [b1, b2])
}

function red(tipo: TipoRed, sims: string[], puente: boolean, T: T_): EnsayoJer {
  // n: 0 = X, 1 = B1, 2 = B2, 3 = D1, 4 = D2; pos[n] = item en pantalla
  const elegidos = barajarJer(sims).slice(0, 5)
  const orden = barajarJer([0, 1, 2, 3, 4])
  const items: ItemJer[] = orden.map((n) => ({ k: 'sim', sim: elegidos[n] }))
  const pos = [0, 1, 2, 3, 4].map((n) => orden.indexOf(n))
  // Las dos ramas se intercambian al azar: lo que se pregunta de D1 vale igual para D2
  const P = barajarJer(PROPS_INVENTADAS).slice(0, 5)
  const [X, B1, B2, D1, D2] = pos
  const rels: TrozoJer[] = barajarJer([
    [B1, X, false],
    [B2, X, false],
    [D1, B1, true],
    [D2, B2, true],
  ] as [number, number, boolean][]).map(([a, b, uno]) => ({ texto: uno ? T.esteEsDeEstos : T.estosSonDeEstos, luz: [a], luz2: [b] }))
  // Funciones que se dicen en cada tipo (n de nodo)
  const dichas: Record<TipoRed, number[]> = {
    incl: [],
    distincion: [],
    abajo: [0, 2],
    abajoB: [1, 2],
    ramas: [1, 2],
    todos: [0, 3],
    alguno: [0, 3],
    comun: [0, 1, 2],
    parte: [1, 2],
    todo: [0, 1, 2, 3, 4],
    hablante: [0, 1, 3],
  }
  const funciones: TrozoJer[] = dichas[tipo].map((n) => ({ texto: n >= 3 ? T.esteProp(P[n].s) : T.estosProp(P[n].p), luz: [pos[n]] }))
  const trozos = [...rels, ...funciones]
  let raiz = barajarJer([0, 1, 2, 3, 4])
  if (puente) {
    // Cada propiedad se ve en su caja desde que se dice
    const desde = [0, 1, 2, 3, 4].map((n) => {
      const k = dichas[tipo].indexOf(n)
      return k < 0 ? 999 : rels.length + k
    })
    raiz = [cajasRed(items, pos, P.map((p, n) => (n < 3 ? p : null)), desde)]
  }
  const base = { items, raiz, trozos, puente, clave: `redes:${tipo}` }
  const sinOp = { tocables: [] as number[], correctas: [] as number[] }
  switch (tipo) {
    case 'incl':
      return { ...base, forma: 'oyente', pregunta: T.esEsteDeEstos, luzPregunta: [D1], luzPregunta2: [X], ...sino(true, T) }
    case 'distincion':
      return { ...base, forma: 'oyente', pregunta: T.esEsteDeEstos, luzPregunta: [D1], luzPregunta2: [B2], ...sino(false, T) }
    case 'abajo':
      return { ...base, forma: 'oyente', pregunta: T.pregEste(P[0].s), luzPregunta: [D2], ...sino(true, T) }
    case 'abajoB':
      return { ...base, forma: 'oyente', pregunta: T.pregEste(P[1].s), luzPregunta: [D1], ...sino(true, T) }
    case 'ramas':
      return { ...base, forma: 'oyente', pregunta: T.pregEste(P[1].s), luzPregunta: [D2], ...sino(false, T) }
    case 'todos':
      return { ...base, forma: 'oyente', pregunta: T.todosEstos(P[3].p), luzPregunta: [X], ...sino(false, T) }
    case 'alguno':
      return { ...base, forma: 'oyente', pregunta: T.algunoEstos(P[3].s), luzPregunta: [X], ...sino(true, T) }
    case 'comun':
      return { ...base, forma: 'oyente', formaResp: 'comun', pregunta: T.enComunEstos, luzPregunta: [D1, D2], ...sinOp, ...opcionesDe([P[0].p], [P[1].p, P[2].p]) }
    case 'parte':
      return { ...base, forma: 'oyente', formaResp: 'parte', pregunta: T.verdadEstos, luzPregunta: [X], ...sinOp, ...opcionesDe([T.unaParte(P[1].s, P[2].s)], [T.todos2(P[1].p), T.todos2(P[2].p)]) }
    case 'todo':
      return { ...base, forma: 'oyente', formaResp: 'todo', multi: true, pregunta: T.tocaTodoEste, luzPregunta: [D1], ...sinOp, ...opcionesDe([P[0].s, P[1].s, P[3].s], [P[2].s, P[4].s]) }
    case 'hablante':
      return { ...base, forma: 'hablante', formaResp: 'hablante', pregunta: T.queSabesEste, luzPregunta: [D1], ...sinOp, opciones: [], correctasOpcion: [], esperada: listaQue([P[0].s, P[1].s, P[3].s], T) }
  }
}

// Opcional: completar la red. Se ve la red en cajas con dos huecos y, abajo, los dos símbolos que
// faltan; tras oír las relaciones, el alumno pone cada uno en su sitio (Luciano et al., 2009)
function completar(sims: string[], T: T_): EnsayoJer {
  const elegidos = barajarJer(sims).slice(0, 5)
  const items: ItemJer[] = elegidos.map((s) => ({ k: 'sim', sim: s }))
  const pos = [0, 1, 2, 3, 4]
  // Faltan dos de B1, B2, D1, D2 (X siempre está)
  const faltan = barajarJer([1, 2, 3, 4]).slice(0, 2)
  const huecos: Record<number, number> = {}
  for (const n of faltan) huecos[n] = items.push({ k: 'hueco' }) - 1
  const caja = cajasRed(items, pos, [null, null, null, null, null], [])
  const rels: TrozoJer[] = barajarJer([
    [1, 0, false],
    [2, 0, false],
    [3, 1, true],
    [4, 2, true],
  ] as [number, number, boolean][]).map(([a, b, uno]) => ({ texto: uno ? T.esteEsDeEstos : T.estosSonDeEstos, luz: [a], luz2: [b] }))
  // Los huecos se dibujan en lugar del símbolo que falta
  const sustituir = (it: ItemJer): ItemJer => (it.k === 'caja' ? { ...it, cabecera: it.cabecera !== undefined && huecos[it.cabecera] !== undefined ? huecos[it.cabecera] : it.cabecera, hijos: it.hijos.map((h) => huecos[h] ?? h) } : it)
  const final = items.map(sustituir)
  const pregunta = faltan[0]
  return {
    forma: 'oyente',
    formaResp: 'toca',
    items: final,
    raiz: [caja, ...barajarJer(faltan)],
    trozos: rels,
    pregunta: T.cualVaAqui,
    luzPregunta: [huecos[pregunta]],
    tocables: faltan,
    correctas: [pregunta],
    opciones: [],
    correctasOpcion: [],
    clave: 'completar:hueco',
  }
}

// Mundo para el vínculo de un bloque (la tableta comprueba que lo conoce antes de empezar)
export const mundosVinculo = (tipo: TipoSetJer) => mundosDe(tipo === 'probar' ? 'probar' : 'ensenar')

// Ensayos del bloque según la etapa y el tipo de set
export function ensayosJerarquia(etapa: EtapaJer, tipo: TipoSetJer, sims: string[], T: T_, mundo?: Mundo): EnsayoJer[] {
  const n = tipo === 'probar' ? 8 : 12
  const uso: Uso = tipo === 'probar' ? 'probar' : 'ensenar'
  const puente = tipo === 'puente'
  switch (etapa) {
    case 'cajas':
      return repartir(TIPOS_CAJAS, n).map((t) => cajas(t, uso, T))
    case 'apartados':
      return repartir(TIPOS_AP, n).map((t) => apartados(t, uso, T))
    case 'reorganizar':
      return repartir(TIPOS_REORG, n).map((t) => reorganizar(t, uso, T))
    case 'mezcladas':
      return barajarJer([
        ...repartir(TIPOS_CAJAS, Math.ceil(n / 3)).map((t) => cajas(t, uso, T)),
        ...repartir(TIPOS_AP, Math.ceil(n / 3)).map((t) => apartados(t, uso, T)),
        ...repartir(TIPOS_REORG, n - 2 * Math.ceil(n / 3)).map((t) => reorganizar(t, uso, T)),
      ])
    case 'vinculo': {
      const M = mundo ?? al(mundosDe(uso))
      const coords = barajarJer(Array.from({ length: n }, (_, i) => i % 2 === 0))
      return repartir(TIPOS_VINC, n).map((t, i) => vinculo(t, M, sims, coords[i], puente, T))
    }
    case 'redes':
      return repartir(TIPOS_RED, n).map((t) => red(t, sims, puente, T))
    case 'completar':
      return Array.from({ length: n }, () => completar(sims, T))
  }
}
