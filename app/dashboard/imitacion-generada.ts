// Programas ABA con fases que lleva la app: «Imitación Generalizada» (1.2.0) e «Imitación Vocal
// Generalizada» (2.1.0). Cada fase empieza con un sondeo de modelos nuevos (4 de 5 a la primera la
// supera); si no, se enseña un conjunto de 3 (criterio del programa) y se vuelve a sondear con otros.
// Si la enseñanza no avanza, se puede enseñar uno a uno (uno solo → dos alternados → los tres).
// Cada programa se describe con su lista de fases (PROGRAMAS_FASES); el motor es común.
// Aquí solo la lógica pura: qué paso toca a partir de los conjuntos del alumno. Los nombres de
// conjunto de aquí son los que se guardan; los de pantalla están en textos.imitacion.

import type { Json } from '@/database.types'

export const ID_IMITACION_GENERALIZADA = '9c4e1a70-3b2d-4f81-a6e5-0d7b2c8f1a04'
export const ID_IMITACION_VOCAL = 'b7d2e4f1-6a3c-4e58-9d07-3f1a2c5e8b16'
export const ID_OYENTE_GENERALIZADO = 'c3a9e6d2-4b1f-4f7a-8e25-6d0b9a1c3f27'
export const ID_IGUALAR = 'e5b8c2a4-7d1f-4c39-a6e0-2f9d4b7c1e38'
export const ID_TRAZOS = 'f1a7c3e9-2b4d-4e6f-8a1c-5d3b7e9f2a40'
export const ID_ESCRIBIR_COPIANDO = 'a8d4f2b6-3c5e-4f71-9b2a-6e4c8d1f3b52'
export const ID_TOLERAR = 'd4c8b2e6-5a1f-4b93-8e7d-1c6f3a9b5e20'
export const ID_RESPONDER_AC = 'e7a3c9d1-2f6b-4c84-9a5e-3b8d1f7c2a61'
export const ID_INICIAR_AC = 'f2b6d8e4-7c1a-4d95-8b3f-6a9e2c5d1b72'
export const ID_PEDIR = 'a3e9c5b1-8d2f-4a76-9c14-5b7e3d9f2c83'

export type GenFases = 'imitacion' | 'vocal' | 'oyente' | 'igualar' | 'trazos' | 'escribir' | 'tolerar' | 'rja' | 'ija' | 'pedir'
export type EtapaFase = 'sondeo' | 'ensenar' | 'uno' | 'dos' | 'papel'
// nivel: paso de ayuda de la escritura en la tableta (1 repasar, 2 puntos, 3 inicio y flecha, 4 copiar)
export type PasoFase = { gen: GenFases; fase: string; etapa: EtapaFase; ronda: number; nivel?: number }

// banco: modelos de su banco · cadena: une modelos ya imitados de otras fases · generalizacion:
// modelos ya imitados y alguno nuevo, con otra persona · emparejamiento: opcional, sin sondeo,
// se supera con el 50 % en 2 bloques · matriz: verbo × objeto (fuentes = [verbos, objetos] del banco);
// se enseña la diagonal y se sondean combinaciones no enseñadas · lista: escritura en la tableta con
// una lista cerrada de formas (sondeo copiando, enseñar desde el paso 3 bajando o subiendo de paso,
// y sonda final en papel con todas) · escalones: una serie fija de escalones (tiempo, turnos o pasos)
// con las mismas situaciones del banco; al dominar uno se pasa al siguiente (el nombre del escalón
// lleva el tiempo que mide el cronómetro de la toma de datos)
export type TipoFase = 'banco' | 'cadena' | 'generalizacion' | 'emparejamiento' | 'matriz' | 'lista' | 'escalones'
export type DefFase = {
  id: string
  numero: string
  tipo: TipoFase
  conjunto: string
  largo?: number
  fuentes?: string[]
  nuevosDe?: string[]
  // grupos: «Separar: cuchara / coche» (cada conjunto con modelos de una sola fase)
  unir?: 'frase' | 'silabas' | 'grupos'
  // Fase opcional: no bloquea las demás ni cuenta para terminar; se abre al superar abreTras y
  // empieza cuando el terapeuta lo pide (mientras dura, es la fase actual)
  opcional?: boolean
  abreTras?: string
  escalones?: string[]
  // Banco de la fase, si no es el del programa (los trazos de «Escribir» vienen del banco 'trazos')
  banco?: string
  // Lista al dictado: el sondeo y la sonda en papel son al dictado; lo fallado se enseña copiando
  // (paso 4) y de memoria (paso 5)
  dictado?: boolean
}
export type DefPrograma = {
  gen: GenFases
  programaBaseId: string
  // Nombre en las áreas y en su ficha, si es otro que el del currículo
  nombreCorto?: string
  banco: string
  fases: DefFase[]
  // Fases cuyos modelos se ofrecen en la lista inicial «ya lo hace»
  listaInicial?: string[]
  // Escritura: se elige el tipo de letra al empezar (programas_alumno.tipo_letra)
  eligeLetra?: boolean
  // Sin modelos propios (formas dibujadas en la app)
  sinPropios?: boolean
}

