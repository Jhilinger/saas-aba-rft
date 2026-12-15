// «Derivar Relaciones Deícticas» (3.9): programa por marco generado por la app (decidido con el
// usuario el 2026-12-15; plan en la memoria «deicticos-plan-implementacion»).
//   Fase 1, «Abstraer la perspectiva», con material real: el alumno no usa la tableta; la
//     tableta guía al terapeuta ensayo a ensayo (qué hacer antes, qué preguntar, la respuesta
//     correcta y la ayuda que toca al ayudante, situado detrás del alumno). Partes en orden,
//     cada una con el criterio del programa (80 % en dos bloques seguidos): yo–tú (con él y
//     ella, mío y tuyo), aquí–allí, antes–ahora–después (círculos en el suelo), qué ve cada
//     uno (Gould y otros, 2011) y todo mezclado. Cada bloque lleva ensayos clave en los que la
//     respuesta cambia porque cambia la perspectiva (se pasan el objeto, cambian de sitio,
//     avanzan de círculo, giran el libro).
//   Fase 2, «Ponerse en el lugar de otro» (2026-12-16), sin material: el terapeuta lee y el
//     alumno responde. Ser otra persona («Si ahora fueras tu padre, ¿dónde estarías?»), estar en
//     otro sitio, en otro momento, deseos y emociones, y todo mezclado. Las personas salen de la
//     ficha del programa (las rellena el terapeuta; tres por lo menos) y de papeles genéricos de
//     la app (bombero, médico…). En cada bloque, ensayos de control sin «si fueras…» sobre el
//     propio alumno: la respuesta cambia con la inversión (clave). Sin doble inversión.
//   Fase 3, sondas de generalización (2026-12-16): opcionales, cuando el terapeuta quiera; no
//     se enseñan. Ver para saber, contenido inesperado, cambio de sitio (Sally y Ana),
//     perspectiva en la conversación y material o personas nuevos. Si falla una, se propone el
//     programa del 5.1 que la enseña (la teoría de la mente se enseña allí, de forma directa).
//     Grupo «Deíctico NN · sondas» (fase de generalización, no cuenta para el dominio).
// Grupos: «Deíctico NN · <parte>», una clase por grupo (sin estímulos: el material es real).

import { leerSecuencia } from './secuencia-rft'
import type { Json } from '@/database.types'

export const PREFIJO_DEICTICO = 'Deíctico '
export const PARTES_FASE1 = ['yo–tú', 'aquí–allí', 'antes–después', 'qué ve', 'mezcla'] as const
export const PARTES_FASE2 = ['ser otro', 'otro sitio', 'otro momento', 'emociones', 'mezcla final'] as const
export const PARTES_DEICTICAS = [...PARTES_FASE1, ...PARTES_FASE2] as const
export type ParteDeictica = (typeof PARTES_DEICTICAS)[number]
export const faseParte = (p: ParteDeictica): 1 | 2 => ((PARTES_FASE1 as readonly string[]).includes(p) ? 1 : 2)
// Partes que usan las personas de la ficha
export const conPersonas = (p: ParteDeictica) => p === 'ser otro' || p === 'emociones' || p === 'mezcla final'

export function nombreDeictico(n: number, parte: ParteDeictica) {
  return `${PREFIJO_DEICTICO}${String(n).padStart(2, '0')} · ${parte}`
}

const RE = new RegExp(`^Deíctico (\\d+) · (${PARTES_DEICTICAS.join('|')})$`)
export function leerDeictico(grupo: string): { n: number; parte: ParteDeictica } | null {
  const m = RE.exec(grupo)
  return m ? { n: Number(m[1]), parte: m[2] as ParteDeictica } : null
}
// Grupo de las sondas (fase 3): uno por programa, reutilizado en cada sondeo
const RE_SONDAS = /^Deíctico (\d+) · sondas$/
export const esGrupoSondasDeicticas = (grupo: string) => RE_SONDAS.test(grupo)
export const nombreSondasDeicticas = (n: number) => `${PREFIJO_DEICTICO}${String(n).padStart(2, '0')} · sondas`
export const esGrupoDeictico = (grupo: string) => leerDeictico(grupo) !== null || esGrupoSondasDeicticas(grupo)

export function usaDeicticosGenerada(secuencia: Json | null | undefined) {
  return leerSecuencia(secuencia).some((p) => p.grupo?.startsWith('Deíctico *'))
}

// Un paso por grupo: enseñanza con el criterio del programa
export const PASO_DEICTICO = { fase: 'entrenamiento', origen: 'A', destino: 'B' } as const

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean }

