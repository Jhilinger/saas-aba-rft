import type { Json } from '@/database.types'

// Juegos de la tableta para las funciones discriminativas (2.5): cada clase dice
// qué hay que hacer ante su señal (clases_rft*.opciones_por_fase.juego). En el
// paso «Responder a la señal» (A → A) se practica con la señal A; en el test de
// transformación aparece el estímulo B (o C) en su lugar, sin decir nada.
//   tocar: «tocar» (toca la burbuja) o «no_tocar» (la deja pasar)
//   lados: «izquierda» o «derecha» (lleva la pelota a esa cesta)
//   veces: «una» o «dos» (toca el tambor una o dos veces)

export type Juego =
  | { tipo: 'tocar'; accion: 'tocar' | 'no_tocar' }
  | { tipo: 'lados'; accion: 'izquierda' | 'derecha' }
  | { tipo: 'veces'; accion: 'una' | 'dos' }

export function leerJuego(opciones: Json | null | undefined): Juego | null {
  if (!opciones || typeof opciones !== 'object' || Array.isArray(opciones)) return null
  const j = (opciones as Record<string, unknown>).juego
  if (!j || typeof j !== 'object' || Array.isArray(j)) return null
  const { tipo, accion } = j as { tipo?: unknown; accion?: unknown }
  if (tipo === 'tocar' && (accion === 'tocar' || accion === 'no_tocar')) return { tipo, accion }
  if (tipo === 'lados' && (accion === 'izquierda' || accion === 'derecha')) return { tipo, accion }
  if (tipo === 'veces' && (accion === 'una' || accion === 'dos')) return { tipo, accion }
  return null
}

// Tiempo para responder (ms): pasado, en «tocar» cuenta como no tocar y en
// «lados», como no responder (error)
export const VENTANA_MS = { tocar: 3000, lados: 6000, veces: 6000 }
// «Una o dos veces»: la respuesta termina cuando lleva este tiempo sin tocar
export const PAUSA_FIN_MS = 1500
