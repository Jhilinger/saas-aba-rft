// Naming con sets que genera la app (formato de Feder, Luciano y Ruiz, 2015, a partir de
// Luciano, Gómez-Becerra y Rodríguez-Valverde, 2007; decidido con el usuario el 2026-12-09).
// Cada set son tres objetos de la categoría (clases con A = nombre dicho y B = imagen):
//   Oyente: «Naming 01 · probar oyente» (objetos que no conoce, presentados una vez y
//     pedidos más tarde; sin refuerzo). Si no lo supera, «enseñar oyente» con esos mismos
//     objetos y otra prueba con objetos nuevos. Superada una prueba, el oyente está hecho.
//   Naming: «hablante» («¿Qué es esto?») con los objetos de la prueba de oyente superada y
//     «probar naming» con objetos nuevos (presentados una vez; «¿Qué es esto?» más tarde).
//     Si falla, «hablante» con esos objetos y otra prueba. Superada, la categoría también.
// Oyente = A→B (forma oyente); hablante = B→A (forma hablante). Pruebas = fase
// «generalizacion» (paso de la secuencia, sin refuerzo); enseñanza = «entrenamiento».
//   Ampliación (usuario, 2026-12-10): superada la categoría, el terapeuta puede ampliar a un
//     nuevo conjunto de estímulos: «probar ampliación» (presentados una vez; «Toca…» y más
//     tarde «¿Qué es esto?»). Si falla, «enseñar ampliación» (las dos funciones) con esos
//     objetos y otra prueba con nuevos. Cada set de ampliación guarda dos bloques (oyente y
//     hablante). No cambia el estado de la categoría.
//   Ampliar vocabulario (usuario, 2026-12-14): el terapeuta elige categorías, cuántos
//     nombres a la vez (3, 5 o 10) y si se prueba también el hablante o solo el oyente
//     («· probar ampliación oyente»). Si no supera el test, se enseñan solo los que falló;
//     los demás quedan aprendidos. Enseñado el lote, no se prepara otro solo: lo pide el
//     terapeuta. Los «Naming: X» de conocimiento del medio se retiraron: son su banco.

import { leerSecuencia } from './secuencia-rft'
import type { Json } from '@/database.types'

export const PREFIJO_NAMING = 'Naming '
export const ROLES_NAMING = ['probar oyente', 'enseñar oyente', 'hablante', 'probar naming', 'probar ampliación', 'enseñar ampliación', 'probar ampliación oyente', 'enseñar ampliación oyente'] as const
export type RolNaming = (typeof ROLES_NAMING)[number]
export type EtapaNaming = 'oyente' | 'naming' | 'ampliacion'

export function nombreNaming(n: number, rol: RolNaming) {
  return `${PREFIJO_NAMING}${String(n).padStart(2, '0')} · ${rol}`
}

export function leerNaming(grupo: string): { n: number; rol: RolNaming } | null {
  const m = /^Naming (\d+) · (probar oyente|enseñar oyente|hablante|probar naming|probar ampliación oyente|enseñar ampliación oyente|probar ampliación|enseñar ampliación)$/.exec(grupo)
  return m ? { n: Number(m[1]), rol: m[2] as RolNaming } : null
}

// Programa base «Imitar Palabras» (requisito del hablante). Por id y no por nombre: el
// nombre cambia con el idioma
export const ID_IMITAR_PALABRAS = '9c73ce7a-b8b0-4293-95d8-34f9d9cc3de5'

// «Aprender a Nombrar» (2026-12-12): naming genérico con las imágenes de todas las
// categorías; desde el 2026-12-14, el vocabulario por categorías se enseña desde aquí
export const ID_APRENDER_A_NOMBRAR = '7d1c2b8e-5a0f-4e3b-9c6d-2f4a8b1e6c01'

export const esGrupoNaming = (grupo: string) => leerNaming(grupo) !== null

