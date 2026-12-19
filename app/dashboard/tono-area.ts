import { COLOR_MODULO } from '../logo-circulos'

// Los tonos de cada área para franjas, tarjetas y barras (usuario, 2026-12-19): el color del logo,
// uno más oscuro para textos sobre blanco (contraste) y dos claros para la barra partida por
// fases (en curso) y el fondo de los iconos sin superar
export type AreaColor = 'basicas' | 'naming' | 'aarring' | 'lectoescritura'
export type Tono = { color: string; oscuro: string; medio: string; claro: string }

export const TONO_AREA: Record<AreaColor, Tono> = {
  basicas: { color: COLOR_MODULO.basicas, oscuro: '#c2410c', medio: '#fdba74', claro: '#ffedd5' },
  naming: { color: COLOR_MODULO.naming, oscuro: '#15803d', medio: '#86efac', claro: '#dcfce7' },
  aarring: { color: COLOR_MODULO.aarring, oscuro: '#1d4ed8', medio: '#93c5fd', claro: '#dbeafe' },
  lectoescritura: { color: COLOR_MODULO.lectoescritura, oscuro: '#be123c', medio: '#fca5a5', claro: '#fee2e2' },
}

// Área de un programa con fases: Lectoescritura para la escritura; el resto (imitación, vocal,
// seguir instrucciones, atención conjunta, tolerar, pedir, igualar), Habilidades básicas
export const areaDeGen = (gen: string): AreaColor => (gen === 'escribir' || gen === 'trazos' ? 'lectoescritura' : 'basicas')
export const AREA_RUTA: Record<AreaColor, { letra: string; nombre: string }> = {
  basicas: { letra: 'h', nombre: 'Habilidades básicas' },
  naming: { letra: 'n', nombre: 'Naming' },
  aarring: { letra: 'r', nombre: 'AARRing' },
  lectoescritura: { letra: 'le', nombre: 'Lectoescritura' },
}

// Color de un trozo de la barra por fases: superada, empezada o sin empezar
export const colorParte = (t: Tono, pct: number) => (pct >= 100 ? t.color : pct > 0 ? t.medio : '#e2e8f0')
