// Abstracción de la clave con sets que genera la app (programas por marco, paso 0).
// Para el terapeuta es un solo paso, «Abstraer la clave»; por dentro, la app crea
// sets de tres imágenes del banco según hagan falta (Luciano et al., 2009, 6.1.1):
//   1. Enseñar un set hasta el criterio («Clave 01 · enseñar»).
//   2. Probar con un set de imágenes nuevas, sin ayudas ni refuerzo («Clave 02 · probar»).
//   3. Si lo supera a la primera, otro set nuevo; con dos seguidos, la clave está abstraída.
//   4. Si falla, ese set pasa a enseñarse (un set «enseñar» con las mismas imágenes) y
//      después se vuelve a probar con imágenes nuevas.
//
// Programa «Igualar Imágenes» (2026-12-04): la clave de igualdad se abstrae en cinco
// etapas seguidas, cada una con el mismo esquema de sets. La identidad (A–A, la misma
// foto) va primero; después, con A–B: el mismo objeto en otra foto, y una sola dimensión
// (mismo color, misma forma, mismo tamaño), como el niño hace con sus juguetes.
// Nombres internos: «Clave 01 · enseñar» (identidad) y «Clave 05 · enseñar · color».
// Las etapas que usa un programa salen de su secuencia: «Clave * · enseñar · *» activa
// las cuatro de A–B (los programas antiguos solo tienen la identidad).

import { leerSecuencia } from './secuencia-rft'
import type { Json } from '@/database.types'

export const PREFIJO_CLAVE = 'Clave '
export type RolSet = 'enseñar' | 'probar'
export const ETAPAS_CLAVE = ['identidad', 'otra foto', 'color', 'forma', 'tamaño'] as const
export type EtapaClave = (typeof ETAPAS_CLAVE)[number]

export function nombreSet(n: number, rol: RolSet, etapa: EtapaClave = 'identidad') {
  const base = `${PREFIJO_CLAVE}${String(n).padStart(2, '0')} · ${rol}`
  return etapa === 'identidad' ? base : `${base} · ${etapa}`
}

export function leerSet(grupo: string): { n: number; rol: RolSet; etapa: EtapaClave } | null {
  const m = /^Clave (\d+) · (enseñar|probar)(?: · (otra foto|color|forma|tamaño))?$/.exec(grupo)
  return m ? { n: Number(m[1]), rol: m[2] as RolSet, etapa: (m[3] ?? 'identidad') as EtapaClave } : null
}

export const esSetClave = (grupo: string) => leerSet(grupo) !== null

// Relación que se enseña y se prueba en cada etapa
export const destinoEtapa = (etapa: EtapaClave) => (etapa === 'identidad' ? 'A' : 'B')

// Etapas que usa un programa, según su secuencia
export function etapasClave(secuencia: Json | null | undefined): EtapaClave[] {
  const pasos = leerSecuencia(secuencia)
  if (!pasos.some((p) => p.grupo?.startsWith('Clave *'))) return []
  return pasos.some((p) => /^Clave \* · (enseñar|probar) · \*$/.test(p.grupo ?? '')) ? [...ETAPAS_CLAVE] : ['identidad']
}

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null }

export type SetClave = { grupo: string; n: number; rol: RolSet; etapa: EtapaClave; resultado: 'pendiente' | 'aprendido' | 'superado' | 'fallado' }
export type EstadoEtapaClave = { etapa: EtapaClave; abstraida: boolean; empezada: boolean }

// Estado de la abstracción: sets en orden, si la clave está abstraída (todas las etapas),
// el set que toca y lo que hay que crear (si hace falta un set nuevo). «dominio» puede
// traer solo las filas dominadas: un fallo solo se detecta con todas las filas (lo
// necesita quien crea los sets). «etapas»: las del programa (por defecto, solo la identidad).
export function estadoClave(grupos: string[], dominio: Dominio[], etapas: EtapaClave[] = ['identidad']) {
  const fila = (g: string, fase: string, destino: string) =>
    dominio.find((d) => d.grupo === g && d.fase === fase && d.posicion_origen === 'A' && d.posicion_destino === destino)
  const todos: SetClave[] = [...new Set(grupos)]
    .flatMap((g) => {
      const s = leerSet(g)
      return s ? [{ grupo: g, ...s }] : []
    })
    .sort((a, b) => a.n - b.n)
    .map((s) => {
      const destino = destinoEtapa(s.etapa)
      if (s.rol === 'enseñar') return { ...s, resultado: fila(s.grupo, 'entrenamiento', destino)?.dominado ? ('aprendido' as const) : ('pendiente' as const) }
      const f = fila(s.grupo, 'generalizacion', destino)
      const resultado = !f ? 'pendiente' : f.dominado && !f.via_entrenamiento ? 'superado' : 'fallado'
      return { ...s, resultado: resultado as SetClave['resultado'] }
    })
  const usadas: EtapaClave[] = etapas.length ? etapas : ['identidad']
  // Una etapa está abstraída con sus dos últimas pruebas superadas a la primera
  const abstraidaEtapa = (e: EtapaClave) => {
    const ultimas = todos.filter((s) => s.etapa === e && s.rol === 'probar').slice(-2)
    return ultimas.length === 2 && ultimas.every((s) => s.resultado === 'superado')
  }
  const porEtapa: EstadoEtapaClave[] = usadas.map((e) => ({ etapa: e, abstraida: abstraidaEtapa(e), empezada: todos.some((s) => s.etapa === e) }))
  const etapaActual = porEtapa.find((x) => !x.abstraida)?.etapa ?? null
  const abstraida = etapaActual === null
  const sets = etapaActual ? todos.filter((s) => s.etapa === etapaActual) : todos
  const pruebas = sets.filter((s) => s.rol === 'probar')
  const ultimo = sets.at(-1)
  const actual = !abstraida && ultimo && ultimo.resultado === 'pendiente' ? ultimo.grupo : null
  let crear: { rol: RolSet; etapa: EtapaClave; mismasImagenesDe?: string } | null = null
  if (etapaActual) {
    if (!ultimo) crear = { rol: 'enseñar', etapa: etapaActual }
    else if (ultimo.resultado === 'aprendido' || ultimo.resultado === 'superado') crear = { rol: 'probar', etapa: etapaActual }
    else if (ultimo.resultado === 'fallado') crear = { rol: 'enseñar', etapa: etapaActual, mismasImagenesDe: ultimo.grupo }
  }
  const superadasSeguidas = (() => {
    let k = 0
    for (let i = pruebas.length - 1; i >= 0 && pruebas[i].resultado === 'superado'; i--) k++
    return k
  })()
  return { sets: todos, abstraida, actual, crear, superadasSeguidas, etapaActual, porEtapa, siguienteN: (todos.at(-1)?.n ?? 0) + 1 }
}