// Grupo del PEI con los objetos o personas propios del alumno (nombre y foto que sube el
// terapeuta): banco de objetos, no un grupo que se enseñe
export const GRUPO_PROPIOS = 'Objetos del alumno'
export const esGrupoInternoNaming = (grupo: string) => esGrupoNaming(grupo) || grupo === GRUPO_PROPIOS

export function usaNamingGenerado(secuencia: Json | null | undefined) {
  return leerSecuencia(secuencia).some((p) => p.grupo?.startsWith('Naming *'))
}

export const etapaRol = (rol: RolNaming): EtapaNaming =>
  rol === 'probar oyente' || rol === 'enseñar oyente' ? 'oyente' : rol.includes('ampliación') ? 'ampliacion' : 'naming'
export const esPrueba = (rol: RolNaming) => rol.startsWith('probar')
export type Forma = 'oyente' | 'hablante'
// Relación, fase y forma de respuesta de una función del rol
export function pasoForma(rol: RolNaming, forma: Forma) {
  return {
    fase: esPrueba(rol) ? 'generalizacion' : 'entrenamiento',
    origen: forma === 'oyente' ? 'A' : 'B',
    destino: forma === 'oyente' ? 'B' : 'A',
    forma,
  }
}
// Funciones que trabaja cada rol (la ampliación, las dos)
export const formasRol = (rol: RolNaming): Forma[] =>
  rol.endsWith('ampliación') ? ['oyente', 'hablante'] : etapaRol(rol) === 'naming' ? ['hablante'] : ['oyente']
// Enseñanza que sigue a un test no superado de la ampliación (de su misma variante)
export const ensenanzaDe = (rol: RolNaming): RolNaming => (rol === 'probar ampliación oyente' ? 'enseñar ampliación oyente' : 'enseñar ampliación')
export const pasosRol = (rol: RolNaming) => formasRol(rol).map((f) => pasoForma(rol, f))
// Roles de una sola función
export const pasoRol = (rol: RolNaming) => pasosRol(rol)[0]

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null; forma_respuesta?: string | null }

export type SetNaming = { grupo: string; n: number; rol: RolNaming; resultado: 'pendiente' | 'aprendido' | 'superado' | 'fallado' }

// Estado: sets en orden, etapas hechas, el set que toca y lo que hay que crear.
// «dominio» tiene que traer también las filas no dominadas (un fallo solo se ve así).
// Programas con fases por tipo (Naming de Características: colores, formas y estados; usuario,
// 2026-12-21): cada tipo tiene su recorrido de oyente y naming, en orden; el programa está
// superado cuando lo están todos, y solo entonces se puede ampliar. «tipoDe»: el tipo de cada
// set (lo sabe quien tiene sus estímulos: naming-programas.ts)
export type FasesNaming = { tipos: string[]; tipoDe: Map<string, string> }
export type EstadoFaseNaming = { tipo: string; oyente: boolean; naming: boolean }
export function estadoNaming(grupos: string[], dominio: Dominio[], fases?: FasesNaming) {
  const todos = estadoNamingSimple(grupos, dominio)
  if (!fases) return { ...todos, fases: null as EstadoFaseNaming[] | null, faseActual: null as string | null }
  const porFase = fases.tipos.map((tipo) => ({ tipo, e: estadoNamingSimple(grupos.filter((g) => fases.tipoDe.get(g) === tipo), dominio) }))
  const resumen = porFase.map((f) => ({ tipo: f.tipo, oyente: f.e.oyente, naming: f.e.naming }))
  const pendiente = porFase.find((f) => !f.e.naming)
  if (!pendiente) return { ...todos, fases: resumen, faseActual: null as string | null }
  // La fase en curso manda: sus sets, lo que hay que crear y su oyente; el programa aún no está
  // superado ni se puede ampliar. Los sets se numeran sobre todos los del programa
  return {
    ...pendiente.e,
    sets: todos.sets,
    naming: false,
    puedeAmpliar: false,
    ampliaciones: todos.ampliaciones,
    siguienteN: todos.siguienteN,
    fases: resumen,
    faseActual: pendiente.tipo as string | null,
  }
}

