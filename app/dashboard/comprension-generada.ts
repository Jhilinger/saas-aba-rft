// «Comprensión Relacional (Intraverbal Derivado)», fases 6 y 7 (2026-12-16), generadas por la app:
//   6) Preguntas mezcladas: preguntas sin imagen de todos los tipos (características, funciones,
//      ¿quién?, ¿dónde?, ¿cuándo?, ¿cómo?) en el mismo bloque, sobre lo aprendido en las fases
//      1–5 del alumno. Opciones del mismo tipo que la pregunta: decide la clave de la pregunta.
//   7) Preguntas sobre historias: historias cortas generadas y preguntas de varios tipos, con un
//      control: lo que la historia no dice («No lo dice»).
// Se abren al terminar las fases 1–5. Test sin refuerzo («Comprensión NN · <fase> · probar»); si
// no lo supera, enseñanza con el porqué («… · enseñar») y otro test.

import type { EnsayoLenguaje } from './lenguaje-generado'

export const FASES_COMPRENSION = ['mezcla', 'historias'] as const
export type FaseComprension = (typeof FASES_COMPRENSION)[number]
export type RolComprension = 'probar' | 'enseñar'

export const nombreComprension = (n: number, fase: FaseComprension, rol: RolComprension) => `Comprensión ${String(n).padStart(2, '0')} · ${fase} · ${rol}`
const RE = /^Comprensión (\d+) · (mezcla|historias) · (probar|enseñar)$/
export function leerComprension(grupo: string): { n: number; fase: FaseComprension; rol: RolComprension } | null {
  const m = RE.exec(grupo)
  return m ? { n: Number(m[1]), fase: m[2] as FaseComprension, rol: m[3] as RolComprension } : null
}
export const esGrupoComprension = (grupo: string) => leerComprension(grupo) !== null
export const faseRolComprension = (rol: RolComprension) => (rol === 'probar' ? 'generalizacion' : 'entrenamiento')

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean }
export function estadoComprension(grupos: string[], dominio: Dominio[]) {
  const sets = [...new Set(grupos)]
    .flatMap((g) => {
      const s = leerComprension(g)
      if (!s) return []
      const fila = dominio.find((d) => d.grupo === g && d.fase === faseRolComprension(s.rol) && d.posicion_origen === 'A' && d.posicion_destino === 'B')
      const resultado = s.rol === 'probar' ? (!fila ? 'pendiente' : fila.dominado ? 'superado' : 'fallado') : fila?.dominado ? 'aprendido' : 'pendiente'
      return [{ grupo: g, ...s, resultado }]
    })
    .sort((a, b) => a.n - b.n)
  const hechas = FASES_COMPRENSION.filter((f) => sets.some((s) => s.fase === f && s.rol === 'probar' && s.resultado === 'superado'))
  const faseActual = FASES_COMPRENSION.find((f) => !hechas.includes(f)) ?? null
  const ultimo = sets.filter((s) => s.fase === faseActual).at(-1)
  const actual = ultimo && ultimo.resultado === 'pendiente' ? ultimo : null
  const crear = faseActual && !actual ? { fase: faseActual, rol: (ultimo?.resultado === 'fallado' ? 'enseñar' : 'probar') as RolComprension } : null
  return { hechas, faseActual, actual, crear, terminado: !faseActual, siguienteN: (sets.at(-1)?.n ?? 0) + 1 }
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

// ----- Fase 6: preguntas mezcladas -----
// Una pregunta aprendida del alumno: su tipo (por la fase del grupo), la pregunta sin imagen y la
// respuesta (las consignas de test de sus clases: A→C y C→A)
export type PreguntaAprendida = { tipo: string; pregunta: string; respuesta: string }
export function ensayosMezcla(preguntas: PreguntaAprendida[], n = 12): EnsayoLenguaje[] {
  const porTipo = new Map<string, PreguntaAprendida[]>()
  for (const p of preguntas) porTipo.set(p.tipo, [...(porTipo.get(p.tipo) ?? []), p])
  const tipos = [...porTipo.keys()].filter((t) => new Set(porTipo.get(t)!.map((p) => p.respuesta)).size >= 3)
  const ev: EnsayoLenguaje[] = []
  const usadas = new Set<string>()
  for (let k = 0; ev.length < n && k < n * 10 && tipos.length; k++) {
    // Tipos por turnos, para que cambie la clave de una pregunta a la siguiente
    const tipo = tipos[ev.length % tipos.length]
    const p = azar(porTipo.get(tipo)!)
    if (usadas.has(p.pregunta)) continue
    usadas.add(p.pregunta)
    const otras = barajar([...new Set(porTipo.get(tipo)!.map((x) => x.respuesta).filter((r) => r !== p.respuesta))]).slice(0, 2)
    ev.push({ historia: '', nueva: false, pregunta: p.pregunta, respuesta: p.respuesta, opciones: barajar([p.respuesta, ...otras]), tipo: 'mutuo', nivel: 1, clase: 'personas', porque: `Lo aprendió en la fase «${tipo.split(' · ')[0]}»:` })
  }
  return barajar(ev)
}

// ----- Fase 7: historias -----
const NINOS = ['Pablo', 'Hugo', 'Mario', 'Leo', 'Daniel', 'Lucas']
const NINAS = ['María', 'Laura', 'Lucía', 'Sara', 'Paula', 'Julia']
const ACOMPANANTES = ['su abuela', 'su padre', 'su madre', 'su tío', 'su hermana', 'su amigo Álex']
const MOMENTOS = ['El sábado por la mañana', 'Ayer por la tarde', 'El domingo', 'Después del cole', 'Por la noche']
const LUGARES = [
  { a: 'al parque', donde: 'Al parque', porque: 'hacía buen tiempo', hizo: ['jugó al fútbol', 'montó en bici', 'se tiró por el tobogán', 'dio de comer a los patos'] },
  { a: 'a la playa', donde: 'A la playa', porque: 'hacía mucho calor', hizo: ['hizo un castillo de arena', 'se bañó en el mar', 'buscó conchas', 'jugó a la pelota'] },
  { a: 'a la piscina', donde: 'A la piscina', porque: 'era verano', hizo: ['nadó un rato', 'se tiró de cabeza', 'jugó con un flotador', 'merendó un bocadillo'] },
  { a: 'al cine', donde: 'Al cine', porque: 'estrenaban una película de dibujos', hizo: ['compró palomitas', 'vio la película', 'se rió mucho', 'bebió un zumo'] },
  { a: 'al supermercado', donde: 'Al supermercado', porque: 'no quedaba leche en casa', hizo: ['cogió un carro', 'compró fruta', 'pagó en la caja', 'buscó la leche'] },
  { a: 'a casa de su tía', donde: 'A casa de su tía', porque: 'era el cumpleaños de su tía', hizo: ['le dio un regalo', 'comió tarta', 'sopló las velas', 'jugó con su primo'] },
]
const NO_LO_DICE = 'No lo dice'

function historia(): EnsayoLenguaje[] {
  const nina = Math.random() < 0.5
  const quien = azar(nina ? NINAS : NINOS)
  const conAlguien = Math.random() < 0.75
  const con = azar(ACOMPANANTES)
  const momento = azar(MOMENTOS)
  const lugar = azar(LUGARES)
  const [h1, h2] = barajar(lugar.hizo).slice(0, 2)
  const texto = `${momento}, ${quien} fue ${lugar.a}${conAlguien ? ` con ${con}` : ''} porque ${lugar.porque}. Primero ${h1} y después ${h2}.`
  const otrosLugares = barajar(LUGARES.filter((l) => l !== lugar)).slice(0, 2)
  const otrosNombres = barajar((nina ? NINAS : NINOS).filter((x) => x !== quien)).slice(0, 2)
  const q = (pregunta: string, respuesta: string, malas: string[], tipo: EnsayoLenguaje['tipo'] = 'mutuo'): EnsayoLenguaje => ({
    historia: texto,
    nueva: false,
    pregunta,
    respuesta,
    opciones: barajar([respuesta, ...malas.slice(0, 2)]),
    tipo,
    nivel: 1,
    clase: 'personas',
    porque: texto,
  })
  const todas = [
    q(`¿Quién fue ${lugar.a}?`, quien, otrosNombres),
    q(`¿Dónde fue ${quien}?`, lugar.donde, otrosLugares.map((l) => l.donde)),
    q(`¿Cuándo fue ${lugar.a}?`, momento, barajar(MOMENTOS.filter((m) => m !== momento)).slice(0, 2)),
    q(`¿Por qué fue ${lugar.a}?`, `Porque ${lugar.porque}`, otrosLugares.map((l) => `Porque ${l.porque}`)),
    Math.random() < 0.5
      ? q('¿Qué hizo primero?', cap(h1), [cap(h2), cap(barajar(lugar.hizo.filter((x) => x !== h1 && x !== h2))[0])])
      : q('¿Qué hizo al final?', cap(h2), [cap(h1), cap(barajar(lugar.hizo.filter((x) => x !== h1 && x !== h2))[0])]),
    conAlguien
      ? q(`¿Con quién fue?`, cap(con), barajar(ACOMPANANTES.filter((x) => x !== con)).slice(0, 2).map(cap))
      : q(`¿Con quién fue?`, NO_LO_DICE, barajar(ACOMPANANTES).slice(0, 2).map(cap), 'no se sabe'),
  ]
  // Cuatro o cinco preguntas por historia, siempre «¿Con quién?» (es el control cuando no lo dice)
  const elegidas = [...barajar(todas.slice(0, 5)).slice(0, conAlguien ? 3 : 4), todas[5]]
  return barajar(elegidas)
}

export function ensayosHistorias(n = 12): EnsayoLenguaje[] {
  const ev: EnsayoLenguaje[] = []
  while (ev.length < n) historia().forEach((e, i) => ev.push({ ...e, nueva: i === 0 }))
  return ev.slice(0, n + 2)
}
