// «Generalizar al lenguaje»: última fase de los programas por marco (idea del usuario,
// 2026-12-15; diseño acordado el 2026-12-16). Piloto en «Derivar Relaciones de Coordinación»:
// se abre al derivar las redes. El terapeuta lee una historia corta con dos redes, cada una con
// su función (Cfunc), y una relación dicha con palabras (Crel); el alumno responde con la
// función derivada (hablando, u opciones si se activan). Reglas para que no haya atajos:
//   - Siempre dos redes con funciones distintas: repetir la función oída no basta.
//   - La respuesta correcta se reparte entre las dos redes; varía quién lleva la función (el
//     primero, el del medio o el último) y la posición en la frase: mutuo y combinatorio.
//   - Controles: preguntar por la otra red y por alguien sin relación («No se sabe»).
//   - Lo que el alumno sabe del mundo no decide ni contradice la respuesta: los que reciben la
//     función por la relación son inventados o neutros; lo real solo da la función.
// Tres niveles en orden: 1) personas y cosas inventadas con la función dicha; 2) cosas
// inventadas que se parecen a algo real (la función la pone lo que sabe del referente);
// 3) sitios y cosas neutras con preguntas de acción («¿Qué te pondrías?»).
// Cada nivel: test sin refuerzo («Lenguaje NN · probar k»); si no lo supera, enseñanza con
// otros ejemplos («Lenguaje NN · enseñar k») y otro test. Los ensayos los genera la tableta.

import { leerSecuencia } from './secuencia-rft'
import type { Json } from '@/database.types'

export const NIVELES_LENGUAJE = [1, 2, 3] as const
export type NivelLenguaje = (typeof NIVELES_LENGUAJE)[number]
export type RolLenguaje = 'probar' | 'enseñar'

export const nombreLenguaje = (n: number, rol: RolLenguaje, nivel: NivelLenguaje) => `Lenguaje ${String(n).padStart(2, '0')} · ${rol} ${nivel}`
const RE = /^Lenguaje (\d+) · (probar|enseñar) ([123])$/
export function leerLenguaje(grupo: string): { n: number; rol: RolLenguaje; nivel: NivelLenguaje } | null {
  const m = RE.exec(grupo)
  return m ? { n: Number(m[1]), rol: m[2] as RolLenguaje, nivel: Number(m[3]) as NivelLenguaje } : null
}
export const esGrupoLenguaje = (grupo: string) => leerLenguaje(grupo) !== null
export function usaLenguajeGenerado(secuencia: Json | null | undefined) {
  return leerSecuencia(secuencia).some((p) => p.grupo?.startsWith('Lenguaje *'))
}
export const faseRolLenguaje = (rol: RolLenguaje) => (rol === 'probar' ? 'generalizacion' : 'entrenamiento')

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean }

export function estadoLenguaje(grupos: string[], dominio: Dominio[]) {
  const sets = [...new Set(grupos)]
    .flatMap((g) => {
      const s = leerLenguaje(g)
      if (!s) return []
      const fila = dominio.find((d) => d.grupo === g && d.fase === faseRolLenguaje(s.rol) && d.posicion_origen === 'A' && d.posicion_destino === 'B')
      const resultado = s.rol === 'probar' ? (!fila ? 'pendiente' : fila.dominado ? 'superado' : 'fallado') : fila?.dominado ? 'aprendido' : 'pendiente'
      return [{ grupo: g, ...s, resultado: resultado as 'pendiente' | 'superado' | 'fallado' | 'aprendido' }]
    })
    .sort((a, b) => a.n - b.n)
  const hechos = NIVELES_LENGUAJE.filter((k) => sets.some((s) => s.nivel === k && s.rol === 'probar' && s.resultado === 'superado'))
  const nivelActual = NIVELES_LENGUAJE.find((k) => !hechos.includes(k)) ?? null
  const delNivel = sets.filter((s) => s.nivel === nivelActual)
  const ultimo = delNivel.at(-1)
  const actual = ultimo && ultimo.resultado === 'pendiente' ? ultimo : null
  let crear: { rol: RolLenguaje; nivel: NivelLenguaje } | null = null
  if (nivelActual && !actual) crear = { rol: ultimo?.resultado === 'fallado' ? 'enseñar' : 'probar', nivel: nivelActual }
  return { sets, hechos, nivelActual, actual, crear, terminado: !nivelActual, siguienteN: (sets.at(-1)?.n ?? 0) + 1 }
}

