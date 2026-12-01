// Datos de la escena de dos personajes (ver escena-personajes.tsx)

export type PersonajeEscena = {
  n: string
  // Índice de color (COLORES)
  c?: number
  tiene?: string
  mira?: string
  lugar?: string
  // Concepto del banco o emoji (☀️, 🌧️)
  arriba?: string
  // Mano que levanta (la suya: derecha o izquierda)
  mano?: 'derecha' | 'izquierda'
}

// Lo que hay en la mesa entre los dos (frente a frente): imagen del banco,
// texto o emoji; girada, cabeza abajo para el de espaldas
export type CentroEscena = { img?: string; t?: string; e?: string; girada?: boolean }

// frente: frente a frente, el primero de espaldas (como el alumno, que mira
// por encima de su hombro) y el segundo de cara, con el centro entre los dos
export type Escena = { p: PersonajeEscena[]; frente?: boolean; centro?: CentroEscena }

// Ancho de la escena respecto al lado de una tarjeta normal
export const ANCHO_ESCENA = 1.9

export function esEscena(v: unknown): v is Escena {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false
  const p = (v as { p?: unknown }).p
  return (
    Array.isArray(p) &&
    p.length >= 1 &&
    p.length <= 2 &&
    p.every((x) => !!x && typeof x === 'object' && typeof (x as { n?: unknown }).n === 'string')
  )
}

export function conceptosDeEscena(e: Escena): string[] {
  return [e.centro?.img, ...e.p.flatMap((x) => [x.tiene, x.mira, x.lugar, x.arriba])].filter((c): c is string => !!c && c.includes('/'))
}