// Estado: partes hechas, la que toca y si hay que crear su grupo
export function estadoDeicticos(grupos: string[], dominio: Dominio[]) {
  const sets = [...new Set(grupos)]
    .flatMap((g) => {
      const s = leerDeictico(g)
      return s ? [{ grupo: g, ...s }] : []
    })
    .sort((a, b) => a.n - b.n)
  const hecha = (parte: ParteDeictica) =>
    sets.some(
      (s) =>
        s.parte === parte &&
        dominio.some((d) => d.grupo === s.grupo && d.fase === PASO_DEICTICO.fase && d.posicion_origen === 'A' && d.posicion_destino === 'B' && d.dominado)
    )
  const hechas = PARTES_DEICTICAS.filter(hecha)
  const parteActual = PARTES_DEICTICAS.find((p) => !hecha(p)) ?? null
  const actual = parteActual ? sets.find((s) => s.parte === parteActual)?.grupo ?? null : null
  return {
    sets,
    hechas,
    parteActual,
    actual,
    faseActual: parteActual ? faseParte(parteActual) : null,
    // Fases 1 y 2 terminadas (la 3 aún no existe)
    terminado: !parteActual,
    crear: parteActual && !actual ? parteActual : null,
    siguienteN: (sets.at(-1)?.n ?? 0) + 1,
  }
}

// ----- Ensayos de la fase 1 (generados en la tableta; lógica pura) -----
// antes: lo que hace el terapeuta antes de preguntar · pregunta: lo que dice · respuesta: la
// correcta (la tableta la enseña en grande) · forma: hablante (el alumno lo dice) u oyente (lo
// hace) · clave: ensayo en el que la respuesta cambia respecto al anterior porque ha cambiado
// la perspectiva · ayuda: lo que hace el ayudante en cada nivel de ayuda
export type EnsayoDeictico = {
  parte: Exclude<ParteDeictica, 'mezcla' | 'mezcla final'> | 'sondas'
  // Fase 3: la sonda a la que pertenece y si es una pregunta de control (memoria o realidad)
  sonda?: SondaDeictica
  control?: boolean
  antes: string | null
  pregunta: string
  respuesta: string
  forma: 'oyente' | 'hablante'
  clave: boolean
  // Lo que dice el ayudante al oído (hablante) o adónde guía la mano (oyente)
  modelo: string
  // Respuesta abierta: la tableta da ejemplos y el terapeuta decide si tiene sentido
  abierta?: boolean
}

// Materiales de cada bloque (los cambia la app entre bloques)
const OBJETOS = ['la pelota', 'el coche', 'el cuento', 'la muñeca', 'el lápiz', 'la cuchara', 'el vaso', 'la llave']
const ACCIONES = [
  // [para el terapeuta, para pedírselo al alumno, gerundio]
  ['Aplaude', 'que aplauda', 'aplaudiendo'],
  ['Salta', 'que salte', 'saltando'],
  ['Tócate la cabeza', 'que se toque la cabeza', 'tocándose la cabeza'],
  ['Da palmas en la mesa', 'que dé palmas en la mesa', 'dando palmas en la mesa'],
  ['Levanta los brazos', 'que levante los brazos', 'levantando los brazos'],
] as const
export const COLORES = ['rojo', 'amarillo', 'azul', 'verde'] as const

function barajar<T>(lista: readonly T[]): T[] {
  const c = [...lista]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}
