// «Derivar Relaciones de Distinción»: programa por marco generado por la app (decidido con
// el usuario el 2026-12-11, tras revisar Luciano et al., 2009, 6.3; Dunne et al., 2014,
// estudio 3; Hayes et al., 2001, 2.4.3). Etapas en orden, cada una requisito de la
// siguiente; en cada una se enseña un set y se prueba con otro nuevo:
//   Clave (no arbitraria, figuras): igual y diferente; por dimensión (color, forma, tamaño);
//     dimensiones mezcladas; tarjeta boca abajo (se dice la relación y se da la vuelta al
//     responder); tres tarjetas (la tercera, «no se sabe» si las dos relaciones son de
//     distinción).
//   Vínculo: objeto de color conocido y símbolo; la relación se dice con su dimensión («Este
//     es de un color diferente que la fresa»); se pregunta la inversa, la transformación
//     («¿Este es de color rojo?» → No) y una dimensión no dicha («¿Es del mismo tamaño que la
//     fresa?» → No se sabe). Antes de cada set, comprobar que conoce los colores.
//   Redes: tres símbolos; primero solo redes que se pueden determinar y después también las
//     de dos distinciones («no se sabe»).
// «Lo mismo» y «diferente» van mezclados en todas. Un test fallado vuelve a enseñar ese set;
// dos seguidos en vínculo o redes → puente con tarjetas boca abajo y después enseñar.

import { leerSecuencia } from './secuencia-rft'
import type { Json } from '@/database.types'

export const PREFIJO_DISTINCION = 'Distinción '
export const ETAPAS_DISTINCION = ['igual', 'dimension', 'mezcladas', 'tapado', 'tres', 'vinculo', 'redes', 'indeterminadas'] as const
export type EtapaDistincion = (typeof ETAPAS_DISTINCION)[number]
export type TipoSetDistincion = 'enseñar' | 'probar' | 'puente'
export type FaseDistincion = 'clave' | 'vinculo' | 'redes'

export const faseEtapaDistincion = (e: EtapaDistincion): FaseDistincion => (e === 'vinculo' ? 'vinculo' : e === 'redes' || e === 'indeterminadas' ? 'redes' : 'clave')
// Las etapas de la clave usan figuras que genera la tableta: el set no guarda estímulos
export const conEstimulos = (e: EtapaDistincion) => faseEtapaDistincion(e) !== 'clave'

export function nombreDistincion(n: number, etapa: EtapaDistincion, tipo: TipoSetDistincion) {
  return `${PREFIJO_DISTINCION}${String(n).padStart(2, '0')} · ${etapa} ${tipo}`
}

const RE = new RegExp(`^Distinción (\\d+) · (${ETAPAS_DISTINCION.join('|')}) (enseñar|probar|puente)$`)
export function leerDistincion(grupo: string): { n: number; etapa: EtapaDistincion; tipo: TipoSetDistincion } | null {
  const m = RE.exec(grupo)
  return m ? { n: Number(m[1]), etapa: m[2] as EtapaDistincion, tipo: m[3] as TipoSetDistincion } : null
}
export const esGrupoDistincion = (grupo: string) => leerDistincion(grupo) !== null

export function usaDistincionGenerada(secuencia: Json | null | undefined) {
  return leerSecuencia(secuencia).some((p) => p.grupo?.startsWith('Distinción *'))
}

// Un solo paso por set: enseñar y puente = entrenamiento; probar = generalización
export const pasoSetDistincion = (tipo: TipoSetDistincion) => ({ fase: tipo === 'probar' ? 'generalizacion' : 'entrenamiento', origen: 'A', destino: 'B', test: tipo === 'probar' })

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null; forma_respuesta?: string | null }

export type SetDistincion = { grupo: string; n: number; etapa: EtapaDistincion; tipo: TipoSetDistincion; resultado: 'pendiente' | 'aprendido' | 'superado' | 'fallado' }

export function estadoDistincion(grupos: string[], dominio: Dominio[]) {
  const sets: SetDistincion[] = [...new Set(grupos)]
    .flatMap((g) => {
      const s = leerDistincion(g)
      if (!s) return []
      const p = pasoSetDistincion(s.tipo)
      const f = dominio.find((d) => d.grupo === g && d.fase === p.fase && d.posicion_origen === p.origen && d.posicion_destino === p.destino && (d.forma_respuesta ?? 'oyente') === 'oyente')
      const resultado: SetDistincion['resultado'] = !p.test ? (f?.dominado ? 'aprendido' : 'pendiente') : !f ? 'pendiente' : f.dominado && !f.via_entrenamiento ? 'superado' : 'fallado'
      return [{ grupo: g, ...s, resultado }]
    })
    .sort((a, b) => a.n - b.n)

  // Etapa superada: alguna prueba suya superada a la primera
  const superadas = new Set(sets.filter((s) => s.tipo === 'probar' && s.resultado === 'superado').map((s) => s.etapa))
  const etapaActual = ETAPAS_DISTINCION.find((e) => !superadas.has(e)) ?? null
  const deEtapa = etapaActual ? sets.filter((s) => s.etapa === etapaActual) : []
  const ultimo = deEtapa.at(-1)
  const actual = ultimo && ultimo.resultado === 'pendiente' ? ultimo : null

  let crear: { etapa: EtapaDistincion; tipo: TipoSetDistincion; mismosDe?: string } | null = null
  if (etapaActual && !actual) {
    if (!ultimo) crear = { etapa: etapaActual, tipo: 'enseñar' }
    else if (ultimo.tipo !== 'probar' && ultimo.resultado === 'aprendido') crear = { etapa: etapaActual, tipo: ultimo.tipo === 'puente' ? 'enseñar' : 'probar', mismosDe: ultimo.tipo === 'puente' ? ultimo.grupo : undefined }
    else if (ultimo.tipo === 'probar' && ultimo.resultado === 'fallado') {
      // Dos pruebas falladas seguidas en vínculo o redes: puente no arbitrario
      const pruebas = deEtapa.filter((s) => s.tipo === 'probar')
      const dosFallos = pruebas.length >= 2 && pruebas.at(-2)!.resultado === 'fallado'
      crear = { etapa: etapaActual, tipo: conEstimulos(etapaActual) && dosFallos ? 'puente' : 'enseñar', mismosDe: ultimo.grupo }
    }
  }
  const fase = etapaActual ? faseEtapaDistincion(etapaActual) : null
  return {
    sets,
    etapaActual,
    fase,
    clave: etapaActual === null || fase !== 'clave',
    vinculo: etapaActual === null || fase === 'redes',
    redes: etapaActual === null,
    actual,
    crear,
    siguienteN: (sets.at(-1)?.n ?? 0) + 1,
  }
}
