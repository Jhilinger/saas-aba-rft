// Sets del terapeuta en Naming (usuario, 2026-12-21). El terapeuta crea cada set eligiendo de 3 a
// 10 ítems de la categoría (del banco de la app, del centro o del alumno). Cada ítem tiene 4
// versiones (4 fotos distintas): la 1, la 2 y la 3 se alternan al enseñar y la 4 no se enseña
// nunca: es la de la prueba de generalización. El set pasa solo por tres fases:
//   Receptivo («Toca…», A→B, forma oyente) → Expresivo («¿Qué es?», B→A, forma hablante) →
//   Generalización (las dos funciones con la versión 4, sin refuerzo).
// Receptivo y expresivo son entrenamiento y se dominan con el criterio del programa; la
// generalización se supera si las dos funciones llegan al criterio en la prueba.
// Cada set es un grupo «Set NN» de clases con A = nombre dicho y B = imagen.

export const MIN_SET = 3
export const MAX_SET = 10
export const VERSIONES = 4
// Versiones que se enseñan; la última se reserva para la prueba
export const VERSIONES_ENSENAR = [1, 2, 3]
export const VERSION_PRUEBA = 4
// Fotos en pantalla en «Toca…» (receptivo y prueba): 3 por defecto; el terapeuta puede subir hasta
// el tamaño del set para aumentar la dificultad (usuario, 2026-12-21). Se guarda en las clases del
// set (clases_rft.generado.opciones)
export const OPCIONES_MIN = 3
export function leerOpciones(generado: unknown, items: number) {
  const n = generado && typeof generado === 'object' ? (generado as { opciones?: unknown }).opciones : null
  return typeof n === 'number' && Number.isInteger(n) ? Math.max(OPCIONES_MIN, Math.min(n, items)) : Math.min(OPCIONES_MIN, items)
}

export const nombreSet = (n: number) => `Set ${String(n).padStart(2, '0')}`
export function leerSet(grupo: string): number | null {
  const m = /^Set (\d+)$/.exec(grupo)
  return m ? Number(m[1]) : null
}
export const esGrupoSet = (grupo: string) => leerSet(grupo) !== null

export const FASES_SET = ['receptivo', 'expresivo', 'generalizacion'] as const
export type FaseSet = (typeof FASES_SET)[number]
export type Forma = 'oyente' | 'hablante'
export type PasoSet = { fase: 'entrenamiento' | 'generalizacion'; origen: 'A' | 'B'; destino: 'A' | 'B'; forma: Forma }

const RECEPTIVO: PasoSet = { fase: 'entrenamiento', origen: 'A', destino: 'B', forma: 'oyente' }
const EXPRESIVO: PasoSet = { fase: 'entrenamiento', origen: 'B', destino: 'A', forma: 'hablante' }
// Primero «¿Qué es?»: si fuera después, el «Toca…» le habría dado el nombre justo antes
export const PASOS_SET: Record<FaseSet, PasoSet[]> = {
  receptivo: [RECEPTIVO],
  expresivo: [EXPRESIVO],
  generalizacion: [
    { fase: 'generalizacion', origen: 'B', destino: 'A', forma: 'hablante' },
    { fase: 'generalizacion', origen: 'A', destino: 'B', forma: 'oyente' },
  ],
}
export const pasoForma = (fase: FaseSet, forma: Forma) => PASOS_SET[fase].find((p) => p.forma === forma) ?? PASOS_SET[fase][0]

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; forma_respuesta?: string | null }

const fila = (dominio: Dominio[], grupo: string, p: PasoSet) =>
  dominio.find((d) => d.grupo === grupo && d.fase === p.fase && d.posicion_origen === p.origen && d.posicion_destino === p.destino && (d.forma_respuesta ?? 'oyente') === p.forma)

// Fase en curso del set (null: aprendido), las hechas y si la última prueba no se superó
export function estadoSet(grupo: string, dominio: Dominio[]) {
  const hechas: FaseSet[] = []
  let fase: FaseSet | null = null
  let generalizacionFallada = false
  for (const f of FASES_SET) {
    const filas = PASOS_SET[f].map((p) => fila(dominio, grupo, p))
    if (filas.every((x) => x?.dominado)) {
      hechas.push(f)
      continue
    }
    fase = f
    generalizacionFallada = f === 'generalizacion' && filas.some((x) => x && !x.dominado)
    break
  }
  return { fase, hechas, aprendido: fase === null, generalizacionFallada }
}

// Siguiente número de set del programa
export const siguienteSet = (grupos: string[]) => Math.max(0, ...grupos.map((g) => leerSet(g) ?? 0)) + 1

// Versiones de un ítem que tiene imágenes (1–4). Los dibujos de la app (colores, formas,
// números) son el mismo en las cuatro: cuentan como completos
export function versionesDe(ejemplares: Record<string, string> | undefined, dibujo: boolean) {
  if (dibujo) return VERSIONES
  return [1, 2, 3, 4].filter((n) => ejemplares?.[String(n)]).length
}