export const PROGRAMAS_FASES: Record<GenFases, DefPrograma> = {
  imitacion: {
    gen: 'imitacion',
    programaBaseId: ID_IMITACION_GENERALIZADA,
    nombreCorto: 'Imitación motora',
    banco: 'imitacion',
    fases: [
      { id: 'objetos', numero: '1', tipo: 'banco', conjunto: 'Acciones con objetos' },
      { id: 'gruesa', numero: '2', tipo: 'banco', conjunto: 'Motricidad gruesa' },
      { id: 'fina', numero: '3', tipo: 'banco', conjunto: 'Motricidad fina' },
      { id: 'orofacial', numero: '4', tipo: 'banco', conjunto: 'Cara y boca' },
      { id: 'sec2', numero: '5', tipo: 'cadena', conjunto: 'Secuencias de 2 movimientos', largo: 2, fuentes: ['gruesa', 'fina', 'orofacial'], unir: 'frase' },
      { id: 'sec3', numero: '5', tipo: 'cadena', conjunto: 'Secuencias de 3 movimientos', largo: 3, fuentes: ['gruesa', 'fina', 'orofacial'], unir: 'frase' },
      { id: 'generalizacion', numero: '6', tipo: 'generalizacion', conjunto: 'Otra persona y otro sitio', fuentes: ['gruesa', 'fina', 'orofacial'], nuevosDe: ['gruesa', 'fina'] },
    ],
  },
  vocal: {
    gen: 'vocal',
    programaBaseId: ID_IMITACION_VOCAL,
    nombreCorto: 'Imitación vocal',
    banco: 'vocal',
    listaInicial: ['vocales', 'onomatopeyas', 'silabas'],
    fases: [
      { id: 'emparejamiento', numero: '0', tipo: 'emparejamiento', conjunto: 'Emparejar sonidos' },
      { id: 'vocales', numero: '1', tipo: 'banco', conjunto: 'Vocales y sonidos' },
      { id: 'onomatopeyas', numero: '2', tipo: 'banco', conjunto: 'Onomatopeyas' },
      { id: 'silabas', numero: '3', tipo: 'banco', conjunto: 'Sílabas' },
      { id: 'cad2', numero: '4', tipo: 'cadena', conjunto: 'Sílabas encadenadas de dos', largo: 2, fuentes: ['silabas'], unir: 'silabas' },
      { id: 'cad3', numero: '4', tipo: 'cadena', conjunto: 'Sílabas encadenadas de tres', largo: 3, fuentes: ['silabas'], unir: 'silabas' },
      { id: 'pal2', numero: '5', tipo: 'banco', conjunto: 'Palabras de dos sílabas' },
      { id: 'pal3', numero: '5', tipo: 'banco', conjunto: 'Palabras de tres o más sílabas' },
      { id: 'fra2', numero: '6', tipo: 'banco', conjunto: 'Frases de 2 palabras' },
      { id: 'fra34', numero: '6', tipo: 'banco', conjunto: 'Frases de 3 o 4 palabras' },
      { id: 'entonacion', numero: '7', tipo: 'banco', conjunto: 'Entonación' },
      { id: 'genVocal', numero: '7', tipo: 'generalizacion', conjunto: 'Otra persona, sin «Di…»', fuentes: ['onomatopeyas', 'pal2', 'pal3', 'fra2'], nuevosDe: ['pal2', 'fra2'] },
    ],
  },
  oyente: {
    gen: 'oyente',
    programaBaseId: ID_OYENTE_GENERALIZADO,
    nombreCorto: 'Seguir instrucciones',
    banco: 'oyente',
    fases: [
      { id: 'acciones', numero: '1', tipo: 'banco', conjunto: 'Acciones con el cuerpo' },
      { id: 'conObjeto', numero: '2', tipo: 'banco', conjunto: 'Una acción con un objeto' },
      { id: 'matriz', numero: '3', tipo: 'matriz', conjunto: 'Matriz verbo y objeto', fuentes: ['verbos', 'objMatriz'] },
      { id: 'pasos2', numero: '4', tipo: 'cadena', conjunto: 'Dos pasos', largo: 2, fuentes: ['acciones', 'conObjeto'], unir: 'frase' },
      { id: 'pasos3', numero: '5', tipo: 'cadena', conjunto: 'Tres pasos', largo: 3, fuentes: ['acciones', 'conObjeto'], unir: 'frase' },
      { id: 'genOyente', numero: '6', tipo: 'generalizacion', conjunto: 'Otra persona, lejos y en rutinas', fuentes: ['acciones', 'conObjeto'], nuevosDe: ['acciones', 'conObjeto'] },
    ],
  },
  igualar: {
    gen: 'igualar',
    programaBaseId: ID_IGUALAR,
    banco: 'igualar',
    fases: [
      { id: 'idObjetos', numero: '1', tipo: 'banco', conjunto: 'Objetos idénticos' },
      { id: 'idImagenes', numero: '2', tipo: 'banco', conjunto: 'Imágenes idénticas' },
      { id: 'objImagen', numero: '3', tipo: 'banco', conjunto: 'Objeto con su imagen' },
      { id: 'ejemplares', numero: '4', tipo: 'banco', conjunto: 'Distinto ejemplar' },
      { id: 'color', numero: '5', tipo: 'banco', conjunto: 'Por color' },
      { id: 'forma', numero: '6', tipo: 'banco', conjunto: 'Por forma' },
      { id: 'tamano', numero: '7', tipo: 'banco', conjunto: 'Por tamaño' },
      { id: 'clas2', numero: '8', tipo: 'cadena', conjunto: 'Clasificar en dos grupos', largo: 2, fuentes: ['idObjetos', 'color', 'forma'], unir: 'grupos' },
      { id: 'clas3', numero: '8', tipo: 'cadena', conjunto: 'Clasificar en tres grupos', largo: 3, fuentes: ['idObjetos', 'color', 'forma'], unir: 'grupos' },
      { id: 'genIgualar', numero: '9', tipo: 'generalizacion', conjunto: 'Otra persona y otro material', fuentes: ['idObjetos', 'ejemplares', 'color'], nuevosDe: ['ejemplares', 'color'] },
      { id: 'sonidos', numero: 'A', tipo: 'banco', conjunto: 'Sonidos', opcional: true, abreTras: 'idObjetos' },
      { id: 'texturas', numero: 'B', tipo: 'banco', conjunto: 'Texturas', opcional: true, abreTras: 'idObjetos' },
      { id: 'olores', numero: 'C', tipo: 'banco', conjunto: 'Olores', opcional: true, abreTras: 'idObjetos' },
      { id: 'sabores', numero: 'D', tipo: 'banco', conjunto: 'Sabores', opcional: true, abreTras: 'idObjetos' },
      { id: 'intermodal', numero: 'E', tipo: 'banco', conjunto: 'Intermodal', opcional: true, abreTras: 'idObjetos' },
    ],
  },
  trazos: {
    gen: 'trazos',
    programaBaseId: ID_TRAZOS,
    banco: 'trazos',
    sinPropios: true,
    fases: [
      { id: 'rectos', numero: '1', tipo: 'lista', conjunto: 'Trazos rectos' },
      { id: 'curvos', numero: '2', tipo: 'lista', conjunto: 'Trazos curvos' },
      { id: 'bucles', numero: '3', tipo: 'lista', conjunto: 'Bucles y muelles' },
      { id: 'figuras', numero: '4', tipo: 'lista', conjunto: 'Figuras' },
    ],
  },
  // «Escribir» (decidido con el usuario el 2026-12-16): un solo programa con trazos, copia y dictado.
  // El dictado se deriva de leer y copiar (de Rose, de Souza y Hanna, 1996): se prueba sin enseñarlo
  // y solo lo que falla se enseña copiando y de memoria. Todas las fases acaban con sonda en papel
  escribir: {
    gen: 'escribir',
    programaBaseId: ID_ESCRIBIR_COPIANDO,
    banco: 'escribir',
    eligeLetra: true,
    fases: [
      { id: 'rectos', numero: '1', tipo: 'lista', conjunto: 'Trazos rectos', banco: 'trazos' },
      { id: 'curvos', numero: '2', tipo: 'lista', conjunto: 'Trazos curvos', banco: 'trazos' },
      { id: 'bucles', numero: '3', tipo: 'lista', conjunto: 'Bucles y muelles', banco: 'trazos' },
      { id: 'figuras', numero: '4', tipo: 'lista', conjunto: 'Figuras', banco: 'trazos' },
      { id: 'eVocales', numero: '5', tipo: 'lista', conjunto: 'Vocales' },
      { id: 'digitos', numero: '6', tipo: 'lista', conjunto: 'Números del 0 al 9' },
      { id: 'eConsonantes', numero: '7', tipo: 'lista', conjunto: 'Consonantes' },
      { id: 'eSilabas', numero: '8', tipo: 'lista', conjunto: 'Sílabas' },
      { id: 'ePalabras', numero: '9', tipo: 'lista', conjunto: 'Palabras' },
      { id: 'dSilabas', numero: '10', tipo: 'lista', conjunto: 'Dictado de vocales y sílabas', dictado: true },
      { id: 'dPalabras', numero: '11', tipo: 'lista', conjunto: 'Dictado de palabras', dictado: true },
      { id: 'dOraciones', numero: '12', tipo: 'lista', conjunto: 'Dictado de oraciones', dictado: true },
      { id: 'dNumeros', numero: '13', tipo: 'lista', conjunto: 'Dictado de números', dictado: true },
    ],
  },
  // Respuesta de tolerancia (Hanley y otros, 2014): esperar y aceptar un «no»
  tolerar: {
    gen: 'tolerar',
    programaBaseId: ID_TOLERAR,
    banco: 'tolerar',
    fases: [
      { id: 'sentado', numero: '1', tipo: 'escalones', conjunto: 'Permanecer sentado', escalones: ['30 s', '1 min', '3 min'] },
      { id: 'sinTocar', numero: '2', tipo: 'escalones', conjunto: 'Esperar sin tocar', escalones: ['3 s', '5 s', '10 s', '30 s'] },
      { id: 'turno', numero: '3', tipo: 'escalones', conjunto: 'Esperar turno', escalones: ['1 turno', '2 turnos', '3 turnos'] },
      { id: 'aceptarNo', numero: '4', tipo: 'escalones', conjunto: 'Aceptar un no', escalones: ['Con alternativa, poco preferido', 'Con alternativa, muy preferido', 'Ahora no: esperar', 'No, sin alternativa'] },
      { id: 'situaciones', numero: 'A', tipo: 'escalones', conjunto: 'Situaciones necesarias', escalones: ['Paso 1: ver y tocar', 'Paso 2: acercarlo al cuerpo', 'Paso 3: hacerlo'], opcional: true, abreTras: 'sentado' },
    ],
  },
  // Atención conjunta: dos operantes (Holth, 2005). Responder: la mirada o el señalar del otro es el
  // discriminativo y refuerza lo que encuentra; la ayuda se retira por escalones
  rja: {
    gen: 'rja',
    programaBaseId: ID_RESPONDER_AC,
    banco: 'rja',
    fases: [
      { id: 'senalado', numero: '1', tipo: 'escalones', conjunto: 'Seguir el señalado', escalones: ['Cerca, al alcance de la mano', 'Al otro lado de la sala', 'Fuera de su campo visual'] },
      { id: 'mirada', numero: '2', tipo: 'escalones', conjunto: 'Seguir la mirada', escalones: ['Girando la cabeza', 'Solo con los ojos'] },
      { id: 'genRja', numero: '3', tipo: 'generalizacion', conjunto: 'Otra persona y otro sitio', fuentes: ['senalado', 'mirada'], nuevosDe: ['senalado', 'mirada'] },
    ],
  },
  // Iniciar: lo que refuerza es la reacción del otro hacia lo compartido, nunca el objeto (si no,
  // sería un mando). Emparejar, opcional, si la atención del adulto aún no refuerza
  ija: {
    gen: 'ija',
    programaBaseId: ID_INICIAR_AC,
    banco: 'ija',
    fases: [
      { id: 'empCompartir', numero: '0', tipo: 'emparejamiento', conjunto: 'Que compartir valga' },
      { id: 'alternar', numero: '1', tipo: 'banco', conjunto: 'Alternar la mirada' },
      { id: 'mostrar', numero: '2', tipo: 'banco', conjunto: 'Mostrar' },
      { id: 'senalar', numero: '3', tipo: 'banco', conjunto: 'Señalar para compartir' },
      { id: 'comentar', numero: '4', tipo: 'banco', conjunto: 'Comentar' },
      { id: 'genIja', numero: '5', tipo: 'generalizacion', conjunto: 'Otra persona y otro sitio', fuentes: ['senalar', 'comentar'], nuevosDe: ['senalar', 'comentar'] },
    ],
  },
  // Pedir (mando): respuesta bajo control de una operación motivadora, reforzada por lo que pide.
  // Las fases cambian la operación motivadora y lo que se consigue (Sundberg y otros, 2002, para el
  // mando de información); Elegir, la topografía de selección, va por escalones de opciones
  pedir: {
    gen: 'pedir',
    programaBaseId: ID_PEDIR,
    banco: 'pedir',
    fases: [
      { id: 'elegir', numero: '1', tipo: 'escalones', conjunto: 'Elegir', escalones: ['2 opciones', '3 opciones', '4 opciones'] },
      { id: 'pedirVe', numero: '2', tipo: 'banco', conjunto: 'Pedir lo que ve' },
      { id: 'pedirFalta', numero: '3', tipo: 'banco', conjunto: 'Pedir lo que falta' },
      { id: 'pedirAccion', numero: '4', tipo: 'banco', conjunto: 'Pedir acciones y ayuda' },
      { id: 'rechazar', numero: '5', tipo: 'banco', conjunto: 'Rechazar' },
      { id: 'pedirInfo', numero: '6', tipo: 'banco', conjunto: 'Pedir información' },
      { id: 'permiso', numero: '7', tipo: 'banco', conjunto: 'Pedir permiso' },
      { id: 'genPedir', numero: '8', tipo: 'generalizacion', conjunto: 'Otra persona y otro sitio', fuentes: ['pedirVe', 'pedirFalta', 'pedirAccion'], nuevosDe: ['pedirVe', 'pedirAccion'] },
    ],
  },
}