// Pronombre del objeto (la pelota → la; el coche → lo)
const pron = (o: string) => (o.startsWith('la ') ? 'la' : 'lo')
// «de el» → «del»
const de = (o: string) => (o.startsWith('el ') ? `del ${o.slice(3)}` : `de ${o}`)
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// Yo–tú: parejas de ensayos; el segundo de cada pareja es clave (se pasan el objeto, cambia
// quién hace la acción…). Con él/ella (un muñeco o un tercer adulto) y mío/tuyo
function yoTu(): EnsayoDeictico[] {
  const [o1, o2, o3] = barajar(OBJETOS)
  const [a1, a2] = barajar(ACCIONES)
  const p = 'yo–tú' as const
  const parejas: EnsayoDeictico[][] = [
    [
      { parte: p, antes: `Dale ${o1} al alumno.`, pregunta: `¿Quién tiene ${o1}?`, respuesta: 'Yo', forma: 'hablante', clave: false, modelo: '«Yo», y guía su mano a su pecho' },
      { parte: p, antes: `Pídele ${o1} y quédate${pron(o1)}.`, pregunta: `¿Quién tiene ${o1}?`, respuesta: 'Tú', forma: 'hablante', clave: true, modelo: '«Tú», y guía su mano a señalar al terapeuta' },
    ],
    [
      { parte: p, antes: `${a1[0]} tú.`, pregunta: `¿Quién está ${a1[2]}?`, respuesta: 'Tú', forma: 'hablante', clave: false, modelo: '«Tú», y guía su mano a señalar al terapeuta' },
      { parte: p, antes: `Para tú y pídele al alumno ${a1[1]}.`, pregunta: `¿Quién está ${a1[2]}?`, respuesta: 'Yo', forma: 'hablante', clave: true, modelo: '«Yo», y guía su mano a su pecho' },
    ],
    [
      { parte: p, antes: null, pregunta: '¿Quién es (diga el nombre del alumno)?', respuesta: 'Yo', forma: 'hablante', clave: false, modelo: '«Yo», y guía su mano a su pecho' },
      { parte: p, antes: null, pregunta: '¿Quién es (diga su propio nombre)?', respuesta: 'Tú', forma: 'hablante', clave: true, modelo: '«Tú», y guía su mano a señalar al terapeuta' },
    ],
    [
      { parte: p, antes: `Coge tú ${o2} y dale ${o3} al alumno.`, pregunta: 'Dame lo que tienes tú.', respuesta: `Te da ${o3}`, forma: 'oyente', clave: false, modelo: `Guía su mano para darle ${o3} al terapeuta` },
      { parte: p, antes: 'Cambiad los objetos: tú coges el suyo y él el tuyo.', pregunta: 'Dame lo que tienes tú.', respuesta: `Te da ${o2}`, forma: 'oyente', clave: true, modelo: `Guía su mano para darle ${o2} al terapeuta` },
    ],
    [
      { parte: p, antes: `Pon delante del alumno algo suyo (su estuche, su chaqueta) y algo tuyo. Señala lo suyo.`, pregunta: '¿De quién es esto?', respuesta: 'Mío', forma: 'hablante', clave: false, modelo: '«Mío», y guía su mano a su pecho' },
      { parte: p, antes: 'Señala ahora lo tuyo.', pregunta: '¿De quién es esto?', respuesta: 'Tuyo', forma: 'hablante', clave: true, modelo: '«Tuyo», y guía su mano a señalar al terapeuta' },
    ],
    [
      { parte: p, antes: `Dale ${o2} a un muñeco (o a otro adulto) que esté a vuestro lado.`, pregunta: `¿Quién tiene ${o2}?`, respuesta: 'Él (o ella)', forma: 'hablante', clave: false, modelo: '«Él», y guía su mano a señalar al muñeco' },
      { parte: p, antes: `Coge ${o2} y dáse${pron(o2)} al alumno.`, pregunta: `¿Quién tiene ${o2}?`, respuesta: 'Yo', forma: 'hablante', clave: true, modelo: '«Yo», y guía su mano a su pecho' },
    ],
    [
      { parte: p, antes: `${a2[0]} tú.`, pregunta: `Señala al que está ${a2[2]}.`, respuesta: 'Te señala a ti', forma: 'oyente', clave: false, modelo: 'Guía su mano a señalar al terapeuta' },
      { parte: p, antes: `Para tú y pídele al alumno ${a2[1]}.`, pregunta: `Señala al que está ${a2[2]}.`, respuesta: 'Se señala a sí mismo', forma: 'oyente', clave: true, modelo: 'Guía su mano a su pecho' },
    ],
  ]
  return barajar(parejas).slice(0, 6).flat()
}

// Aquí–allí: un objeto al lado del alumno y otro lejos; al cambiar de sitio, cambian.
// «Aquí» dicho por el terapeuta es su sitio: «Pon el cuento aquí» va a su lado
function aquiAlli(): EnsayoDeictico[] {
  const [o1, o2, o3] = barajar(OBJETOS)
  const p = 'aquí–allí' as const
  const parejas: EnsayoDeictico[][] = [
    [
      { parte: p, antes: `Pon ${o1} al lado del alumno y ${o2} lejos de los dos.`, pregunta: `¿Dónde está ${o1}?`, respuesta: 'Aquí', forma: 'hablante', clave: false, modelo: '«Aquí», y guía su mano a señalar el objeto que tiene al lado' },
      { parte: p, antes: null, pregunta: `¿Dónde está ${o2}?`, respuesta: 'Allí', forma: 'hablante', clave: true, modelo: '«Allí», y guía su mano a señalar el objeto lejano' },
    ],
    [
      { parte: p, antes: `Pon ${o1} al lado del alumno y ${o2} lejos.`, pregunta: `¿Dónde está ${o2}?`, respuesta: 'Allí', forma: 'hablante', clave: false, modelo: '«Allí», y guía su mano a señalar el objeto lejano' },
      { parte: p, antes: `Id los dos al lado ${de(o2)}.`, pregunta: `¿Dónde está ${o2}?`, respuesta: 'Aquí', forma: 'hablante', clave: true, modelo: '«Aquí», y guía su mano a señalar el objeto que tiene al lado' },
    ],
    [
      { parte: p, antes: `Pon ${o3} lejos de los dos.`, pregunta: `Tráeme lo que está allí.`, respuesta: `Te trae ${o3}`, forma: 'oyente', clave: false, modelo: `Guía al alumno hasta ${o3} y de vuelta` },
      { parte: p, antes: `Dale ${o3} al alumno y aléjate tú unos pasos.`, pregunta: `Pon ${o3} aquí (señala tu sitio).`, respuesta: `${cap(pron(o3))} deja a tu lado (tu «aquí»)`, forma: 'oyente', clave: true, modelo: 'Guía al alumno a dejarlo al lado del terapeuta' },
    ],
    [
      { parte: p, antes: `Ponte tú al lado ${de(o1)}; el alumno, lejos.`, pregunta: `¿${cap(o1)} está aquí o allí?`, respuesta: 'Allí', forma: 'hablante', clave: false, modelo: '«Allí», y guía su mano a señalar el objeto lejano' },
      { parte: p, antes: `Que el alumno vaya al lado ${de(o1)}.`, pregunta: `¿${cap(o1)} está aquí o allí?`, respuesta: 'Aquí', forma: 'hablante', clave: true, modelo: '«Aquí», y guía su mano a señalar el objeto que tiene al lado' },
    ],
    [
      { parte: p, antes: `Pon ${o2} al lado del alumno.`, pregunta: 'Dame lo que está aquí, a tu lado.', respuesta: `Te da ${o2}`, forma: 'oyente', clave: false, modelo: `Guía su mano para darte ${o2}` },
      { parte: p, antes: `Lleva ${o2} lejos de los dos.`, pregunta: `¿Dónde está ${o2} ahora?`, respuesta: 'Allí', forma: 'hablante', clave: true, modelo: '«Allí», y guía su mano a señalar el objeto lejano' },
    ],
  ]
  return barajar(parejas).flat().slice(0, 10)
}