// ----- Historias de coordinación (lógica pura) -----
export const TIPOS_PREGUNTA = ['mutuo', 'combinatorio', 'otra red', 'no se sabe', 'dicha'] as const
export type TipoPregunta = (typeof TIPOS_PREGUNTA)[number]
export type EnsayoLenguaje = {
  // Se lee la historia antes de la primera pregunta (las demás preguntas son sobre la misma)
  historia: string
  nueva: boolean
  pregunta: string
  respuesta: string
  opciones: string[]
  tipo: TipoPregunta
  nivel: NivelLenguaje
  clase: 'personas' | 'inventadas' | 'parecidas' | 'sitios' | 'neutras'
  // Para enseñar: por qué es esa la respuesta
  porque: string
}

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
const NO_SE_SABE = 'No se sabe'

// Dos redes: A (dos o tres miembros, en cadena) y B (dos). Quién lleva la función en cada una
// y por quién se pregunta: siempre alguien que la recibe por la relación
type Red = { miembros: string[]; portador: number }
// En las cadenas de tres, la función va casi siempre en un extremo, para que haya preguntas
// combinatorias (del otro extremo)
const portadorDe = (n: number) => (n === 3 ? (Math.random() < 0.8 ? azar([0, 2]) : 1) : Math.floor(Math.random() * n))
function redes(nA: string[], nB: string[]): { A: Red; B: Red } {
  return { A: { miembros: nA, portador: portadorDe(nA.length) }, B: { miembros: nB, portador: portadorDe(nB.length) } }
}
const relaciones = (r: Red, es: (x: string, y: string) => string) =>
  r.miembros.slice(1).map((m, i) => (Math.random() < 0.5 ? es(r.miembros[i], m) : es(m, r.miembros[i])))
const objetivo = (r: Red) => {
  const otros = r.miembros.map((_, i) => i).filter((i) => i !== r.portador)
  // Con la función en un extremo de una cadena de tres, el otro extremo más a menudo
  const lejos = otros.filter((i) => Math.abs(i - r.portador) > 1)
  const i = lejos.length && Math.random() < 0.65 ? lejos[0] : azar(otros)
  return { i, tipo: (Math.abs(i - r.portador) > 1 ? 'combinatorio' : 'mutuo') as TipoPregunta }
}
const cadena = (r: Red, i: number, es: (x: string, y: string) => string) => {
  const [a, b] = i < r.portador ? [i, r.portador] : [r.portador, i]
  return r.miembros
    .slice(a, b + 1)
    .slice(1)
    .map((m, k) => es(r.miembros[a + k], m))
    .join(', ')
}