// Lado de la matriz (verbos × objetos)
export const LADO_MATRIZ = 5

export const defPorBase = (programaBaseId: string | null | undefined): DefPrograma | null =>
  Object.values(PROGRAMAS_FASES).find((d) => d.programaBaseId === programaBaseId) ?? null

// Programas con fases de gestión manual (usuario, 2026-12-18; de momento, Imitación motora): cada
// fase es una ficha con sus conjuntos, que crea el terapeuta (la app le propone modelos del banco),
// su toma de datos y su gráfico; la fase la da por superada el terapeuta. El motor no crea nada
export const GENS_MANUALES: GenFases[] = ['imitacion']
export const esManual = (def: DefPrograma | null | undefined) => !!def && GENS_MANUALES.includes(def.gen)

// Fase a la que pertenece un conjunto (de cualquier etapa, también los manuales, cuyo paso lleva
// etapa 'manual' y el motor no lee)
export function leerFaseConjunto(p: Json | null | undefined): { gen: GenFases; fase: string } | null {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null
  const o = p as Record<string, unknown>
  const def = PROGRAMAS_FASES[o.gen as GenFases]
  if (!def || !def.fases.some((f) => f.id === o.fase)) return null
  return { gen: def.gen, fase: o.fase as string }
}

export const fasesConBanco = (def: DefPrograma) => def.fases.filter((f) => f.tipo === 'banco' || f.tipo === 'escalones').map((f) => f.id)
// Fases a las que quien diseña puede añadir modelos propios
export const fasesConPropios = (def: DefPrograma) => (def.sinPropios ? [] : def.fases.filter((f) => f.tipo === 'banco' || f.tipo === 'lista' || f.tipo === 'escalones').map((f) => f.id))
export const defFase = (def: DefPrograma, fase: string) => def.fases.find((f) => f.id === fase)!
// Bancos de los que salen los modelos del programa
export const bancosDe = (def: DefPrograma) => [...new Set([def.banco, ...def.fases.flatMap((f) => (f.banco ? [f.banco] : []))])]
export const bancoDeFase = (def: DefPrograma, fase: string) => def.fases.find((f) => f.id === fase)?.banco ?? def.banco