// Antes–ahora–después: círculos de colores en el suelo, en fila, que se recorren. La app
// lleva dónde está cada uno y calcula las respuestas. Al avanzar, el círculo que era
// «ahora» pasa a ser «antes» (clave)
function antesDespues(colores: string[]): EnsayoDeictico[] {
  const p = 'antes–después' as const
  const ev: EnsayoDeictico[] = []
  const n = colores.length
  const c = (i: number) => `El ${colores[i]}`
  let yo = 0
  let el = 0
  // El alumno recorre los círculos; después el terapeuta
  ev.push({ parte: p, antes: `Coloca en fila ${n} círculos (aros, hojas o cartulinas): ${colores.join(', ')}. El alumno se pone en el ${colores[0]}.`, pregunta: '¿Dónde estás ahora?', respuesta: c(0), forma: 'hablante', clave: false, modelo: `«En el ${colores[0]}», y guía su mano a señalar el círculo` })
  ev.push({ parte: p, antes: null, pregunta: '¿Dónde estarás después?', respuesta: c(1), forma: 'hablante', clave: false, modelo: `«En el ${colores[1]}», y guía su mano a señalar el círculo siguiente` })
  for (el = 1; el < n; el++) {
    ev.push({ parte: p, antes: `El alumno avanza al ${colores[el]}.`, pregunta: '¿Dónde estás ahora?', respuesta: c(el), forma: 'hablante', clave: false, modelo: `«En el ${colores[el]}»` })
    ev.push({ parte: p, antes: null, pregunta: `¿Dónde estabas antes?`, respuesta: c(el - 1), forma: 'hablante', clave: true, modelo: `«En el ${colores[el - 1]}», y guía su mano a señalar el círculo anterior` })
  }
  ev.push({ parte: p, antes: null, pregunta: 'Ponte donde estabas antes.', respuesta: `Va al ${colores[n - 2]}`, forma: 'oyente', clave: false, modelo: `Guía al alumno hasta el ${colores[n - 2]}` })
  // El terapeuta recorre
  ev.push({ parte: p, antes: `Ahora tú: ponte en el ${colores[yo]}.`, pregunta: '¿Dónde estoy yo ahora?', respuesta: c(yo), forma: 'hablante', clave: false, modelo: `«En el ${colores[yo]}», y guía su mano a señalar tu círculo` })
  yo = 1
  ev.push({ parte: p, antes: `Avanza tú al ${colores[yo]}.`, pregunta: '¿Dónde estaba yo antes?', respuesta: c(0), forma: 'hablante', clave: true, modelo: `«En el ${colores[0]}»` })
  if (n > 2) ev.push({ parte: p, antes: null, pregunta: '¿Dónde estaré yo después?', respuesta: c(2), forma: 'hablante', clave: false, modelo: `«En el ${colores[2]}»` })
  return ev.slice(0, 12)
}

// Qué ve cada uno: un objeto detrás de un libro abierto de pie, de cara a uno de los dos
function queVe(): EnsayoDeictico[] {
  const p = 'qué ve' as const
  const ev: EnsayoDeictico[] = []
  for (const o of barajar(OBJETOS).slice(0, 3)) {
    const alAlumno = Math.random() < 0.5
    const lo = o.startsWith('la ') ? 'la' : 'lo'
    const ve = (alumno: boolean) => (alumno === alAlumno ? 'Sí' : 'No')
    ev.push({ parte: p, antes: `Pon un libro abierto de pie entre los dos y ${o} detrás, de forma que solo ${lo} ${alAlumno ? 'vea el alumno' : 'veas tú'}.`, pregunta: `¿Ves ${o}?`, respuesta: ve(true), forma: 'hablante', clave: false, modelo: `«${ve(true)}»` })
    ev.push({ parte: p, antes: null, pregunta: `¿${cap(lo)} veo yo?`, respuesta: ve(false), forma: 'hablante', clave: false, modelo: `«${ve(false)}», y guía su mano a señalarte` })
    ev.push({ parte: p, antes: `Gira el libro: ahora ${o} queda de cara a ${alAlumno ? 'ti' : 'él'}.`, pregunta: `¿${cap(lo)} veo yo?`, respuesta: ve(true), forma: 'hablante', clave: true, modelo: `«${ve(true)}»` })
    ev.push({ parte: p, antes: null, pregunta: `¿Qué veo yo detrás del libro?`, respuesta: alAlumno ? cap(o) : 'Nada (no lo ves)', forma: 'hablante', clave: false, modelo: alAlumno ? `«${cap(o)}»` : '«Nada»' })
  }
  return ev
}