function estadoNamingSimple(grupos: string[], dominio: Dominio[]) {
  const sets: SetNaming[] = [...new Set(grupos)]
    .flatMap((g) => {
      const s = leerNaming(g)
      return s ? [{ grupo: g, ...s }] : []
    })
    .sort((a, b) => a.n - b.n)
    .map((s) => {
      // Una fila de dominio por función (la ampliación tiene dos)
      const filas = pasosRol(s.rol).map((p) =>
        dominio.find(
          (d) => d.grupo === s.grupo && d.fase === p.fase && d.posicion_origen === p.origen && d.posicion_destino === p.destino && (d.forma_respuesta ?? 'oyente') === p.forma
        )
      )
      if (!esPrueba(s.rol)) return { ...s, resultado: filas.every((f) => f?.dominado) ? ('aprendido' as const) : ('pendiente' as const) }
      const resultado = filas.some((f) => !f) ? 'pendiente' : filas.every((f) => f!.dominado && !f!.via_entrenamiento) ? 'superado' : 'fallado'
      return { ...s, resultado: resultado as SetNaming['resultado'] }
    })
  const oyente = sets.some((s) => s.rol === 'probar oyente' && s.resultado === 'superado')
  const naming = oyente && sets.some((s) => s.rol === 'probar naming' && s.resultado === 'superado')
  // Ampliación: en curso mientras el último lote esté pendiente o sea un test no superado
  // (toca enseñar lo que falló); enseñado, se espera a que el terapeuta pida otro
  const ultimoAmpliacion = sets.filter((s) => etapaRol(s.rol) === 'ampliacion').at(-1)
  const ampliando = naming && !!ultimoAmpliacion && (ultimoAmpliacion.resultado === 'pendiente' || ultimoAmpliacion.resultado === 'fallado')
  const etapaActual: EtapaNaming | null = !oyente ? 'oyente' : !naming ? 'naming' : ampliando ? 'ampliacion' : null
  const deEtapa = etapaActual ? sets.filter((s) => etapaRol(s.rol) === etapaActual) : []
  const ultimo = deEtapa.at(-1)
  const actual = ultimo && ultimo.resultado === 'pendiente' ? ultimo.grupo : null
  // Categoría superada y sin ampliación en curso: se puede ampliar a un nuevo conjunto
  const puedeAmpliar = naming && !ampliando
  // Lotes de ampliación ya probados
  const ampliaciones = sets.filter((s) => etapaRol(s.rol) === 'ampliacion' && esPrueba(s.rol) && s.resultado !== 'pendiente').length

  // Lo que hay que crear: rol y, si se repiten objetos, de qué set salen
  let crear: { rol: RolNaming; mismosObjetosDe?: string } | null = null
  if (etapaActual === 'oyente') {
    if (!ultimo || ultimo.resultado === 'aprendido') crear = { rol: 'probar oyente' }
    else if (ultimo.resultado === 'fallado') crear = { rol: 'enseñar oyente', mismosObjetosDe: ultimo.grupo }
  } else if (etapaActual === 'naming') {
    const superadaOyente = [...sets].reverse().find((s) => s.rol === 'probar oyente' && s.resultado === 'superado')
    if (!ultimo) crear = { rol: 'hablante', mismosObjetosDe: superadaOyente?.grupo }
    else if (ultimo.resultado === 'aprendido') crear = { rol: 'probar naming' }
    else if (ultimo.resultado === 'fallado') crear = { rol: 'hablante', mismosObjetosDe: ultimo.grupo }
  } else if (etapaActual === 'ampliacion' && ultimo) {
    // Solo los que falló (naming-generado-servidor)
    if (ultimo.resultado === 'fallado') crear = { rol: ensenanzaDe(ultimo.rol), mismosObjetosDe: ultimo.grupo }
  }
  return { sets, oyente, naming, etapaActual, actual, crear, puedeAmpliar, ampliaciones, siguienteN: (sets.at(-1)?.n ?? 0) + 1 }
}

