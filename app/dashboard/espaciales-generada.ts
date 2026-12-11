// «Derivar Relaciones Espaciales»: programa por marco generado por la app (decidido con el
// usuario el 2026-12-11, tras revisar May et al., 2017; Luke et al., 2011; Gibbs et al., 2023).
// Etapas en orden, cada una requisito de la siguiente; en cada una se enseña un set y se
// prueba con otro nuevo:
//   Clave (no arbitraria, escenas del banco): encima/debajo, dentro/fuera, delante/detrás,
//     izquierda/derecha (desde el alumno), decir la relación (elegir la palabra, preguntando
//     por un objeto y por el otro) y todas mezcladas. Dentro/fuera solo aquí.
//   Vínculo (símbolos, sin ver la escena): pregunta inversa, colocar en una cuadrícula y
//     transformación con una función por dimensión (agua desde arriba, llegar de frente,
//     leer de izquierda a derecha).
//   Redes: tres símbolos en una dimensión, en dos dimensiones y, opcional, la red de cuatro
//     de May (A izq B, B encima C, C dcha D → A encima D).
// Un test fallado vuelve a enseñar ese set; dos seguidos en vínculo o redes → puente con la
// cuadrícula rellenándose a la vista (la ayuda de May) y después enseñar.

import { leerSecuencia } from './secuencia-rft'
import type { Json } from '@/database.types'

export const PREFIJO_ESPACIALES = 'Espaciales '
export const ETAPAS_ESPACIALES = ['encima', 'dentro', 'delante', 'lados', 'decir', 'mezcladas', 'vinculo', 'una', 'dos', 'cuatro'] as const
export type EtapaEspacial = (typeof ETAPAS_ESPACIALES)[number]
// La red de cuatro es opcional: el programa se da por terminado sin ella
export const ETAPA_OPCIONAL: EtapaEspacial = 'cuatro'
export type TipoSetEspacial = 'enseñar' | 'probar' | 'puente'
export type FaseEspacial = 'clave' | 'vinculo' | 'redes'

export const faseEtapaEspacial = (e: EtapaEspacial): FaseEspacial => (e === 'vinculo' ? 'vinculo' : e === 'una' || e === 'dos' || e === 'cuatro' ? 'redes' : 'clave')
export const conSimbolos = (e: EtapaEspacial) => faseEtapaEspacial(e) !== 'clave'

export function nombreEspacial(n: number, etapa: EtapaEspacial, tipo: TipoSetEspacial) {
  return `${PREFIJO_ESPACIALES}${String(n).padStart(2, '0')} · ${etapa} ${tipo}`
}

const RE = new RegExp(`^Espaciales (\\d+) · (${ETAPAS_ESPACIALES.join('|')}) (enseñar|probar|puente)$`)
export function leerEspacial(grupo: string): { n: number; etapa: EtapaEspacial; tipo: TipoSetEspacial } | null {
  const m = RE.exec(grupo)
  return m ? { n: Number(m[1]), etapa: m[2] as EtapaEspacial, tipo: m[3] as TipoSetEspacial } : null
}
export const esGrupoEspacial = (grupo: string) => leerEspacial(grupo) !== null

export function usaEspacialesGenerada(secuencia: Json | null | undefined) {
  return leerSecuencia(secuencia).some((p) => p.grupo?.startsWith('Espaciales *'))
}

// Un solo paso por set: enseñar y puente = entrenamiento; probar = generalización
export const pasoSetEspacial = (tipo: TipoSetEspacial) => ({ fase: tipo === 'probar' ? 'generalizacion' : 'entrenamiento', origen: 'A', destino: 'B', test: tipo === 'probar' })

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null; forma_respuesta?: string | null }

export type SetEspacial = { grupo: string; n: number; etapa: EtapaEspacial; tipo: TipoSetEspacial; resultado: 'pendiente' | 'aprendido' | 'superado' | 'fallado' }

export function estadoEspaciales(grupos: string[], dominio: Dominio[]) {
  const sets: SetEspacial[] = [...new Set(grupos)]
    .flatMap((g) => {
      const s = leerEspacial(g)
      if (!s) return []
      const p = pasoSetEspacial(s.tipo)
      const f = dominio.find((d) => d.grupo === g && d.fase === p.fase && d.posicion_origen === p.origen && d.posicion_destino === p.destino && (d.forma_respuesta ?? 'oyente') === 'oyente')
      const resultado: SetEspacial['resultado'] = !p.test ? (f?.dominado ? 'aprendido' : 'pendiente') : !f ? 'pendiente' : f.dominado && !f.via_entrenamiento ? 'superado' : 'fallado'
      return [{ grupo: g, ...s, resultado }]
    })
    .sort((a, b) => a.n - b.n)

  // Etapa superada: alguna prueba suya superada a la primera. La opcional solo entra si se ha empezado
  const superadas = new Set(sets.filter((s) => s.tipo === 'probar' && s.resultado === 'superado').map((s) => s.etapa))
  const opcionalEmpezada = sets.some((s) => s.etapa === ETAPA_OPCIONAL)
  const etapaActual = ETAPAS_ESPACIALES.find((e) => !superadas.has(e) && (e !== ETAPA_OPCIONAL || opcionalEmpezada)) ?? null
  const deEtapa = etapaActual ? sets.filter((s) => s.etapa === etapaActual) : []
  const ultimo = deEtapa.at(-1)
  const actual = ultimo && ultimo.resultado === 'pendiente' ? ultimo : null

  let crear: { etapa: EtapaEspacial; tipo: TipoSetEspacial; mismosDe?: string } | null = null
  if (etapaActual && !actual) {
    if (!ultimo) crear = { etapa: etapaActual, tipo: 'enseñar' }
    else if (ultimo.tipo !== 'probar' && ultimo.resultado === 'aprendido') crear = { etapa: etapaActual, tipo: ultimo.tipo === 'puente' ? 'enseñar' : 'probar', mismosDe: ultimo.tipo === 'puente' ? ultimo.grupo : undefined }
    else if (ultimo.tipo === 'probar' && ultimo.resultado === 'fallado') {
      // Dos pruebas falladas seguidas en vínculo o redes: puente con la cuadrícula a la vista
      const pruebas = deEtapa.filter((s) => s.tipo === 'probar')
      const dosFallos = pruebas.length >= 2 && pruebas.at(-2)!.resultado === 'fallado'
      crear = { etapa: etapaActual, tipo: conSimbolos(etapaActual) && dosFallos ? 'puente' : 'enseñar', mismosDe: ultimo.grupo }
    }
  }
  const fase = etapaActual ? faseEtapaEspacial(etapaActual) : null
  return {
    sets,
    etapaActual,
    fase,
    clave: etapaActual === null || fase !== 'clave',
    vinculo: etapaActual === null || fase === 'redes',
    redes: etapaActual === null,
    // Terminadas las obligatorias, se puede hacer la red de cuatro (opcional)
    puedeCuatro: etapaActual === null && !opcionalEmpezada,
    cuatroHecha: superadas.has(ETAPA_OPCIONAL),
    actual,
    crear,
    siguienteN: (sets.at(-1)?.n ?? 0) + 1,
  }
}