// Bloque de una parte (unos 12 ensayos). La mezcla toma ensayos de las cuatro partes
// conservando las parejas (el ensayo clave va detrás del que lo prepara)
export function ensayosDeicticos(parte: ParteDeictica, personas: PersonaDeictica[] = []): { ensayos: EnsayoDeictico[]; colores: string[] } {
  const colores = barajar(COLORES).slice(0, Math.random() < 0.5 ? 3 : 4)
  if (parte === 'ser otro') return { ensayos: serOtro(personas), colores }
  if (parte === 'otro sitio') return { ensayos: otroSitio(), colores }
  if (parte === 'otro momento') return { ensayos: otroMomento(), colores }
  if (parte === 'emociones') return { ensayos: emociones(personas), colores }
  if (parte === 'mezcla final') {
    const trozos = [serOtro(personas).slice(0, 4), otroSitio().slice(0, 4), otroMomento().slice(0, 4), emociones(personas).slice(0, 4)]
    return { ensayos: barajar(trozos).flat(), colores }
  }
  if (parte === 'yo–tú') return { ensayos: yoTu(), colores }
  if (parte === 'aquí–allí') return { ensayos: aquiAlli(), colores }
  if (parte === 'antes–después') return { ensayos: antesDespues(colores), colores }
  if (parte === 'qué ve') return { ensayos: queVe(), colores }
  // Mezcla: 4 de yo–tú, 4 de aquí–allí, 4 del recorrido de círculos (seguidos) y 4 de qué ve
  const cortar = (l: EnsayoDeictico[], k: number) => l.slice(0, k)
  const trozos = barajar([cortar(yoTu(), 4), cortar(aquiAlli(), 4), cortar(queVe(), 4)])
  return { ensayos: [...trozos[0], ...cortar(antesDespues(colores.slice(0, 3)), 4), ...trozos[1], ...trozos[2]], colores }
}

// ----- Fase 2: ponerse en el lugar de otro -----
// Persona de la ficha del programa (la rellena el terapeuta). donde: dónde está ahora («en el
// trabajo») · hace: qué hace («conducir el autobús») · gusta: qué le gusta («el fútbol») ·
// extra: una pregunta propia en condicional y su respuesta («¿En qué equipo jugarías?» → «En
// el Inter Miami») · comprobada: el alumno supo sus datos en la comprobación · noSabe: no los
// supo (no sale hasta que se corrija la ficha). Editar la persona borra las dos marcas
export type PersonaDeictica = { id: string; nombre: string; donde: string; hace: string; gusta: string; extraPregunta?: string; extraRespuesta?: string; comprobada?: boolean; noSabe?: boolean }
export const PERSONAS_MINIMAS = 3

export function leerPersonas(valor: unknown): PersonaDeictica[] {
  if (!Array.isArray(valor)) return []
  return valor.flatMap((v) => {
    const p = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>
    const txt = (k: string) => (typeof p[k] === 'string' ? (p[k] as string).trim().slice(0, 120) : '')
    if (!txt('nombre') || !txt('donde') || !txt('hace') || !txt('gusta')) return []
    return [{ id: txt('id') || txt('nombre'), nombre: txt('nombre'), donde: txt('donde'), hace: txt('hace'), gusta: txt('gusta'), extraPregunta: txt('extraPregunta') || undefined, extraRespuesta: txt('extraRespuesta') || undefined, comprobada: p.comprobada === true, noSabe: p.noSabe === true }]
  })
}
export const personasValidas = (personas: PersonaDeictica[]) => personas.filter((p) => !p.noSabe)