// Nivel 1a: personas con estados (el adjetivo concuerda con quien se pregunta)
const NINOS = ['Pablo', 'Juan', 'Hugo', 'Mario', 'Leo', 'Daniel', 'Lucas', 'Álex']
const NINAS = ['María', 'Laura', 'Raquel', 'Lucía', 'Sara', 'Paula', 'Carmen', 'Julia']
const ESTADOS = [
  ['cansado', 'cansada'],
  ['aburrido', 'aburrida'],
  ['contento', 'contenta'],
  ['enfadado', 'enfadada'],
  ['asustado', 'asustada'],
  ['triste', 'triste'],
  ['nervioso', 'nerviosa'],
  ['tranquilo', 'tranquila'],
] as const
function historiaPersonas(): EnsayoLenguaje[] {
  const gente = barajar([...NINOS.map((n) => ({ n, f: false })), ...NINAS.map((n) => ({ n, f: true }))]).slice(0, 6)
  const fem = new Map(gente.map((g) => [g.n, g.f]))
  const nombres = gente.map((g) => g.n)
  const largo = Math.random() < 0.5 ? 3 : 2
  const { A, B } = redes(nombres.slice(0, largo), nombres.slice(largo, largo + 2))
  const ajeno = nombres[5]
  const [eA, eB] = barajar(ESTADOS).slice(0, 2)
  const adj = (e: (typeof ESTADOS)[number], n: string) => e[fem.get(n) ? 1 : 0]
  const es = (x: string, y: string) => `${x} es como ${y}`
  const fA = `${A.miembros[A.portador]} está ${adj(eA, A.miembros[A.portador])}`
  const fB = `${B.miembros[B.portador]} está ${adj(eB, B.miembros[B.portador])}`
  const historia = `${[...relaciones(A, es), ...relaciones(B, es)].join('. ')}. ${barajar([fA, fB]).join(' y ')}. ${ajeno} está en el parque.`
  const preg = (r: Red, e: (typeof ESTADOS)[number], otro: (typeof ESTADOS)[number]): EnsayoLenguaje => {
    const o = objetivo(r)
    const n = r.miembros[o.i]
    return { historia, nueva: false, pregunta: `¿Cómo está ${n}?`, respuesta: cap(adj(e, n)), opciones: barajar([cap(adj(e, n)), cap(adj(otro, n)), NO_SE_SABE]), tipo: o.tipo, nivel: 1, clase: 'personas', porque: `${cadena(r, o.i, es)}, y ${r.miembros[r.portador]} está ${adj(e, r.miembros[r.portador])}.` }
  }
  const qs = [preg(A, eA, eB), preg(B, eB, eA)]
  if (Math.random() < 0.5) qs.push({ historia, nueva: false, pregunta: `¿Cómo está ${ajeno}?`, respuesta: NO_SE_SABE, opciones: barajar([NO_SE_SABE, cap(adj(eA, ajeno)), cap(adj(eB, ajeno))]), tipo: 'no se sabe', nivel: 1, clase: 'personas', porque: `${ajeno} no es como nadie de la historia y no se dice cómo está.` })
  return barajar(qs)
}

// Nivel 1b: cosas inventadas con su función dicha
const INVENTADAS = ['tolo', 'bano', 'rifa', 'zape', 'lumi', 'garo', 'pirlo', 'nubo', 'tesi', 'colpa']
const FUNCIONES = ['quema', 'está muy frío', 'pincha', 'pesa mucho', 'hace mucho ruido', 'es muy dulce', 'es muy blando'] as const
function historiaInventadas(): EnsayoLenguaje[] {
  const nombres = barajar(INVENTADAS).slice(0, 6).map((x) => `el ${x}`)
  const largo = Math.random() < 0.5 ? 3 : 2
  const { A, B } = redes(nombres.slice(0, largo), nombres.slice(largo, largo + 2))
  const ajeno = nombres[5]
  const [fnA, fnB] = barajar(FUNCIONES).slice(0, 2)
  const es = (x: string, y: string) => `${cap(x)} es como ${y}`
  const historia = `${[...relaciones(A, es), ...relaciones(B, es)].join('. ')}. ${cap(barajar([`${A.miembros[A.portador]} ${fnA}`, `${B.miembros[B.portador]} ${fnB}`]).join(' y '))}. ${cap(ajeno)} es de color azul.`
  const preg = (r: Red, f: string, otro: string): EnsayoLenguaje => {
    const o = objetivo(r)
    return { historia, nueva: false, pregunta: `¿Cómo es ${r.miembros[o.i]}?`, respuesta: cap(f), opciones: barajar([cap(f), cap(otro), NO_SE_SABE]), tipo: o.tipo, nivel: 1, clase: 'inventadas', porque: `${cadena(r, o.i, es)}, y ${r.miembros[r.portador]} ${f}.` }
  }
  const qs = [preg(A, fnA, fnB), preg(B, fnB, fnA)]
  if (Math.random() < 0.5) qs.push({ historia, nueva: false, pregunta: `¿Cómo es ${ajeno}?`, respuesta: `${NO_SE_SABE} (solo que es azul)`, opciones: barajar([NO_SE_SABE, cap(fnA), cap(fnB)]), tipo: 'no se sabe', nivel: 1, clase: 'inventadas', porque: `De ${ajeno} solo se dice el color; no es como ninguno.` })
  return barajar(qs)
}

