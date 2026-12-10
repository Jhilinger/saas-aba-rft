// «Derivar Relaciones de Comparación»: programa por marco generado por la app (decidido con
// el usuario el 2026-12-10, tras revisar Barnes-Holmes et al., 2004; Berens y Hayes, 2007;
// Gorham et al., 2009; Dunne et al., 2014). Etapas en orden, cada una requisito de la
// siguiente; en cada una se enseña un set y se prueba con otro nuevo:
//   Clave (no arbitraria, imágenes generadas): cantidad («¿Dónde hay más?»), dimensiones
//     (tamaño, longitud, altura), el mismo más y menos (tres magnitudes en parejas) y
//     extremos (tres cantidades: «¿Aquí hay más o menos que aquí?»).
//   Vínculo: dos monedas idénticas; la relación se dice en cada ensayo («Esta moneda compra
//     más caramelos que esta») y se pregunta «¿Cuál te llevarías para comprar más / menos
//     caramelos?». La tableta ilumina cada moneda al nombrarla (el terapeuta pasa los trozos).
//   Redes: tres monedas, cuatro y cinco, no contiguas (solo la 2.ª y la 4.ª) y sin orden.
// Los valores se sortean en cada ensayo: nada se guarda por moneda. Un test fallado vuelve
// a enseñar ese set; dos seguidos en una etapa de monedas → puente (montones de caramelos
// sobre las monedas) y después enseñar.

import { leerSecuencia } from './secuencia-rft'
import type { Json } from '@/database.types'

export const PREFIJO_COMPARACION = 'Comparación '
export const ETAPAS_COMPARACION = ['cantidad', 'dimensiones', 'intermedio', 'extremos', 'dos', 'tres', 'cinco', 'no contiguas', 'sin orden'] as const
export type EtapaComparacion = (typeof ETAPAS_COMPARACION)[number]
export type TipoSet = 'enseñar' | 'probar' | 'puente'
export type FaseComparacion = 'clave' | 'vinculo' | 'redes'

export const faseEtapa = (e: EtapaComparacion): FaseComparacion =>
  e === 'cantidad' || e === 'dimensiones' || e === 'intermedio' || e === 'extremos' ? 'clave' : e === 'dos' ? 'vinculo' : 'redes'
export const conMonedas = (e: EtapaComparacion) => faseEtapa(e) !== 'clave'
// Monedas que se ven en cada etapa
export const monedasEtapa = (e: EtapaComparacion) => (e === 'dos' ? 2 : e === 'tres' ? 3 : e === 'cinco' ? 5 : e === 'no contiguas' ? 4 : e === 'sin orden' ? 4 : 0)

export function nombreComparacion(n: number, etapa: EtapaComparacion, tipo: TipoSet) {
  return `${PREFIJO_COMPARACION}${String(n).padStart(2, '0')} · ${etapa} ${tipo}`
}

const RE = new RegExp(`^Comparación (\\d+) · (${ETAPAS_COMPARACION.join('|')}) (enseñar|probar|puente)$`)
export function leerComparacion(grupo: string): { n: number; etapa: EtapaComparacion; tipo: TipoSet } | null {
  const m = RE.exec(grupo)
  return m ? { n: Number(m[1]), etapa: m[2] as EtapaComparacion, tipo: m[3] as TipoSet } : null
}
export const esGrupoComparacion = (grupo: string) => leerComparacion(grupo) !== null

export function usaComparacionGenerada(secuencia: Json | null | undefined) {
  return leerSecuencia(secuencia).some((p) => p.grupo?.startsWith('Comparación *'))
}

// Un solo paso por set: enseñar y puente = entrenamiento; probar = generalización
export const pasoSet = (tipo: TipoSet) => ({ fase: tipo === 'probar' ? 'generalizacion' : 'entrenamiento', origen: 'A', destino: 'B', test: tipo === 'probar' })

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null; forma_respuesta?: string | null }

export type SetComparacion = { grupo: string; n: number; etapa: EtapaComparacion; tipo: TipoSet; resultado: 'pendiente' | 'aprendido' | 'superado' | 'fallado' }

export function estadoComparacion(grupos: string[], dominio: Dominio[]) {
  const sets: SetComparacion[] = [...new Set(grupos)]
    .flatMap((g) => {
      const s = leerComparacion(g)
      if (!s) return []
      const p = pasoSet(s.tipo)
      const f = dominio.find((d) => d.grupo === g && d.fase === p.fase && d.posicion_origen === p.origen && d.posicion_destino === p.destino && (d.forma_respuesta ?? 'oyente') === 'oyente')
      const resultado: SetComparacion['resultado'] = !p.test ? (f?.dominado ? 'aprendido' : 'pendiente') : !f ? 'pendiente' : f.dominado && !f.via_entrenamiento ? 'superado' : 'fallado'
      return [{ grupo: g, ...s, resultado }]
    })
    .sort((a, b) => a.n - b.n)

  // Etapa superada: alguna prueba suya superada a la primera
  const superadas = new Set(sets.filter((s) => s.tipo === 'probar' && s.resultado === 'superado').map((s) => s.etapa))
  const etapaActual = ETAPAS_COMPARACION.find((e) => !superadas.has(e)) ?? null
  const deEtapa = etapaActual ? sets.filter((s) => s.etapa === etapaActual) : []
  const ultimo = deEtapa.at(-1)
  const actual = ultimo && ultimo.resultado === 'pendiente' ? ultimo : null

  let crear: { etapa: EtapaComparacion; tipo: TipoSet; mismosDe?: string } | null = null
  if (etapaActual && !actual) {
    if (!ultimo) crear = { etapa: etapaActual, tipo: 'enseñar' }
    else if (ultimo.tipo !== 'probar' && ultimo.resultado === 'aprendido') crear = { etapa: etapaActual, tipo: ultimo.tipo === 'puente' ? 'enseñar' : 'probar', mismosDe: ultimo.tipo === 'puente' ? ultimo.grupo : undefined }
    else if (ultimo.tipo === 'probar' && ultimo.resultado === 'fallado') {
      // Dos pruebas falladas seguidas en una etapa de monedas: puente no arbitrario
      const pruebas = deEtapa.filter((s) => s.tipo === 'probar')
      const dosFallos = pruebas.length >= 2 && pruebas.at(-2)!.resultado === 'fallado'
      crear = { etapa: etapaActual, tipo: conMonedas(etapaActual) && dosFallos ? 'puente' : 'enseñar', mismosDe: ultimo.grupo }
    }
  }
  const fase = etapaActual ? faseEtapa(etapaActual) : null
  return {
    sets,
    etapaActual,
    fase,
    clave: !!etapaActual && faseEtapa(etapaActual) !== 'clave' ? true : etapaActual === null,
    vinculo: etapaActual === null || (fase === 'redes'),
    redes: etapaActual === null,
    actual,
    crear,
    siguienteN: (sets.at(-1)?.n ?? 0) + 1,
  }
}
