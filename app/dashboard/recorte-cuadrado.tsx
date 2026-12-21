'use client'

import { useEffect, useRef, useState } from 'react'
import { useTextos } from './textos/cliente'

// Recorte cuadrado de una foto subida (usuario, 2026-12-21): el terapeuta arrastra la foto para
// encuadrar el objeto y la amplía; la app guarda el recuadro a LADO px, comprimido. Así todas
// las imágenes de la tableta son cuadradas y del mismo tamaño.
const VISOR = 300
const LADO = 512
const ZOOM_MAX = 4

type Vista = { zoom: number; x: number; y: number }

// La imagen cubre el recuadro con zoom 1; (x, y) es el desplazamiento de su centro, en px del visor
function limitar(v: Vista, ancho: number, alto: number): Vista {
  const base = VISOR / Math.min(ancho, alto)
  const w = ancho * base * v.zoom
  const h = alto * base * v.zoom
  const mx = (w - VISOR) / 2
  const my = (h - VISOR) / 2
  return { zoom: v.zoom, x: Math.max(-mx, Math.min(mx, v.x)), y: Math.max(-my, Math.min(my, v.y)) }
}

// Dibuja el recuadro visible en un lienzo LADO×LADO y lo codifica en webp (jpeg en Safari, que no
// codifica webp desde un canvas)
async function recortar(img: HTMLImageElement, v: Vista): Promise<Blob> {
  const base = VISOR / Math.min(img.naturalWidth, img.naturalHeight)
  const escala = base * v.zoom
  const lado = VISOR / escala
  const sx = img.naturalWidth / 2 - v.x / escala - lado / 2
  const sy = img.naturalHeight / 2 - v.y / escala - lado / 2
  const canvas = document.createElement('canvas')
  canvas.width = LADO
  canvas.height = LADO
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, LADO, LADO)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, sx, sy, lado, lado, 0, 0, LADO, LADO)
  const codificar = (tipo: string, calidad: number) => new Promise<Blob | null>((r) => canvas.toBlob(r, tipo, calidad))
  const webp = await codificar('image/webp', 0.82)
  if (webp?.type === 'image/webp') return webp
  const jpeg = await codificar('image/jpeg', 0.85)
  if (!jpeg) throw new Error('No se pudo procesar la imagen')
  return jpeg
}

// URL local de una foto o recorte, que se libera al cambiar o al desmontar. Se crea en el efecto
// (no en un memo): en desarrollo React monta dos veces y la limpieza liberaría la URL en uso
export function useUrlObjeto(blob: Blob | null) {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    const u = blob ? URL.createObjectURL(blob) : null
    let vigente = true
    Promise.resolve().then(() => vigente && setUrl(u))
    return () => {
      vigente = false
      if (u) URL.revokeObjectURL(u)
    }
  }, [blob])
  return blob ? url : null
}

export const archivoDeRecorte = (blob: Blob) => new File([blob], blob.type === 'image/webp' ? 'foto.webp' : 'foto.jpg', { type: blob.type })

// Se monta de nuevo con cada foto (el que lo usa le da key), así empieza centrado y sin zoom
export default function RecorteCuadrado({ archivo, onListo }: { archivo: File; onListo: (recorte: Blob | null) => void }) {
  const T = useTextos().recorte
  const url = useUrlObjeto(archivo)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [vista, setVista] = useState<Vista>({ zoom: 1, x: 0, y: 0 })
  const [error, setError] = useState(false)
  const arrastre = useRef<{ px: number; py: number; x: number; y: number } | null>(null)

  const cambiar = (v: Vista) => img && setVista(limitar(v, img.naturalWidth, img.naturalHeight))
  const base = img ? VISOR / Math.min(img.naturalWidth, img.naturalHeight) : 1

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="relative touch-none select-none overflow-hidden rounded-xl bg-slate-200"
        style={{ width: VISOR, height: VISOR, cursor: img ? 'grab' : 'default' }}
        onPointerDown={(e) => {
          if (!img) return
          e.currentTarget.setPointerCapture(e.pointerId)
          arrastre.current = { px: e.clientX, py: e.clientY, x: vista.x, y: vista.y }
        }}
        onPointerMove={(e) => {
          const a = arrastre.current
          if (a) cambiar({ ...vista, x: a.x + e.clientX - a.px, y: a.y + e.clientY - a.py })
        }}
        onPointerUp={() => (arrastre.current = null)}
        onPointerCancel={() => (arrastre.current = null)}
        onWheel={(e) => cambiar({ ...vista, zoom: Math.max(1, Math.min(ZOOM_MAX, vista.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08))) })}
      >
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt=""
            draggable={false}
            onLoad={(e) => setImg(e.currentTarget)}
            onError={() => setError(true)}
            className="pointer-events-none absolute left-1/2 top-1/2 max-w-none"
            style={
              img
                ? { width: img.naturalWidth * base * vista.zoom, height: img.naturalHeight * base * vista.zoom, transform: `translate(calc(-50% + ${vista.x}px), calc(-50% + ${vista.y}px))` }
                : { opacity: 0 }
            }
          />
        )}
        <div className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-inset ring-indigo-500/80" />
        {error && <p className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-rose-700">{T.noSePudo}</p>}
      </div>
      <p className="text-xs text-slate-500">{T.arrastre}</p>
      <label className="flex items-center gap-3 text-sm text-slate-600">
        {T.zoom}
        <input type="range" min={1} max={ZOOM_MAX} step={0.05} value={vista.zoom} disabled={!img} onChange={(e) => cambiar({ ...vista, zoom: Number(e.target.value) })} className="w-48" />
      </label>
      <RecorteListo img={img} vista={vista} onListo={onListo} />
    </div>
  )
}

// Botones: usar el recorte o cancelar
function RecorteListo({ img, vista, onListo }: { img: HTMLImageElement | null; vista: Vista; onListo: (recorte: Blob | null) => void }) {
  const T = useTextos().recorte
  const [procesando, setProcesando] = useState(false)
  return (
    <div className="flex gap-2">
      <button
        type="button"
        disabled={!img || procesando}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        onClick={async () => {
          if (!img) return
          setProcesando(true)
          try {
            onListo(await recortar(img, vista))
          } finally {
            setProcesando(false)
          }
        }}
      >
        {T.usar}
      </button>
      <button type="button" className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => onListo(null)}>
        {T.cancelar}
      </button>
    </div>
  )
}
