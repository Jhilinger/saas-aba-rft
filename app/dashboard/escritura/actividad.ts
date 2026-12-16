import type { Json } from '@/database.types'

// Escribir en la tableta: cada conjunto de un programa de grafomotricidad es un
// paso de retirada de la ayuda (conjuntos_estimulos_*.actividad_tablet). Los
// estímulos son los trazos («trazo:…» en concepto_imagen) o, en los programas
// de copia, el texto que se escribe con el tipo de letra del conjunto.

export type PasoEscritura = 1 | 2 | 3 | 4 | 5
export type Tamano = 'grande' | 'mediano' | 'normal'
export type Banda = 'ancha' | 'media' | 'estrecha'
export type TipoLetra = 'palo' | 'script' | 'ligada'
// dictado: sin modelo a la vista hasta acabar; la consigna es «Escribe…» (fases de dictado de «Escribir»)
export type ActividadTrazo = { tipo: 'trazo'; paso: PasoEscritura; tamano: Tamano; banda: Banda; feedback: boolean; letra?: TipoLetra; dictado?: boolean }

export const NOMBRE_PASO: Record<PasoEscritura, string> = {
  1: 'Repasar el trazo',
  2: 'Repasar los puntos',
  3: 'Inicio, flecha y final',
  4: 'Copiar del modelo',
  5: 'De memoria',
}
export const NOMBRE_TAMANO: Record<Tamano, string> = { grande: 'grande', mediano: 'mediano', normal: 'normal' }
export const NOMBRE_BANDA: Record<Banda, string> = { ancha: 'banda ancha', media: 'banda media', estrecha: 'banda estrecha' }
export const NOMBRE_LETRA: Record<TipoLetra, string> = { palo: 'mayúscula de palo', script: 'minúscula escolar', ligada: 'ligada' }

// Altura del trazo respecto al alto disponible, y anchura de la banda respecto
// a la altura del trazo
export const ALTURA: Record<Tamano, number> = { grande: 0.62, mediano: 0.45, normal: 0.3 }
export const ANCHO_BANDA: Record<Banda, number> = { ancha: 0.16, media: 0.11, estrecha: 0.075 }

// En los pasos 4 y 5 el alumno no escribe encima del modelo: se puntúa la forma
export const esCopia = (paso: PasoEscritura) => paso >= 4

export function leerTrazo(valor: Json | null | undefined): ActividadTrazo | null {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return null
  const o = valor as Record<string, unknown>
  if (o.tipo !== 'trazo') return null
  const paso = [1, 2, 3, 4, 5].includes(o.paso as number) ? (o.paso as PasoEscritura) : 1
  const tamano: Tamano = o.tamano === 'mediano' || o.tamano === 'normal' ? o.tamano : 'grande'
  const banda: Banda = o.banda === 'media' || o.banda === 'estrecha' ? o.banda : 'ancha'
  const letra: TipoLetra | undefined = o.letra === 'palo' || o.letra === 'script' || o.letra === 'ligada' ? o.letra : undefined
  return { tipo: 'trazo', paso, tamano, banda, feedback: o.feedback !== false, ...(letra ? { letra } : {}), ...(o.dictado === true ? { dictado: true } : {}) }
}

export function describirTrazo(a: ActividadTrazo): string {
  return [
    a.dictado ? 'Al dictado' : `Paso ${a.paso}: ${NOMBRE_PASO[a.paso].toLowerCase()}`,
    `tamaño ${NOMBRE_TAMANO[a.tamano]}`,
    NOMBRE_BANDA[a.banda],
    a.letra ? NOMBRE_LETRA[a.letra] : null,
    a.feedback ? null : 'sin color al trazar',
  ]
    .filter(Boolean)
    .join(' · ')
}

// Consigna hablada de cada paso
export function consignaPaso(paso: PasoEscritura): string {
  return paso <= 2 ? 'Repasa' : paso === 3 ? 'Traza' : paso === 4 ? 'Copia' : 'Míralo'
}
export const FRASES_ESCRITURA = ['Repasa', 'Traza', 'Copia', 'Míralo', 'Ahora tú', 'Mira']

// Lo escrito en un ensayo, para verlo después en la ficha del programa: puntos
// relativos a la caja del modelo, en centésimas de su altura
export type TrazoGuardado = { k: string; p: PasoEscritura; s: number[][] }