export const MODELOS_SONDEO = 5
export const MODELOS_ENSENAR = 3
export const PORCENTAJE_SONDEO = 80 // 4 de 5
const UMBRAL_UNO_A_UNO = 50
const CRITERIO_EMPAREJAMIENTO = 50

export function leerPaso(p: Json | null | undefined): PasoFase | null {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null
  const o = p as Record<string, unknown>
  const def = PROGRAMAS_FASES[o.gen as GenFases]
  if (!def || !def.fases.some((f) => f.id === o.fase)) return null
  if (!['sondeo', 'ensenar', 'uno', 'dos', 'papel'].includes(o.etapa as string)) return null
  const nivel = Number.isInteger(Number(o.nivel)) && Number(o.nivel) >= 1 && Number(o.nivel) <= 9 ? Number(o.nivel) : undefined
  return { gen: def.gen, fase: o.fase as string, etapa: o.etapa as EtapaFase, ronda: Number(o.ronda) || 1, ...(nivel ? { nivel } : {}) }
}

export function nombreConjunto(p: PasoFase): string {
  const f = defFase(PROGRAMAS_FASES[p.gen], p.fase)
  if (f.tipo === 'emparejamiento') return f.conjunto
  if (f.tipo === 'escalones') return `${f.conjunto} · ${f.escalones?.[(p.nivel ?? 1) - 1] ?? ''}`
  if (f.tipo === 'lista') {
    const e = p.etapa === 'sondeo' ? `sondeo ${p.ronda}` : p.etapa === 'papel' ? `en papel ${p.ronda}` : `enseñar ${p.ronda}, paso ${p.nivel ?? 3}`
    return `${f.conjunto} · ${e}`
  }
  const etapa = p.etapa === 'sondeo' ? `sondeo ${p.ronda}` : p.etapa === 'ensenar' ? `enseñar ${p.ronda}` : p.etapa === 'uno' ? 'uno a uno' : 'dos alternados'
  return `${f.conjunto} · ${etapa}`
}

