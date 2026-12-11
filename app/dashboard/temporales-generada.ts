// «Derivar Relaciones Temporales»: programa por marco generado por la app (decidido con el
// usuario el 2026-12-12, tras revisar Neufeld, Stewart y McElwee, 2023; Barry, Neufeld y
// Stewart, 2024). Etapas en orden, cada una requisito de la siguiente; en cada una se enseña
// un set y se prueba con otro nuevo:
//   Clave (no arbitraria): dos imágenes que aparecen una tras otra, tres, viñetas de sucesos
//     y todo mezclado; preguntas de tocar, de sí/no y de hablante (Barry).
//   Vínculo: dos símbolos y la relación dicha; la mitad de las frases en orden contrario
//     («este va después que este»), porque el orden de mención es un orden temporal que
//     choca con «después» (Neufeld et al., 2023); transformación tocando en el orden en que van.
//   Redes: tres símbolos con «antes» y «después» mezclados.
// Un test fallado vuelve a enseñar ese set; dos seguidos en vínculo o redes → puente con una
// línea del tiempo donde cada símbolo cae en su hueco al decir la frase.

import { leerSecuencia } from './secuencia-rft'
import type { Json } from '@/database.types'

export const PREFIJO_TEMPORALES = 'Temporales '
export const ETAPAS_TEMPORALES = ['dos', 'tres', 'vinetas', 'mezcladas', 'vinculo', 'redes'] as const
export type EtapaTemporal = (typeof ETAPAS_TEMPORALES)[number]
export type TipoSetTemporal = 'enseñar' | 'probar' | 'puente'
export type FaseTemporal = 'clave' | 'vinculo' | 'redes'

export const faseEtapaTemporal = (e: EtapaTemporal): FaseTemporal => (e === 'vinculo' ? 'vinculo' : e === 'redes' ? 'redes' : 'clave')
export const conSimbolosTemporal = (e: EtapaTemporal) => faseEtapaTemporal(e) !== 'clave'

export function nombreTemporal(n: number, etapa: EtapaTemporal, tipo: TipoSetTemporal) {
  return `${PREFIJO_TEMPORALES}${String(n).padStart(2, '0')} · ${etapa} ${tipo}`
}

const RE = new RegExp(`^Temporales (\\d+) · (${ETAPAS_TEMPORALES.join('|')}) (enseñar|probar|puente)$`)
export function leerTemporal(grupo: string): { n: number; etapa: EtapaTemporal; tipo: TipoSetTemporal } | null {
  const m = RE.exec(grupo)
  return m ? { n: Number(m[1]), etapa: m[2] as EtapaTemporal, tipo: m[3] as TipoSetTemporal } : null
}
export const esGrupoTemporal = (grupo: string) => leerTemporal(grupo) !== null

export function usaTemporalesGenerada(secuencia: Json | null | undefined) {
  return leerSecuencia(secuencia).some((p) => p.grupo?.startsWith('Temporales *'))
}

// Un solo paso por set: enseñar y puente = entrenamiento; probar = generalización
export const pasoSetTemporal = (tipo: TipoSetTemporal) => ({ fase: tipo === 'probar' ? 'generalizacion' : 'entrenamiento', origen: 'A', destino: 'B', test: tipo === 'probar' })

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null; forma_respuesta?: string | null }

export type SetTemporal = { grupo: string; n: number; etapa: EtapaTemporal; tipo: TipoSetTemporal; resultado: 'pendiente' | 'aprendido' | 'superado' | 'fallado' }

export function estadoTemporales(grupos: string[], dominio: Dominio[]) {
  const sets: SetTemporal[] = [...new Set(grupos)]
    .flatMap((g) => {
      const s = leerTemporal(g)
      if (!s) return []
      const p = pasoSetTemporal(s.tipo)
      const f = dominio.find((d) => d.grupo === g && d.fase === p.fase && d.posicion_origen === p.origen && d.posicion_destino === p.destino && (d.forma_respuesta ?? 'oyente') === 'oyente')
      const resultado: SetTemporal['resultado'] = !p.test ? (f?.dominado ? 'aprendido' : 'pendiente') : !f ? 'pendiente' : f.dominado && !f.via_entrenamiento ? 'superado' : 'fallado'
      return [{ grupo: g, ...s, resultado }]
    })
    .sort((a, b) => a.n - b.n)

  // Etapa superada: alguna prueba suya superada a la primera
  const superadas = new Set(sets.filter((s) => s.tipo === 'probar' && s.resultado === 'superado').map((s) => s.etapa))
  const etapaActual = ETAPAS_TEMPORALES.find((e) => !superadas.has(e)) ?? null
  const deEtapa = etapaActual ? sets.filter((s) => s.etapa === etapaActual) : []
  const ultimo = deEtapa.at(-1)
  const actual = ultimo && ultimo.resultado === 'pendiente' ? ultimo : null

  let crear: { etapa: EtapaTemporal; tipo: TipoSetTemporal; mismosDe?: string } | null = null
  if (etapaActual && !actual) {
    if (!ultimo) crear = { etapa: etapaActual, tipo: 'enseñar' }
    else if (ultimo.tipo !== 'probar' && ultimo.resultado === 'aprendido') crear = { etapa: etapaActual, tipo: ultimo.tipo === 'puente' ? 'enseñar' : 'probar', mismosDe: ultimo.tipo === 'puente' ? ultimo.grupo : undefined }
    else if (ultimo.tipo === 'probar' && ultimo.resultado === 'fallado') {
      // Dos pruebas falladas seguidas en vínculo o redes: puente con la línea del tiempo
      const pruebas = deEtapa.filter((s) => s.tipo === 'probar')
      const dosFallos = pruebas.length >= 2 && pruebas.at(-2)!.resultado === 'fallado'
      crear = { etapa: etapaActual, tipo: conSimbolosTemporal(etapaActual) && dosFallos ? 'puente' : 'enseñar', mismosDe: ultimo.grupo }
    }
  }
  const fase = etapaActual ? faseEtapaTemporal(etapaActual) : null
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
