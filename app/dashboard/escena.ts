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
}

export type Escena = { p: PersonajeEscena[] }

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
  return e.p.flatMap((x) => [x.tiene, x.mira, x.lugar, x.arriba].filter((c): c is string => !!c && c.includes('/')))
}