// Datos de un conjunto tal como los carga el servidor
export type DetalleEnsayo = { estimulo_id: string; correcto: boolean; ayuda: string }
export type BloqueConjunto = { fecha: string; fase: string; porcentaje: number | null; aciertos: number; total_ensayos: number; ensayos_aba_detalle: DetalleEnsayo[] }
export type EstimuloConjunto = { id: string; nombre: string; modelo_id: string | null; orden: number }
export type ConjuntoFase = {
  id: string
  nombre: string
  estado: string
  orden: number
  paso: PasoFase
  estimulos: EstimuloConjunto[]
  bloques: BloqueConjunto[]
}

const aciertoDe = (d: DetalleEnsayo) => d.correcto && d.ayuda === 'independiente'
const porFecha = (bs: BloqueConjunto[]) => [...bs].sort((x, y) => x.fecha.localeCompare(y.fecha))

// Resultado del sondeo: su primer bloque
export function resultadoSondeo(c: ConjuntoFase) {
  const b = porFecha(c.bloques)[0]
  if (!b) return null
  const fallados = new Set<string>()
  const acertados = new Set<string>()
  for (const d of b.ensayos_aba_detalle) (aciertoDe(d) ? acertados : fallados).add(d.estimulo_id)
  for (const id of acertados) fallados.delete(id)
  const porcentaje = Math.round((b.aciertos / (b.total_ensayos || 1)) * 100)
  return { aciertos: b.aciertos, total: b.total_ensayos, porcentaje, superado: porcentaje >= PORCENTAJE_SONDEO, fallados, acertados }
}

// Aciertos por estímulo en la enseñanza (para elegir con cuál empezar uno a uno)
export function aciertosPorEstimulo(c: ConjuntoFase): Map<string, number> {
  const m = new Map<string, { a: number; t: number }>()
  for (const b of c.bloques)
    for (const d of b.ensayos_aba_detalle) {
      const x = m.get(d.estimulo_id) ?? { a: 0, t: 0 }
      x.t++
      if (aciertoDe(d)) x.a++
      m.set(d.estimulo_id, x)
    }
  return new Map([...m].map(([k, v]) => [k, v.t ? v.a / v.t : 0]))
}

export type Accion = 'crear_sondeo' | 'crear_ensenar' | 'crear_dos' | 'crear_lista'
// Fase de lista: qué conjunto crear (modelos ya elegidos)
export type CrearLista = { etapa: EtapaFase; ronda: number; nivel?: number; modelos: { nombre: string; modelo_id: string | null }[] }
export type ModeloLista = { id: string; fase: string; nombre: string; orden: number }

