// Cómo se ve un estímulo en la pantalla del alumno (guiones de la evaluación
// y columna estimulos_rft(_base).pantalla): emoji, texto, imagen del banco,
// color, figura SVG por semilla, material externo o una pareja.

import { conceptosDeEscena, esEscena, type Escena } from './escena'

export type EstimuloPantalla =
  | { e: string; etiqueta?: string }
  | { t: string }
  // Imagen del banco (biblioteca_imagenes); n copias para cantidades; escala
  // (0,2–1) para tamaños y tono (grados) para el mismo objeto en otro color
  // ejemplar: otra foto del mismo objeto (p. ej. la 2), para el puente de lo físico a lo arbitrario
  | { img: string; n?: number; etiqueta?: string; escala?: number; tono?: number; ejemplar?: number }
  | { color: string }
  // v: variante fija de la figura (ej. familia de forma de las abstractas);
  // c: color (índice de tono) para distinguir figuras de un mismo programa
  // escala (0,3–1): tamaño de la figura (p. ej. grande / pequeña al clasificar)
  | { fig: string; s: string; v?: number; c?: number; escala?: number; etiqueta?: string }
  | { externo: string }
  // Formas dibujadas para comparar magnitudes: lápiz de longitud valor (0,2–1)
  // o torre de valor bloques
  | { forma: 'lapiz' | 'torre'; valor: number }
  // Pareja o trío presentados juntos en una tarjeta (analogías)
  | { par: EstimuloPantalla[] }
  // Cantidad dibujada: puntos en cuadros de diez (1–20)
  | { puntos: number }
  // Hora «3:30» en un reloj de agujas o, con digital, en uno digital
  | { reloj: string; digital?: boolean }
  // Escena de dos personajes (deícticos con personajes)
  | { escena: Escena }
  // Símbolo arbitrario sin función (alquímico, astronómico…), en negro
  | { sim: string }

export function esEstimulo(v: unknown): v is EstimuloPantalla {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false
  const o = v as Record<string, unknown>
  if (typeof o.e === 'string' || typeof o.t === 'string' || typeof o.color === 'string' || typeof o.externo === 'string') return true
  if (typeof o.img === 'string') return true
  if (typeof o.fig === 'string' && typeof o.s === 'string') return true
  if ((o.forma === 'lapiz' || o.forma === 'torre') && typeof o.valor === 'number') return true
  if (typeof o.puntos === 'number' && o.puntos >= 0 && o.puntos <= 20) return true
  if (typeof o.reloj === 'string' && /^\d{1,2}:\d{2}$/.test(o.reloj)) return true
  if (esEscena(o.escena)) return true
  if (typeof o.sim === 'string' && o.sim.length > 0 && o.sim.length <= 4) return true
  return Array.isArray(o.par) && o.par.length >= 2 && o.par.length <= 3 && o.par.every(esEstimulo)
}

export function parsearEstimuloPantalla(valor: unknown): EstimuloPantalla | null {
  return esEstimulo(valor) ? valor : null
}

// Conceptos del banco que necesita un estímulo (incluidos los de una pareja)
export function conceptosDePantalla(e: EstimuloPantalla | null): string[] {
  if (!e) return []
  if ('img' in e) return [e.img]
  if ('par' in e) return e.par.flatMap(conceptosDePantalla)
  if ('escena' in e) return conceptosDeEscena(e.escena)
  return []
}
