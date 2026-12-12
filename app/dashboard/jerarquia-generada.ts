// «Derivar Relaciones Jerárquicas»: programa por marco generado por la app (decidido con el
// usuario el 2026-12-12 tras revisar a Luciano y su grupo: Luciano et al., 2009, 6.5; Gil et al.,
// 2012, 2014; Villarroel, Luciano y Ruiz, 2024; Villarroel Carrasco y Luciano, manuscrito). Etapas
// en orden, cada una requisito de la siguiente; en cada una se enseña un set y se prueba con otro:
//   Clave (no arbitraria): cajas con objetos conocidos que dan su propiedad a lo que entra sin
//     quitarle la suya; dos cajas, caja con apartados (tres niveles), reorganizar los mismos
//     objetos con otro criterio y todo mezclado.
//   Vínculo: un miembro desconocido (símbolo) en una categoría conocida.
//   Redes: red inventada de tres niveles y dos ramas (como los Nurvani del manuscrito).
//   Opcional, al terminar: completar una red dibujada a medias (Luciano et al., 2009).
// Un test fallado vuelve a enseñar ese set; dos seguidos en vínculo o redes → puente con la red
// dibujada como cajas dentro de cajas.

import { leerSecuencia } from './secuencia-rft'
import type { Json } from '@/database.types'

export const PREFIJO_JERARQUIA = 'Jerarquía '
export const ETAPAS_JERARQUIA = ['cajas', 'apartados', 'reorganizar', 'mezcladas', 'vinculo', 'redes', 'completar'] as const
export type EtapaJer = (typeof ETAPAS_JERARQUIA)[number]
export const ETAPA_OPCIONAL_JER: EtapaJer = 'completar'
export type TipoSetJer = 'enseñar' | 'probar' | 'puente'
export type FaseJer = 'clave' | 'vinculo' | 'redes'

export const faseEtapaJer = (e: EtapaJer): FaseJer => (e === 'vinculo' ? 'vinculo' : e === 'redes' || e === 'completar' ? 'redes' : 'clave')
export const conSimbolosJer = (e: EtapaJer) => faseEtapaJer(e) !== 'clave'

export function nombreJer(n: number, etapa: EtapaJer, tipo: TipoSetJer) {
  return `${PREFIJO_JERARQUIA}${String(n).padStart(2, '0')} · ${etapa} ${tipo}`
}

const RE = new RegExp(`^Jerarquía (\\d+) · (${ETAPAS_JERARQUIA.join('|')}) (enseñar|probar|puente)$`)
export function leerJer(grupo: string): { n: number; etapa: EtapaJer; tipo: TipoSetJer } | null {
  const m = RE.exec(grupo)
  return m ? { n: Number(m[1]), etapa: m[2] as EtapaJer, tipo: m[3] as TipoSetJer } : null
}
export const esGrupoJer = (grupo: string) => leerJer(grupo) !== null

export function usaJerarquiaGenerada(secuencia: Json | null | undefined) {
  return leerSecuencia(secuencia).some((p) => p.grupo?.startsWith('Jerarquía *'))
}

// Un solo paso por set: enseñar y puente = entrenamiento; probar = generalización
export const pasoSetJer = (tipo: TipoSetJer) => ({ fase: tipo === 'probar' ? 'generalizacion' : 'entrenamiento', origen: 'A', destino: 'B', test: tipo === 'probar' })

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null; forma_respuesta?: string | null }

export type SetJer = { grupo: string; n: number; etapa: EtapaJer; tipo: TipoSetJer; resultado: 'pendiente' | 'aprendido' | 'superado' | 'fallado' }

export function estadoJerarquia(grupos: string[], dominio: Dominio[]) {
  const sets: SetJer[] = [...new Set(grupos)]
    .flatMap((g) => {
      const s = leerJer(g)
      if (!s) return []
      const p = pasoSetJer(s.tipo)
      const f = dominio.find((d) => d.grupo === g && d.fase === p.fase && d.posicion_origen === p.origen && d.posicion_destino === p.destino && (d.forma_respuesta ?? 'oyente') === 'oyente')
      const resultado: SetJer['resultado'] = !p.test ? (f?.dominado ? 'aprendido' : 'pendiente') : !f ? 'pendiente' : f.dominado && !f.via_entrenamiento ? 'superado' : 'fallado'
      return [{ grupo: g, ...s, resultado }]
    })
    .sort((a, b) => a.n - b.n)

  // Etapa superada: alguna prueba suya superada a la primera. La opcional solo entra si se ha empezado
  const superadas = new Set(sets.filter((s) => s.tipo === 'probar' && s.resultado === 'superado').map((s) => s.etapa))
  const opcionalEmpezada = sets.some((s) => s.etapa === ETAPA_OPCIONAL_JER)
  const etapaActual = ETAPAS_JERARQUIA.find((e) => !superadas.has(e) && (e !== ETAPA_OPCIONAL_JER || opcionalEmpezada)) ?? null
  const deEtapa = etapaActual ? sets.filter((s) => s.etapa === etapaActual) : []
  const ultimo = deEtapa.at(-1)
  const actual = ultimo && ultimo.resultado === 'pendiente' ? ultimo : null

  let crear: { etapa: EtapaJer; tipo: TipoSetJer; mismosDe?: string } | null = null
  if (etapaActual && !actual) {
    if (!ultimo) crear = { etapa: etapaActual, tipo: 'enseñar' }
    else if (ultimo.tipo !== 'probar' && ultimo.resultado === 'aprendido') crear = { etapa: etapaActual, tipo: ultimo.tipo === 'puente' ? 'enseñar' : 'probar', mismosDe: ultimo.tipo === 'puente' ? ultimo.grupo : undefined }
    else if (ultimo.tipo === 'probar' && ultimo.resultado === 'fallado') {
      // Dos pruebas falladas seguidas con símbolos: puente con las cajas dibujadas
      const pruebas = deEtapa.filter((s) => s.tipo === 'probar')
      const dosFallos = pruebas.length >= 2 && pruebas.at(-2)!.resultado === 'fallado'
      crear = { etapa: etapaActual, tipo: conSimbolosJer(etapaActual) && dosFallos ? 'puente' : 'enseñar', mismosDe: ultimo.grupo }
    }
  }
  const fase = etapaActual ? faseEtapaJer(etapaActual) : null
  return {
    sets,
    etapaActual,
    fase,
    clave: etapaActual === null || fase !== 'clave',
    vinculo: etapaActual === null || fase === 'redes',
    redes: etapaActual === null || etapaActual === ETAPA_OPCIONAL_JER,
    // Terminadas las obligatorias, se puede completar una red (opcional)
    puedeCompletar: etapaActual === null && !opcionalEmpezada,
    completarHecha: superadas.has(ETAPA_OPCIONAL_JER),
    actual,
    crear,
    siguienteN: (sets.at(-1)?.n ?? 0) + 1,
  }
}