export type EstadoFase = {
  fase: string
  // opcional: fase de emparejamiento sin empezar (no bloquea las siguientes)
  estado: 'bloqueada' | 'pendiente' | 'en_curso' | 'superada' | 'opcional'
  ronda: number
  // Conjunto en el que hay que tomar datos ahora
  actual: ConjuntoFase | null
  // Lo que la app debe crear (automático)
  accion: Accion | null
  ofrecerUnoAUno: boolean
  sondeos: { ronda: number; aciertos: number; total: number; superado: boolean; papel?: boolean }[]
  // Fases de lista
  crear?: CrearLista
  ofrecerBajar?: boolean
}

const dominado = (c: ConjuntoFase) => c.estado === 'dominado' || c.estado === 'mantenimiento'

function estadoEmparejamiento(fase: string, conjuntos: ConjuntoFase[]): EstadoFase {
  const base = { fase, ronda: 1, accion: null, ofrecerUnoAUno: false, sondeos: [] }
  const c = conjuntos.find((x) => x.paso.fase === fase)
  if (!c) return { ...base, estado: 'opcional', actual: null }
  const pct = porFecha(c.bloques)
    .filter((b) => b.fase === 'intervencion')
    .map((b) => b.porcentaje ?? 0)
  const superada = pct.some((p, i) => i > 0 && p >= CRITERIO_EMPAREJAMIENTO && pct[i - 1] >= CRITERIO_EMPAREJAMIENTO)
  return { ...base, estado: superada ? 'superada' : 'en_curso', actual: superada ? null : c }
}

function estadoDeFase(fase: string, conjuntos: ConjuntoFase[]): EstadoFase {
  const propios = conjuntos.filter((c) => c.paso.fase === fase)
  const sondeos = propios
    .filter((c) => c.paso.etapa === 'sondeo')
    .map((c) => ({ c, r: resultadoSondeo(c) }))
    .sort((a, b) => a.c.paso.ronda - b.c.paso.ronda)
  const resumen = sondeos.filter((s) => s.r).map((s) => ({ ronda: s.c.paso.ronda, aciertos: s.r!.aciertos, total: s.r!.total, superado: s.r!.superado }))
  const base = { fase, actual: null, accion: null, ofrecerUnoAUno: false, sondeos: resumen }
  if (sondeos.length === 0) return { ...base, estado: 'pendiente', ronda: 1, accion: 'crear_sondeo' }

  const ultimo = sondeos[sondeos.length - 1]
  const ronda = ultimo.c.paso.ronda
  if (!ultimo.r) return { ...base, estado: 'en_curso', ronda, actual: ultimo.c }
  if (ultimo.r.superado) return { ...base, estado: 'superada', ronda }

  const deRonda = (e: EtapaFase) => propios.find((c) => c.paso.ronda === ronda && c.paso.etapa === e) ?? null
  const ensenar = deRonda('ensenar')
  if (!ensenar) return { ...base, estado: 'en_curso', ronda, accion: 'crear_ensenar' }
  if (dominado(ensenar)) return { ...base, estado: 'en_curso', ronda: ronda + 1, accion: 'crear_sondeo' }

  const uno = deRonda('uno')
  const dos = deRonda('dos')
  if (uno && !dominado(uno)) return { ...base, estado: 'en_curso', ronda, actual: uno }
  if (uno && !dos) return { ...base, estado: 'en_curso', ronda, accion: 'crear_dos' }
  if (dos && !dominado(dos)) return { ...base, estado: 'en_curso', ronda, actual: dos }

  const ultimos = porFecha(ensenar.bloques.filter((b) => b.fase === 'intervencion')).slice(-2)
  const ofrecerUnoAUno =
    !uno && ensenar.estimulos.length > 1 && ultimos.length === 2 && ultimos.every((b) => (b.porcentaje ?? 0) < UMBRAL_UNO_A_UNO)
  return { ...base, estado: 'en_curso', ronda, actual: ensenar, ofrecerUnoAUno }
}

