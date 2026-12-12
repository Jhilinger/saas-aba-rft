// «Derivar Relaciones Causales»: programa por marco generado por la app (decidido con el usuario
// el 2026-12-12, tras revisar la literatura: no hay estudios de enseñanza con niños; Hayes,
// Barnes-Holmes y Roche, 2001, 2.4.8: la causalidad combina comparación y jerarquía; «si…
// entonces» es asimétrico). Etapas en orden, cada una requisito de la siguiente; en cada una se
// enseña un set y se prueba con otro nuevo:
//   Clave (no arbitraria): «lo que hago yo» (el alumno toca botones de colores y cada uno
//     produce un efecto en la tableta), viñetas de causa y efecto, cadenas de dos efectos y
//     todo mezclado.
//   Vínculo: botones con símbolos desconocidos y la relación dicha («Este hace que salga la
//     estrella»); la mitad de las frases con el efecto primero («Sale la estrella si tocas
//     este»); transformación: tocar para conseguir el efecto.
//   Redes: dos símbolos encadenados con un efecto final.
//   Opcional, al terminar: dos causas y negación («No se sabe»).
// Un test fallado vuelve a enseñar ese set; dos seguidos en vínculo o redes → puente con una
// máquina de cables visibles entre cada causa y su efecto.

import { leerSecuencia } from './secuencia-rft'
import type { Json } from '@/database.types'

export const PREFIJO_CAUSALES = 'Causales '
export const ETAPAS_CAUSALES = ['yo', 'vinetas', 'cadenas', 'mezcladas', 'vinculo', 'redes', 'dos'] as const
export type EtapaCausal = (typeof ETAPAS_CAUSALES)[number]
export const ETAPA_OPCIONAL_CAUSAL: EtapaCausal = 'dos'
export type TipoSetCausal = 'enseñar' | 'probar' | 'puente'
export type FaseCausal = 'clave' | 'vinculo' | 'redes'

export const faseEtapaCausal = (e: EtapaCausal): FaseCausal => (e === 'vinculo' ? 'vinculo' : e === 'redes' || e === 'dos' ? 'redes' : 'clave')
export const conSimbolosCausal = (e: EtapaCausal) => faseEtapaCausal(e) !== 'clave'

export function nombreCausal(n: number, etapa: EtapaCausal, tipo: TipoSetCausal) {
  return `${PREFIJO_CAUSALES}${String(n).padStart(2, '0')} · ${etapa} ${tipo}`
}

const RE = new RegExp(`^Causales (\\d+) · (${ETAPAS_CAUSALES.join('|')}) (enseñar|probar|puente)$`)
export function leerCausal(grupo: string): { n: number; etapa: EtapaCausal; tipo: TipoSetCausal } | null {
  const m = RE.exec(grupo)
  return m ? { n: Number(m[1]), etapa: m[2] as EtapaCausal, tipo: m[3] as TipoSetCausal } : null
}
export const esGrupoCausal = (grupo: string) => leerCausal(grupo) !== null

export function usaCausalesGenerada(secuencia: Json | null | undefined) {
  return leerSecuencia(secuencia).some((p) => p.grupo?.startsWith('Causales *'))
}

// Un solo paso por set: enseñar y puente = entrenamiento; probar = generalización
export const pasoSetCausal = (tipo: TipoSetCausal) => ({ fase: tipo === 'probar' ? 'generalizacion' : 'entrenamiento', origen: 'A', destino: 'B', test: tipo === 'probar' })

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null; forma_respuesta?: string | null }

export type SetCausal = { grupo: string; n: number; etapa: EtapaCausal; tipo: TipoSetCausal; resultado: 'pendiente' | 'aprendido' | 'superado' | 'fallado' }

export function estadoCausales(grupos: string[], dominio: Dominio[]) {
  const sets: SetCausal[] = [...new Set(grupos)]
    .flatMap((g) => {
      const s = leerCausal(g)
      if (!s) return []
      const p = pasoSetCausal(s.tipo)
      const f = dominio.find((d) => d.grupo === g && d.fase === p.fase && d.posicion_origen === p.origen && d.posicion_destino === p.destino && (d.forma_respuesta ?? 'oyente') === 'oyente')
      const resultado: SetCausal['resultado'] = !p.test ? (f?.dominado ? 'aprendido' : 'pendiente') : !f ? 'pendiente' : f.dominado && !f.via_entrenamiento ? 'superado' : 'fallado'
      return [{ grupo: g, ...s, resultado }]
    })
    .sort((a, b) => a.n - b.n)

  // Etapa superada: alguna prueba suya superada a la primera. La opcional solo entra si se ha empezado
  const superadas = new Set(sets.filter((s) => s.tipo === 'probar' && s.resultado === 'superado').map((s) => s.etapa))
  const opcionalEmpezada = sets.some((s) => s.etapa === ETAPA_OPCIONAL_CAUSAL)
  const etapaActual = ETAPAS_CAUSALES.find((e) => !superadas.has(e) && (e !== ETAPA_OPCIONAL_CAUSAL || opcionalEmpezada)) ?? null
  const deEtapa = etapaActual ? sets.filter((s) => s.etapa === etapaActual) : []
  const ultimo = deEtapa.at(-1)
  const actual = ultimo && ultimo.resultado === 'pendiente' ? ultimo : null

  let crear: { etapa: EtapaCausal; tipo: TipoSetCausal; mismosDe?: string } | null = null
  if (etapaActual && !actual) {
    if (!ultimo) crear = { etapa: etapaActual, tipo: 'enseñar' }
    else if (ultimo.tipo !== 'probar' && ultimo.resultado === 'aprendido') crear = { etapa: etapaActual, tipo: ultimo.tipo === 'puente' ? 'enseñar' : 'probar', mismosDe: ultimo.tipo === 'puente' ? ultimo.grupo : undefined }
    else if (ultimo.tipo === 'probar' && ultimo.resultado === 'fallado') {
      // Dos pruebas falladas seguidas con símbolos: puente con la máquina de cables
      const pruebas = deEtapa.filter((s) => s.tipo === 'probar')
      const dosFallos = pruebas.length >= 2 && pruebas.at(-2)!.resultado === 'fallado'
      crear = { etapa: etapaActual, tipo: conSimbolosCausal(etapaActual) && dosFallos ? 'puente' : 'enseñar', mismosDe: ultimo.grupo }
    }
  }
  const fase = etapaActual ? faseEtapaCausal(etapaActual) : null
  return {
    sets,
    etapaActual,
    fase,
    clave: etapaActual === null || fase !== 'clave',
    vinculo: etapaActual === null || fase === 'redes',
    redes: etapaActual === null || etapaActual === ETAPA_OPCIONAL_CAUSAL,
    // Terminadas las obligatorias, se puede hacer la etapa de dos causas (opcional)
    puedeDos: etapaActual === null && !opcionalEmpezada,
    dosHecha: superadas.has(ETAPA_OPCIONAL_CAUSAL),
    actual,
    crear,
    siguienteN: (sets.at(-1)?.n ?? 0) + 1,
  }
}
