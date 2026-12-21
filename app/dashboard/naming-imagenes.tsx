'use client'

import ContenidoEstimulo from './contenido-estimulo'
import { parsearEstimuloPantalla } from './estimulo-pantalla'
import type { Json } from '@/database.types'

// Miniatura de un ítem de Naming (foto o dibujo), para los sets y el banco del centro

export function Miniatura({ url, pantalla, lado = '5rem' }: { url: string | null; pantalla?: Json | null; lado?: string }) {
  const p = parsearEstimuloPantalla(pantalla ?? null)
  if (p) return <ContenidoEstimulo estimulo={p} lado={lado} urlImagen={() => url} />
  // eslint-disable-next-line @next/next/no-img-element
  if (url) return <img src={url} alt="" className="h-full w-full object-contain" />
  return <span className="text-xs text-slate-400">—</span>
}