// Papeles genéricos de la app (del vocabulario de Aprender a Nombrar), con lo que hace cada uno
const PAPELES: PersonaDeictica[] = [
  { id: 'bombero', nombre: 'un bombero', donde: 'en el parque de bomberos', hace: 'apagar fuegos', gusta: 'ayudar a la gente' },
  { id: 'medico', nombre: 'un médico', donde: 'en el hospital', hace: 'curar a la gente', gusta: 'que la gente esté sana' },
  { id: 'cocinero', nombre: 'un cocinero', donde: 'en la cocina', hace: 'cocinar', gusta: 'hacer comida rica' },
  { id: 'profesor', nombre: 'un profesor', donde: 'en el colegio', hace: 'enseñar a los niños', gusta: 'que los niños aprendan' },
  { id: 'perro', nombre: 'un perro', donde: 'en casa o en el parque', hace: 'ladrar y correr', gusta: 'los huesos' },
  { id: 'pez', nombre: 'un pez', donde: 'en el agua', hace: 'nadar', gusta: 'nadar' },
  { id: 'pajaro', nombre: 'un pájaro', donde: 'en un árbol o en el cielo', hace: 'volar', gusta: 'volar' },
  { id: 'futbolista', nombre: 'un futbolista', donde: 'en el campo de fútbol', hace: 'jugar al fútbol y marcar goles', gusta: 'marcar goles' },
]
const PERSONAS_PAPEL = ['bombero', 'medico', 'cocinero', 'profesor', 'futbolista']
// «Si fueras tu padre» (de la ficha, tal cual) o «Si fueras un bombero» (papel)
const siFueras = (p: PersonaDeictica) => `Si ahora fueras ${p.nombre}`
// «¿En qué…?» → «¿en qué…?» (detrás de una coma)
const minusculaInicial = (q: string) => q.replace(/^(¿?)(.)/, (_, a: string, b: string) => a + b.toLowerCase())
const capInicial = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const eco = (r: string) => `«${capInicial(r)}»`

// Controles sobre el propio alumno (sin inversión): la respuesta es la suya
const CONTROLES = [
  { pregunta: '¿Dónde estás tú ahora?', respuesta: 'Aquí (en el centro, en clase…)', modelo: '«Aquí»' },
  { pregunta: '¿Qué estás haciendo tú ahora?', respuesta: 'Lo que esté haciendo (hablar contigo, estar sentado…)', modelo: '«Hablar contigo»' },
  { pregunta: '¿Qué te gusta a ti?', respuesta: 'Algo que le guste a él', modelo: '«(algo que le guste)»' },
]

function serOtro(personas: PersonaDeictica[]): EnsayoDeictico[] {
  const p = 'ser otro' as const
  const gente = [...barajar(personasValidas(personas)).slice(0, 3), ...barajar(PAPELES).slice(0, 2)]
  const ev: EnsayoDeictico[] = []
  for (const [k, x] of gente.entries()) {
    const c = CONTROLES[k % CONTROLES.length]
    // Control y, detrás, la misma pregunta con «si fueras…» (clave)
    ev.push({ parte: p, antes: null, pregunta: c.pregunta, respuesta: c.respuesta, forma: 'hablante', clave: false, modelo: c.modelo, abierta: true })
    const pregunta = [
      { q: `${siFueras(x)}, ¿dónde estarías?`, r: x.donde },
      { q: `${siFueras(x)}, ¿qué estarías haciendo?`, r: x.hace },
      { q: `${siFueras(x)}, ¿qué te gustaría?`, r: x.gusta },
    ][k % 3]
    ev.push({ parte: p, antes: null, pregunta: pregunta.q, respuesta: capInicial(pregunta.r), forma: 'hablante', clave: true, modelo: eco(pregunta.r) })
    if (x.extraPregunta && x.extraRespuesta && ev.length < 12) {
      ev.push({ parte: p, antes: null, pregunta: `${siFueras(x)}, ${minusculaInicial(x.extraPregunta)}`, respuesta: capInicial(x.extraRespuesta), forma: 'hablante', clave: false, modelo: eco(x.extraRespuesta) })
    }
  }
  return ev.slice(0, 12)
}

// Sitios: qué harías y qué llevarías o te pondrías (varias respuestas valen)
const SITIOS = [
  { en: 'en la playa', hacer: 'bañarme, hacer castillos de arena, tomar el sol', llevar: 'el bañador, la toalla, el cubo' },
  { en: 'en la piscina', hacer: 'nadar, bañarme, tirarme al agua', llevar: 'el bañador, el gorro, la toalla' },
  { en: 'en la cocina', hacer: 'cocinar, comer, beber agua', llevar: 'un plato, una cuchara, un vaso' },
  { en: 'en el parque', hacer: 'columpiarme, tirarme por el tobogán, correr', llevar: 'la pelota, la bici' },
  { en: 'en la cama', hacer: 'dormir, descansar', llevar: 'el pijama' },
  { en: 'en el supermercado', hacer: 'comprar comida', llevar: 'el carro, el dinero, una bolsa' },
  { en: 'en la nieve', hacer: 'hacer un muñeco de nieve, tirar bolas de nieve', llevar: 'el abrigo, los guantes, el gorro' },
  { en: 'en el médico', hacer: 'esperar mi turno, que me curen', llevar: 'la tarjeta sanitaria' },
]
function otroSitio(): EnsayoDeictico[] {
  const p = 'otro sitio' as const
  const ev: EnsayoDeictico[] = []
  for (const [k, x] of barajar(SITIOS).slice(0, 6).entries()) {
    if (k % 2 === 0) ev.push({ parte: p, antes: null, pregunta: k % 4 === 0 ? '¿Dónde estás tú ahora?' : '¿Qué estás haciendo tú ahora?', respuesta: k % 4 === 0 ? 'Aquí (en el centro, en clase…)' : 'Lo que esté haciendo (hablar contigo…)', forma: 'hablante', clave: false, modelo: k % 4 === 0 ? '«Aquí»' : '«Hablar contigo»', abierta: true })
    const llevar = k % 3 === 2
    ev.push({ parte: p, antes: null, pregunta: llevar ? `Si estuvieras ${x.en}, ¿qué llevarías?` : `Si estuvieras ${x.en}, ¿qué harías?`, respuesta: `Por ejemplo: ${llevar ? x.llevar : x.hacer}`, forma: 'hablante', clave: k % 2 === 0, modelo: eco((llevar ? x.llevar : x.hacer).split(',')[0]), abierta: true })
  }
  return ev.slice(0, 10)
}