// Nivel 2: cosas inventadas que se parecen a algo real; la función sale de lo que sabe
const REALES = [
  { ref: 'un perro', cual: 'ladra' },
  { ref: 'un pez', cual: 'vive en el agua' },
  { ref: 'un pájaro', cual: 'vuela' },
  { ref: 'un gato', cual: 'maúlla' },
  { ref: 'una abeja', cual: 'pica' },
  { ref: 'un conejo', cual: 'come zanahorias' },
  { ref: 'una vaca', cual: 'da leche' },
  { ref: 'un caballo', cual: 'galopa' },
] as const
function historiaParecidas(): EnsayoLenguaje[] {
  const nombres = barajar(INVENTADAS).slice(0, 4).map((x) => `un ${x}`)
  const [rA, rB] = barajar(REALES).slice(0, 2)
  // A: dos inventados en cadena hasta el real (combinatorio); B: uno directo al real (mutuo)
  const combinado = Math.random() < 0.6
  const A = combinado ? [nombres[0], nombres[1]] : [nombres[0]]
  const B = [nombres[2]]
  const frasesA = combinado ? [`${cap(A[0])} es como ${A[1]}`, `${cap(A[1])} es como ${rA.ref}`] : [`${cap(A[0])} es como ${rA.ref}`]
  const historia = `${barajar([...frasesA, `${cap(B[0])} es como ${rB.ref}`]).join('. ')}.`
  const opciones = (x: string, y: string) => barajar([cap(x.replace(/^un /, 'el ')), cap(y.replace(/^un /, 'el ')), 'Ninguno'])
  const qs: EnsayoLenguaje[] = [
    { historia, nueva: false, pregunta: `¿Cuál ${rA.cual}, ${A[0].replace(/^un /, 'el ')} o ${B[0].replace(/^un /, 'el ')}?`, respuesta: cap(A[0].replace(/^un /, 'el ')), opciones: opciones(A[0], B[0]), tipo: combinado ? 'combinatorio' : 'mutuo', nivel: 2, clase: 'parecidas', porque: `${frasesA.join(', ')}, y ${rA.ref} ${rA.cual}.` },
    { historia, nueva: false, pregunta: `¿Cuál ${rB.cual}, ${A[0].replace(/^un /, 'el ')} o ${B[0].replace(/^un /, 'el ')}?`, respuesta: cap(B[0].replace(/^un /, 'el ')), opciones: opciones(B[0], A[0]), tipo: 'otra red', nivel: 2, clase: 'parecidas', porque: `${cap(B[0])} es como ${rB.ref}, y ${rB.ref} ${rB.cual}.` },
  ]
  return barajar(qs)
}

// Nivel 3a: sitios inventados; la pregunta pide una acción
const CLIMAS = [
  { hace: 'hace mucho frío', llevar: 'El abrigo (o los guantes)' },
  { hace: 'hace mucho calor', llevar: 'Ropa fresca (o el bañador)' },
  { hace: 'llueve mucho', llevar: 'El paraguas (o el chubasquero)' },
  { hace: 'hay mucha nieve', llevar: 'Las botas (o el trineo)' },
] as const
const SITIOS = ['Murla', 'Tabira', 'Lenda', 'Pomba', 'Sorni', 'Valte', 'Quiro', 'Nesla']
function historiaSitios(): EnsayoLenguaje[] {
  const s = barajar(SITIOS).slice(0, 5)
  const [cA, cB] = barajar(CLIMAS).slice(0, 2)
  const largo = Math.random() < 0.5 ? 3 : 2
  // La función la lleva el primero (es el que se nombra con el clima)
  const A: Red = { miembros: s.slice(0, largo), portador: 0 }
  const B: Red = { miembros: s.slice(largo, largo + 2), portador: 0 }
  // En las cadenas de tres, «X es como Y» enlaza en orden para que el tercero llegue por el segundo
  const es = (x: string, y: string) => `${x} es como ${y}`
  const historia = `En ${A.miembros[0]} ${cA.hace} y en ${B.miembros[0]} ${cB.hace}. ${[...relaciones(A, es), ...relaciones(B, es)].join('. ')}.`
  const preg = (r: Red, c: (typeof CLIMAS)[number], otro: (typeof CLIMAS)[number]): EnsayoLenguaje => {
    const o = objetivo(r)
    return { historia, nueva: false, pregunta: `¿Qué te pondrías o llevarías para ir a ${r.miembros[o.i]}?`, respuesta: c.llevar, opciones: barajar([c.llevar.split(' (')[0], otro.llevar.split(' (')[0], NO_SE_SABE]), tipo: o.tipo, nivel: 3, clase: 'sitios', porque: `${cadena(r, o.i, es)}, y en ${r.miembros[0]} ${c.hace}.` }
  }
  return barajar([preg(A, cA, cB), preg(B, cB, cA)])
}

