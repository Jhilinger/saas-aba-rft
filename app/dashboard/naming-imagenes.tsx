'use client'

import { useEffect, useState } from 'react'
import ContenidoEstimulo from './contenido-estimulo'
import { parsearEstimuloPantalla } from './estimulo-pantalla'
import RecorteCuadrado from './recorte-cuadrado'
import { buscarBibliotecaNaming, type ImagenBiblioteca } from './tomar-datos/rft/[programaId]/elegir-objeto-actions'
import { useTextos } from './textos/cliente'
import type { Json } from '@/database.types'

// Piezas comunes para elegir imágenes en Naming (usuario, 2026-12-21): el selector del set y el
// banco del centro. Miniatura, buscador en la biblioteca y subir una foto con su nombre y recorte.

export function Miniatura({ url, pantalla, lado = '5rem' }: { url: string | null; pantalla?: Json | null; lado?: string }) {
  const p = parsearEstimuloPantalla(pantalla ?? null)
  if (p) return <ContenidoEstimulo estimulo={p} lado={lado} urlImagen={() => url} />
  // eslint-disable-next-line @next/next/no-img-element
  if (url) return <img src={url} alt="" className="h-full w-full object-contain" />
  return <span className="text-xs text-slate-400">—</span>
}

export const claseTarjeta = 'flex w-full flex-col items-center gap-1 rounded-xl border border-slate-200 bg-white p-2 text-center hover:border-indigo-400 disabled:opacity-40'

// Busca en la biblioteca; al elegir una imagen se pide el nombre con que se enseña. «extra»: más
// controles junto al nombre (p. ej., añadir también al banco del centro)
export function BuscadorBiblioteca({ pendiente, onElegir, extra }: { pendiente: boolean; onElegir: (imagen: ImagenBiblioteca, nombre: string) => void; extra?: React.ReactNode }) {
  const T = useTextos().elegirSet
  const [texto, setTexto] = useState('')
  const [resultados, setResultados] = useState<ImagenBiblioteca[] | null>(null)
  const [elegida, setElegida] = useState<ImagenBiblioteca | null>(null)
  const [nombre, setNombre] = useState('')

  // Con una pausa al escribir
  useEffect(() => {
    const q = texto.trim()
    const id = setTimeout(() => {
      if (q.length < 2) setResultados(null)
      else buscarBibliotecaNaming(q).then(setResultados)
    }, 300)
    return () => clearTimeout(id)
  }, [texto])

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-slate-700">
        {T.buscar}
        <input autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" />
      </label>
      {elegida ? (
        <div className="flex flex-wrap items-end gap-3 rounded-xl border border-indigo-200 bg-indigo-50/50 p-3">
          <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg bg-white">
            <Miniatura url={elegida.url} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
              {T.nombreEnsena}
              <input value={nombre} maxLength={40} onChange={(e) => setNombre(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 font-normal" />
            </label>
            {extra}
          </div>
          <button
            type="button"
            disabled={pendiente || !nombre.trim()}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            onClick={() => {
              onElegir(elegida, nombre.trim())
              setElegida(null)
            }}
          >
            {T.usar}
          </button>
          <button type="button" className="text-sm text-slate-600 hover:underline" onClick={() => setElegida(null)}>
            {T.volver}
          </button>
        </div>
      ) : resultados === null ? (
        <p className="text-sm text-slate-500">{T.buscarAyuda}</p>
      ) : !resultados.length ? (
        <p className="text-sm text-slate-500">{T.sinResultados}</p>
      ) : (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {resultados.map((r) => (
            <li key={r.concepto}>
              <button
                type="button"
                className={claseTarjeta}
                onClick={() => {
                  setElegida(r)
                  setNombre(r.nombre)
                }}
              >
                <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                  <Miniatura url={r.url} />
                </span>
                <span className="text-sm font-medium text-slate-700">{r.nombre}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// Nombre y foto, recortada en cuadrado. «extra»: más controles bajo el nombre (dónde se guarda)
export function SubirFoto({ onListo, onFaltaNombre, extra, ayuda }: { onListo: (nombre: string, recorte: Blob) => void; onFaltaNombre: () => void; extra?: React.ReactNode; ayuda?: string }) {
  const T = useTextos().elegirSet
  const [nombre, setNombre] = useState('')
  const [foto, setFoto] = useState<File | null>(null)
  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-slate-700">
        {T.nombreEnsena}
        <input value={nombre} maxLength={40} onChange={(e) => setNombre(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" />
      </label>
      {extra}
      {foto ? (
        <RecorteCuadrado
          key={`${foto.name}-${foto.lastModified}-${foto.size}`}
          archivo={foto}
          onListo={(r) => {
            if (!r) return setFoto(null)
            if (!nombre.trim()) return onFaltaNombre()
            onListo(nombre.trim(), r)
            setFoto(null)
            setNombre('')
          }}
        />
      ) : (
        <label className="block text-sm font-medium text-slate-700">
          {T.foto}
          <input type="file" accept="image/*" className="mt-1 block text-sm font-normal" onChange={(e) => setFoto(e.target.files?.[0] ?? null)} />
        </label>
      )}
      {ayuda && <p className="text-xs text-slate-500">{ayuda}</p>}
    </div>
  )
}