// Momentos: dónde estarías, qué harías, qué te pondrías
const MOMENTOS = [
  { si: 'Si ahora fuera de noche', donde: 'en la cama', hacer: 'dormir', poner: 'el pijama' },
  { si: 'Si ahora fuera tu cumpleaños', donde: 'en mi fiesta, con mi familia', hacer: 'soplar las velas, abrir los regalos', poner: 'ropa de fiesta' },
  { si: 'Si ahora fuera la hora de comer', donde: 'en la mesa, en el comedor', hacer: 'comer', poner: 'el babero o la servilleta' },
  { si: 'Si ahora fuera por la mañana temprano', donde: 'en casa, en la cama o en el baño', hacer: 'levantarme, desayunar, lavarme', poner: 'la ropa del cole' },
  { si: 'Si ahora fuera invierno y hiciera frío', donde: 'en casa, abrigado', hacer: 'abrigarme', poner: 'el abrigo, los guantes, la bufanda' },
  { si: 'Si ahora fuera verano y hiciera calor', donde: 'en la playa o en la piscina', hacer: 'bañarme, comer un helado', poner: 'el bañador, ropa fresca' },
]
function otroMomento(): EnsayoDeictico[] {
  const p = 'otro momento' as const
  const ev: EnsayoDeictico[] = []
  for (const [k, x] of barajar(MOMENTOS).slice(0, 5).entries()) {
    if (k % 2 === 0) ev.push({ parte: p, antes: null, pregunta: '¿Qué hora es ahora más o menos? ¿Es de día o de noche?', respuesta: 'Lo que sea ahora (de día, por la mañana o por la tarde…)', forma: 'hablante', clave: false, modelo: '«De día»', abierta: true })
    const q = [
      { q: `${x.si}, ¿dónde estarías?`, r: x.donde },
      { q: `${x.si}, ¿qué harías?`, r: x.hacer },
      { q: `${x.si}, ¿qué te pondrías?`, r: x.poner },
    ][k % 3]
    ev.push({ parte: p, antes: null, pregunta: q.q, respuesta: `Por ejemplo: ${q.r}`, forma: 'hablante', clave: k % 2 === 0, modelo: eco(q.r.split(',')[0]), abierta: true })
  }
  return ev.slice(0, 10)
}

// Emociones y deseos desde el lugar del otro: situaciones con su emoción esperada
const SITUACIONES = [
  { tu: 'te quitaran tu juguete', emocion: 'triste o enfadado' },
  { tu: 'te hicieran un regalo', emocion: 'contento' },
  { tu: 'se te rompiera algo que te gusta mucho', emocion: 'triste' },
  { tu: 'oyeras un ruido muy fuerte de noche', emocion: 'asustado' },
  { tu: 'perdieras en un juego', emocion: 'triste o enfadado' },
  { tu: 'ganaras un premio', emocion: 'contento' },
]
function emociones(personas: PersonaDeictica[]): EnsayoDeictico[] {
  const p = 'emociones' as const
  // Personas de la ficha y un papel de persona (no animales: «si fueras un pez y ganaras un premio»)
  const gente = [...barajar(personasValidas(personas)).slice(0, 3), ...barajar(PAPELES.filter((x) => PERSONAS_PAPEL.includes(x.id))).slice(0, 1)]
  const ev: EnsayoDeictico[] = []
  for (const [k, x] of gente.entries()) {
    ev.push({ parte: p, antes: null, pregunta: '¿Cómo estás tú ahora?', respuesta: 'Como esté él (contento, tranquilo, cansado…)', forma: 'hablante', clave: false, modelo: '«Contento»', abierta: true })
    const s = barajar(SITUACIONES)[0]
    ev.push({ parte: p, antes: null, pregunta: `Si fueras ${x.nombre} y ${s.tu}, ¿cómo te sentirías?`, respuesta: capInicial(s.emocion), forma: 'hablante', clave: true, modelo: eco(s.emocion.split(' o ')[0]) })
    if (k < 2) ev.push({ parte: p, antes: null, pregunta: `Si fueras ${x.nombre}, ¿qué te gustaría hacer ahora?`, respuesta: `Algo de lo que le gusta: ${x.gusta}`, forma: 'hablante', clave: false, modelo: eco(x.gusta), abierta: true })
  }
  return ev.slice(0, 11)
}