// ----- Pruebas demoradas (usuario, 2026-12-14) -----
// Feder, Luciano y Ruiz (2015) probaban a los 5 y a los 15 min; Luciano, Gómez-Becerra y
// Rodríguez-Valverde (2007), hasta horas después. Siempre dentro de la sesión (decidido el
// 2026-12-03), salvo que la sesión acabe antes: la prueba queda para la siguiente.
// Un test (probar oyente, naming o ampliación) son: el bloque de presentación con la
// prueba inmediata (como antes; se supera con el % de dominio) y una prueba por demora,
// contada desde el final de ese bloque, con cada objeto una vez por función y sin errores.
// Un fallo en cualquiera de ellas da el test por no superado sin esperar a las demás.
export const DEMORAS_NAMING = [5, 15]
export const OPCIONES_DEMORAS = [[1, 3], [3, 10], [5, 15], [10, 30]]

export function leerDemoras(valor: unknown): number[] {
  const d = Array.isArray(valor) ? valor.filter((x): x is number => Number.isInteger(x) && x >= 1 && x <= 1440) : []
  return d.length ? [...d].sort((a, b) => a - b) : DEMORAS_NAMING
}

type BloqueDemora = { fecha: string; porcentaje: number | null; forma_respuesta: string | null; demora_minutos: number | null }
export type EstadoDemoras =
  | { estado: 'sin empezar' | 'superado' | 'fallado' }
  | { estado: 'esperando'; minutos: number; desde: string; numero: number; total: number }

export function estadoDemoras(rol: RolNaming, bloques: BloqueDemora[], demoras: number[], criterio: number): EstadoDemoras {
  const formas = formasRol(rol)
  const deForma = (f: Forma) => bloques.filter((b) => (b.forma_respuesta ?? 'oyente') === f).sort((a, b) => Date.parse(a.fecha) - Date.parse(b.fecha))
  const inmediatos = formas.map((f) => deForma(f).filter((b) => b.demora_minutos === null).at(-1))
  if (inmediatos.some((b) => b && (b.porcentaje ?? 0) < criterio)) return { estado: 'fallado' }
  if (inmediatos.some((b) => !b)) return { estado: 'sin empezar' }
  // Las demoras se cuentan desde el último bloque de presentación (en la ampliación, el de hablante)
  const desde = inmediatos.map((b) => b!.fecha).sort((a, b) => Date.parse(a) - Date.parse(b)).at(-1)!
  const pruebas = formas.flatMap((f) => deForma(f).filter((b) => b.demora_minutos !== null && Date.parse(b.fecha) > Date.parse(desde)))
  if (pruebas.some((b) => (b.porcentaje ?? 0) < 100)) return { estado: 'fallado' }
  const k = demoras.findIndex((m) => formas.some((f) => !pruebas.some((b) => b.demora_minutos === m && (b.forma_respuesta ?? 'oyente') === f)))
  if (k === -1) return { estado: 'superado' }
  return { estado: 'esperando', minutos: demoras[k], desde, numero: k + 1, total: demoras.length }
}

// ----- Opciones de la ampliación de vocabulario (usuario, 2026-12-14) -----
// categorias: ids de programa base (categorías del banco) o CATEGORIA_PROPIOS; vacío = variado
export const CATEGORIA_PROPIOS = 'propios'
export const TAMANOS_LOTE = [3, 5, 10]
export type OpcionesAmpliacion = { categorias: string[]; tamano: number; soloOyente: boolean }
export function leerAmpliacion(valor: unknown): OpcionesAmpliacion {
  const v = (valor && typeof valor === 'object' ? valor : {}) as Record<string, unknown>
  const categorias = Array.isArray(v.categorias) ? v.categorias.filter((x): x is string => typeof x === 'string').slice(0, 40) : []
  const tamano = TAMANOS_LOTE.includes(v.tamano as number) ? (v.tamano as number) : 3
  return { categorias, tamano, soloOyente: v.soloOyente === true }
}