// Fase de lista cerrada (escritura): solo cuenta el último conjunto de la fase. Un modelo está
// aprendido si lo copió bien en un sondeo o si se dominó copiando (paso 4). Cuando todos lo están, sonda
// en papel con todos (80 %); lo que falle en papel se vuelve a enseñar copiando y se sondea otra vez en
// papel solo eso
// Al dictado, se enseña desde copiar (paso 4) hasta de memoria (paso 5), y el sondeo es al dictado
// (nivel 5, en la tableta sin modelo a la vista)
function estadoLista(f: DefFase, conjuntos: ConjuntoFase[], modelos: ModeloLista[]): EstadoFase {
  const fase = f.id
  const NIVEL_INICIAL = f.dictado ? 4 : 3
  const NIVEL_COPIA = f.dictado ? 5 : 4
  const propios = conjuntos.filter((c) => c.paso.fase === fase).sort((a, b) => a.orden - b.orden)
  const ronda = (e: EtapaFase) => Math.max(0, ...propios.filter((c) => c.paso.etapa === e).map((c) => c.paso.ronda)) + 1
  const sondeos = propios
    .filter((c) => c.paso.etapa === 'sondeo' || c.paso.etapa === 'papel')
    .flatMap((c) => {
      const r = resultadoSondeo(c)
      return r ? [{ ronda: c.paso.ronda, aciertos: r.aciertos, total: r.total, superado: r.superado, ...(c.paso.etapa === 'papel' ? { papel: true } : {}) }] : []
    })
  const base = { fase, ronda: 1, actual: null, accion: null, ofrecerUnoAUno: false, sondeos }
  const modelo = (e: EstimuloConjunto) => ({ nombre: e.nombre, modelo_id: e.modelo_id })
  const crear = (c: CrearLista): EstadoFase => ({ ...base, estado: propios.length ? 'en_curso' : 'pendiente', ronda: c.ronda, accion: 'crear_lista', crear: c })
  const ensenar = (ms: { nombre: string; modelo_id: string | null }[], nivel: number, r = ronda('ensenar')) => crear({ etapa: 'ensenar', ronda: r, nivel, modelos: ms })

  const ultimo = propios[propios.length - 1]
  if (ultimo) {
    const r = ultimo.paso.etapa === 'sondeo' || ultimo.paso.etapa === 'papel' ? resultadoSondeo(ultimo) : null
    if ((ultimo.paso.etapa === 'sondeo' || ultimo.paso.etapa === 'papel') && !r) return { ...base, estado: 'en_curso', ronda: ultimo.paso.ronda, actual: ultimo }
    if (ultimo.paso.etapa === 'ensenar') {
      const nivel = ultimo.paso.nivel ?? NIVEL_INICIAL
      if (!dominado(ultimo)) {
        const ult = porFecha(ultimo.bloques.filter((b) => b.fase === 'intervencion')).slice(-2)
        const ofrecerBajar = nivel > 1 && ult.length === 2 && ult.every((b) => (b.porcentaje ?? 0) < UMBRAL_UNO_A_UNO)
        return { ...base, estado: 'en_curso', ronda: ultimo.paso.ronda, actual: ultimo, ofrecerBajar }
      }
      // Sube un paso con los mismos modelos (misma ronda)
      if (nivel < NIVEL_COPIA) return ensenar(ultimo.estimulos.map(modelo), nivel + 1, ultimo.paso.ronda)
    }
    if (ultimo.paso.etapa === 'papel' && r!.superado) return { ...base, estado: 'superada', ronda: ultimo.paso.ronda }
    if (ultimo.paso.etapa === 'sondeo' && r!.fallados.size > 0) {
      const fallados = ultimo.estimulos.filter((e) => r!.fallados.has(e.id)).slice(0, 3).map(modelo)
      return ensenar(fallados, NIVEL_INICIAL)
    }
  }
  // Tras una sonda en papel fallida: enseñar (copiando) lo fallado y volver a sondearlo en papel
  const papeles = propios.filter((c) => c.paso.etapa === 'papel')
  const papel = papeles[papeles.length - 1]
  if (papel) {
    const r = resultadoSondeo(papel)!
    const enseñadosDespues = new Set(
      propios.filter((c) => c.orden > papel.orden && c.paso.etapa === 'ensenar' && (c.paso.nivel ?? 0) >= NIVEL_COPIA && dominado(c)).flatMap((c) => c.estimulos.map((e) => e.nombre))
    )
    const falladosPapel = papel.estimulos.filter((e) => r.fallados.has(e.id))
    const quedan = falladosPapel.filter((e) => !enseñadosDespues.has(e.nombre))
    if (quedan.length) return ensenar(quedan.slice(0, 3).map(modelo), NIVEL_COPIA)
    return crear({ etapa: 'papel', ronda: ronda('papel'), modelos: falladosPapel.map(modelo) })
  }
  // Aprendidos: acertados en un sondeo o dominados copiando
  const aprendidos = new Set<string>()
  for (const c of propios) {
    if (c.paso.etapa === 'sondeo') {
      const r = resultadoSondeo(c)
      for (const e of c.estimulos) if (r?.acertados.has(e.id)) aprendidos.add(e.nombre)
    } else if (c.paso.etapa === 'ensenar' && (c.paso.nivel ?? 0) >= NIVEL_COPIA && dominado(c)) for (const e of c.estimulos) aprendidos.add(e.nombre)
  }
  const lista = modelos.filter((m) => m.fase === fase).sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre))
  const quedan = lista.filter((m) => !aprendidos.has(m.nombre))
  if (quedan.length) return crear({ etapa: 'sondeo', ronda: ronda('sondeo'), nivel: NIVEL_COPIA, modelos: quedan.slice(0, 5).map((m) => ({ nombre: m.nombre, modelo_id: m.id })) })
  if (!lista.length) return { ...base, estado: 'pendiente' }
  return crear({ etapa: 'papel', ronda: ronda('papel'), modelos: lista.map((m) => ({ nombre: m.nombre, modelo_id: m.id })) })
}