// Nivel 3b: cosas neutras de colores que se distinguen por un rasgo; pregunta de acción
const NEUTRAS = [
  { cosa: 'caja', mucho: 'pesa mucho', poco: 'pesa muy poco', accion: '¿Cuál podrías levantar tú solo', bien: 'poco' },
  { cosa: 'taza', mucho: 'está muy caliente', poco: 'está templada', accion: '¿De cuál beberías ahora', bien: 'poco' },
  { cosa: 'silla', mucho: 'está rota', poco: 'está nueva', accion: '¿En cuál te sentarías', bien: 'poco' },
  { cosa: 'bolsa', mucho: 'tiene caramelos', poco: 'está vacía', accion: '¿Cuál abrirías para comer algo', bien: 'mucho' },
] as const
const COLORES_F = ['roja', 'azul', 'verde', 'amarilla', 'blanca', 'negra']
function historiaNeutras(): EnsayoLenguaje[] {
  const n = azar(NEUTRAS)
  const [c1, c2, c3, c4, c5] = barajar(COLORES_F).slice(0, 5)
  // c1 tiene «mucho» y c2 «poco». Las dos opciones reciben su rasgo por la relación: c3 (o c5,
  // en cadena) es como c1 y c4 es como c2. Nunca se pregunta por las que lo tienen dicho
  const larga = Math.random() < 0.5
  const fin = larga ? c5 : c3
  const frases = barajar([...(larga ? [`La ${c3} es como la ${c1}`, `La ${c5} es como la ${c3}`] : [`La ${c3} es como la ${c1}`]), `La ${c4} es como la ${c2}`])
  const historia = `La ${n.cosa} ${c1} ${n.mucho} y la ${c2} ${n.poco}. ${frases.join('. ')}.`
  const correcta = n.bien === 'mucho' ? fin : c4
  const [x, y] = barajar([fin, c4])
  return [
    {
      historia,
      nueva: false,
      pregunta: `${n.accion}, la ${x} o la ${y}?`,
      respuesta: `La ${correcta}`,
      opciones: barajar([`La ${x}`, `La ${y}`, NO_SE_SABE]),
      tipo: larga ? 'combinatorio' : 'mutuo',
      nivel: 3,
      clase: 'neutras',
      porque: `La ${fin} es como la ${larga ? `${c3}, que es como la ${c1}` : c1}, que ${n.mucho}; la ${c4} es como la ${c2}, que ${n.poco}.`,
    },
  ]
}

// Bloque de un nivel: unas 10 preguntas sobre 4 o 5 historias; la primera de cada historia
// lleva la historia
export function ensayosLenguaje(nivel: NivelLenguaje): EnsayoLenguaje[] {
  const fabricas = nivel === 1 ? [historiaPersonas, historiaInventadas] : nivel === 2 ? [historiaParecidas] : [historiaSitios, historiaNeutras]
  const ev: EnsayoLenguaje[] = []
  let k = 0
  while (ev.length < 10 && k < 20) {
    const qs = fabricas[k % fabricas.length]()
    qs.forEach((q, i) => ev.push({ ...q, nueva: i === 0 }))
    k++
  }
  return ev.slice(0, 12)
}
