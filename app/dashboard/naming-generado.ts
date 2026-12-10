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

import { leerSecuencia } from './secuencia-rft'
import type { Json } from '@/database.types'

export const PREFIJO_NAMING = 'Naming '
export const ROLES_NAMING = ['probar oyente', 'enseñar oyente', 'hablante', 'probar naming'] as const
export type RolNaming = (typeof ROLES_NAMING)[number]
export type EtapaNaming = 'oyente' | 'naming'

export function nombreNaming(n: number, rol: RolNaming) {
  return `${PREFIJO_NAMING}${String(n).padStart(2, '0')} · ${rol}`
}

export function leerNaming(grupo: string): { n: number; rol: RolNaming } | null {
  const m = /^Naming (\d+) · (probar oyente|enseñar oyente|hablante|probar naming)$/.exec(grupo)
  return m ? { n: Number(m[1]), rol: m[2] as RolNaming } : null
}

// Programa base «Imitar Palabras» (requisito del hablante). Por id y no por nombre: el
// nombre cambia con el idioma
export const ID_IMITAR_PALABRAS = '9c73ce7a-b8b0-4293-95d8-34f9d9cc3de5'

export const esGrupoNaming = (grupo: string) => leerNaming(grupo) !== null

// Grupo del PEI con los objetos o personas propios del alumno (nombre y foto que sube el
// terapeuta): banco de objetos, no un grupo que se enseñe
export const GRUPO_PROPIOS = 'Objetos del alumno'
export const esGrupoInternoNaming = (grupo: string) => esGrupoNaming(grupo) || grupo === GRUPO_PROPIOS

export function usaNamingGenerado(secuencia: Json | null | undefined) {
  return leerSecuencia(secuencia).some((p) => p.grupo?.startsWith('Naming *'))
}

export const etapaRol = (rol: RolNaming): EtapaNaming => (rol === 'probar oyente' || rol === 'enseñar oyente' ? 'oyente' : 'naming')
export const esPrueba = (rol: RolNaming) => rol === 'probar oyente' || rol === 'probar naming'
// Relación, fase y forma de respuesta de cada rol
export function pasoRol(rol: RolNaming) {
  const oyente = etapaRol(rol) === 'oyente'
  return {
    fase: esPrueba(rol) ? 'generalizacion' : 'entrenamiento',
    origen: oyente ? 'A' : 'B',
    destino: oyente ? 'B' : 'A',
    forma: (oyente ? 'oyente' : 'hablante') as 'oyente' | 'hablante',
  }
}

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null; forma_respuesta?: string | null }

export type SetNaming = { grupo: string; n: number; rol: RolNaming; resultado: 'pendiente' | 'aprendido' | 'superado' | 'fallado' }

// Estado: sets en orden, etapas hechas, el set que toca y lo que hay que crear.
// «dominio» tiene que traer también las filas no dominadas (un fallo solo se ve así).
export function estadoNaming(grupos: string[], dominio: Dominio[]) {
  const sets: SetNaming[] = [...new Set(grupos)]
    .flatMap((g) => {
      const s = leerNaming(g)
      return s ? [{ grupo: g, ...s }] : []
    })
    .sort((a, b) => a.n - b.n)
    .map((s) => {
      const p = pasoRol(s.rol)
      const f = dominio.find(
        (d) => d.grupo === s.grupo && d.fase === p.fase && d.posicion_origen === p.origen && d.posicion_destino === p.destino && (d.forma_respuesta ?? 'oyente') === p.forma
      )
      if (!esPrueba(s.rol)) return { ...s, resultado: f?.dominado ? ('aprendido' as const) : ('pendiente' as const) }
      const resultado = !f ? 'pendiente' : f.dominado && !f.via_entrenamiento ? 'superado' : 'fallado'
      return { ...s, resultado: resultado as SetNaming['resultado'] }
    })
  const oyente = sets.some((s) => s.rol === 'probar oyente' && s.resultado === 'superado')
  const naming = oyente && sets.some((s) => s.rol === 'probar naming' && s.resultado === 'superado')
  const etapaActual: EtapaNaming | null = !oyente ? 'oyente' : !naming ? 'naming' : null
  const deEtapa = etapaActual ? sets.filter((s) => etapaRol(s.rol) === etapaActual) : []
  const ultimo = deEtapa.at(-1)
  const actual = ultimo && ultimo.resultado === 'pendiente' ? ultimo.grupo : null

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
  }
  return { sets, oyente, naming, etapaActual, actual, crear, siguienteN: (sets.at(-1)?.n ?? 0) + 1 }
}