// Fase de escalones: empieza por el primero con las situaciones del banco; al dominar un escalón se
// crea el siguiente con las mismas situaciones; con el último dominado, la fase está superada
export const SITUACIONES_ESCALON = 3
function estadoEscalones(f: DefFase, conjuntos: ConjuntoFase[], modelos: ModeloLista[]): EstadoFase {
  const propios = conjuntos.filter((c) => c.paso.fase === f.id).sort((a, b) => a.orden - b.orden)
  const base = { fase: f.id, ronda: 1, actual: null, accion: null, ofrecerUnoAUno: false, sondeos: [] }
  const total = f.escalones?.length ?? 0
  const ultimo = propios[propios.length - 1]
  if (!ultimo) {
    const ms = modelos.filter((m) => m.fase === f.id).sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre)).slice(0, SITUACIONES_ESCALON)
    if (!ms.length) return { ...base, estado: 'pendiente' }
    return { ...base, estado: 'pendiente', accion: 'crear_lista', crear: { etapa: 'ensenar', ronda: 1, nivel: 1, modelos: ms.map((m) => ({ nombre: m.nombre, modelo_id: m.id })) } }
  }
  const nivel = ultimo.paso.nivel ?? 1
  if (!dominado(ultimo)) return { ...base, estado: 'en_curso', actual: ultimo }
  if (nivel >= total) return { ...base, estado: 'superada' }
  return { ...base, estado: 'en_curso', accion: 'crear_lista', crear: { etapa: 'ensenar', ronda: 1, nivel: nivel + 1, modelos: ultimo.estimulos.map((e) => ({ nombre: e.nombre, modelo_id: e.modelo_id })) } }
}

// Recorrido completo: las fases se abren en orden (la de emparejamiento, si se empieza, va primero).
// Las fases opcionales van aparte: si hay una empezada y sin superar, es la actual
export function recorridoFases(def: DefPrograma, conjuntos: ConjuntoFase[], modelos: ModeloLista[] = []): { fases: EstadoFase[]; actual: EstadoFase | null } {
  const fases: EstadoFase[] = []
  const bloqueada = (fase: string): EstadoFase => ({ fase, estado: 'bloqueada', ronda: 1, actual: null, accion: null, ofrecerUnoAUno: false, sondeos: [] })
  let abierta = true
  for (const f of def.fases) {
    if (f.opcional) continue
    if (!abierta) {
      fases.push(bloqueada(f.id))
      continue
    }
    const e =
      f.tipo === 'emparejamiento'
        ? estadoEmparejamiento(f.id, conjuntos)
        : f.tipo === 'lista'
          ? estadoLista(f, conjuntos, modelos)
          : f.tipo === 'escalones'
            ? estadoEscalones(f, conjuntos, modelos)
            : estadoDeFase(f.id, conjuntos)
    fases.push(e)
    if (e.estado !== 'superada' && e.estado !== 'opcional') abierta = false
  }
  let opcionalActual: EstadoFase | null = null
  for (const f of def.fases) {
    if (!f.opcional) continue
    const empezada = conjuntos.some((c) => c.paso.fase === f.id)
    const abre = !f.abreTras || fases.find((x) => x.fase === f.abreTras)?.estado === 'superada'
    if (!empezada) {
      fases.push(abre ? { ...bloqueada(f.id), estado: 'opcional' } : bloqueada(f.id))
      continue
    }
    const e = f.tipo === 'escalones' ? estadoEscalones(f, conjuntos, modelos) : estadoDeFase(f.id, conjuntos)
    fases.push(e)
    if (!opcionalActual && e.estado !== 'superada') opcionalActual = e
  }
  return { fases, actual: opcionalActual ?? fases.find((f) => f.estado === 'pendiente' || f.estado === 'en_curso') ?? null }
}

// Une modelos: «Aplaudir, soplar y sacar la lengua» o «Pa-ta-ma»
export function unirModelos(nombres: string[], unir: DefFase['unir']): string {
  if (unir === 'grupos') return `Separar: ${nombres.map((n) => n.toLowerCase()).sort((x, y) => x.localeCompare(y)).join(' / ')}`
  if (unir === 'silabas') {
    const t = nombres.map((n) => n.toLowerCase()).join('-')
    return t.charAt(0).toUpperCase() + t.slice(1)
  }
  const partes = nombres.map((n, i) => (i === 0 ? n : n.charAt(0).toLowerCase() + n.slice(1)))
  return partes.length < 2 ? partes.join('') : `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}`
}

// Qué aviso de textos.imitacion.avisos corresponde a cada paso en la toma de datos
export type ClaveAviso = 'sondeo' | 'sondeoGeneralizacion' | 'sondeoMatriz' | 'ensenar' | 'ensenarGeneralizacion' | 'ensenarMatriz' | 'uno' | 'dos' | 'emparejamiento' | 'papel'
export function claveAviso(p: PasoFase): { gen: GenFases; clave: ClaveAviso } {
  const tipo = defFase(PROGRAMAS_FASES[p.gen], p.fase).tipo
  const gen = p.gen
  if (tipo === 'emparejamiento') return { gen, clave: 'emparejamiento' }
  if (p.etapa === 'papel') return { gen, clave: 'papel' }
  if (p.etapa === 'sondeo') return { gen, clave: tipo === 'generalizacion' ? 'sondeoGeneralizacion' : tipo === 'matriz' ? 'sondeoMatriz' : 'sondeo' }
  if (p.etapa === 'uno' || p.etapa === 'dos') return { gen, clave: p.etapa }
  return { gen, clave: tipo === 'generalizacion' ? 'ensenarGeneralizacion' : tipo === 'matriz' ? 'ensenarMatriz' : 'ensenar' }
}