// ----- Fase 3: sondas de generalización (sin refuerzo ni ayudas) -----
export const SONDAS_DEICTICAS = ['ver-saber', 'contenido', 'cambio', 'conversacion', 'nuevo'] as const
export type SondaDeictica = (typeof SONDAS_DEICTICAS)[number]
export function ensayosSondas(personas: PersonaDeictica[]): EnsayoDeictico[] {
  const p = 'sondas' as const
  const alguien = barajar(personasValidas(personas))[0]?.nombre ?? 'otra persona'
  const e = (sonda: SondaDeictica, antes: string | null, pregunta: string, respuesta: string, control = false, abierta = false): EnsayoDeictico => ({
    parte: p, sonda, control, abierta, antes, pregunta, respuesta, forma: 'hablante', clave: false, modelo: '',
  })
  // Material nuevo: un ensayo de yo–tú y uno de qué ve con objetos que no hayan salido
  const nuevos = [...yoTu().slice(0, 2), ...queVe().slice(0, 2)].map((x) => ({ ...x, parte: p, sonda: 'nuevo' as const, antes: x.antes ? `${x.antes} (Use objetos que no hayan salido nunca.)` : x.antes }))
  return [
    e('ver-saber', 'Pon una caja cerrada con un objeto dentro. Que un muñeco mire dentro y el otro no.', '¿Quién sabe lo que hay dentro?', 'El muñeco que ha mirado'),
    e('ver-saber', null, '¿Lo sabe el otro muñeco?', 'No'),
    e('contenido', 'Enseña una caja de galletas (o de cereales) cerrada, con lápices dentro.', '¿Qué crees que hay dentro?', 'Galletas (lo que suele haber)', true),
    e('contenido', 'Ábrela, enseña los lápices y ciérrala.', `${capInicial(alguien)} no ha visto la caja abierta. ¿Qué creerá que hay dentro?`, 'Galletas'),
    e('contenido', null, 'Antes de abrirla, ¿qué creías tú que había?', 'Galletas'),
    e('contenido', null, '¿Qué hay de verdad?', 'Lápices', true),
    e('cambio', 'Con dos muñecos, una caja y un cesto: el primero guarda la pelota en la caja y se va. El segundo la cambia al cesto.', 'Cuando vuelva el primero, ¿dónde buscará la pelota?', 'En la caja'),
    e('cambio', null, '¿Dónde está la pelota de verdad?', 'En el cesto', true),
    e('cambio', null, '¿Dónde la guardó al principio?', 'En la caja', true),
    e('conversacion', null, '¿Qué has hecho tú antes de venir?', 'Algo que haya hecho de verdad', false, true),
    e('conversacion', null, '¿Y qué estaba haciendo yo cuando llegaste?', 'Lo que estuviera haciendo usted', false, true),
    e('conversacion', null, 'Si ahora estuvieras en casa, ¿qué estarías haciendo?', 'Algo que haga en casa', false, true),
    ...nuevos,
  ]
}
// Una sonda está superada si acierta todas sus preguntas (las de control incluidas: si falla
// una de control, la respuesta a la de perspectiva no vale)
export function resultadoSondas(registros: { sonda?: string; correcto: boolean }[]) {
  return SONDAS_DEICTICAS.flatMap((s) => {
    const de = registros.filter((r) => r.sonda === s)
    return de.length ? [{ sonda: s, superada: de.every((r) => r.correcto) }] : []
  })
}

// ----- Ayudas (más a menos): el ayudante, detrás del alumno -----
// Nivel 3: el modelo completo al oído y guía física · 2: solo el principio al oído y guía
// física · 1: solo guía física · 0: sin ayuda. Cada bloque empieza sin ayuda; tras un
// error, el siguiente ensayo va con la ayuda completa, y baja un nivel tras dos aciertos
// seguidos con la misma ayuda.
export const NIVEL_MAX = 3
export function siguienteNivel(nivel: number, acierto: boolean, seguidos: number): { nivel: number; seguidos: number } {
  if (!acierto) return { nivel: NIVEL_MAX, seguidos: 0 }
  if (nivel === 0) return { nivel: 0, seguidos: 0 }
  return seguidos + 1 >= 2 ? { nivel: nivel - 1, seguidos: 0 } : { nivel, seguidos: seguidos + 1 }
}
// Ayuda registrada (ensayos_rft_detalle.ayuda) de cada nivel
export const AYUDA_NIVEL: Record<number, string> = { 0: 'independiente', 1: 'fisica_parcial', 2: 'verbal_parcial', 3: 'verbal' }
