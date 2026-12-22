'use client'

import { useState, useTransition } from 'react'
import { useToast } from '../../../../providers/toast-provider'
import { useTextos } from '../../../textos/cliente'
import RecorteCuadrado, { archivoDeRecorte, useUrlObjeto } from '../../../recorte-cuadrado'
import { VERSIONES } from '../../../naming-sets'
import type { ItemBanco } from '../../../naming-sets-servidor'
import { editarItemCentro, subirItemNaming } from '../sets-actions'

// Subir un ítem con sus 4 fotos (obligatorias) o completar las que le faltan a uno del centro o
// del alumno, o editar uno del centro (nombre y fotos). Cada foto se recorta en cuadrado. La 4.ª es
// la de la prueba de generalización
export default function SubirItem({
  programaAlumnoId,
  alumno,
  item,
  editar = false,
  onCerrar,
  onListo,
}: {
  programaAlumnoId: string
  alumno: string
  item: ItemBanco | null
  editar?: boolean
  onCerrar: () => void
  onListo: (clave: string) => void
}) {
  const T = useTextos().setsNaming
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [nombre, setNombre] = useState(item?.palabra ?? '')
  const [destino, setDestino] = useState<'centro' | 'alumno'>('centro')
  const [fotos, setFotos] = useState<Record<number, Blob>>({})
  // Foto elegida que se está recortando (versión y archivo)
  const [recortando, setRecortando] = useState<{ version: number; archivo: File } | null>(null)

  const versiones = Array.from({ length: VERSIONES }, (_, k) => k + 1)
  const existente = (v: number) => item?.urls[String(v)] ?? null
  const faltan = versiones.filter((v) => !existente(v) && !fotos[v]).length

  const guardar = () =>
    startTransition(async () => {
      const fd = new FormData()
      fd.set('programa_alumno_id', programaAlumnoId)
      if (editar && item) {
        fd.set('id', item.clave.replace(/^centro:/, ''))
        fd.set('nombre', nombre.trim())
      } else if (item) fd.set('clave', item.clave)
      else {
        fd.set('nombre', nombre.trim())
        fd.set('destino', destino)
      }
      for (const [v, blob] of Object.entries(fotos)) fd.set(`foto${v}`, archivoDeRecorte(blob))
      const r = editar ? await editarItemCentro(fd) : await subirItemNaming(fd)
      if (r.error || !r.clave) {
        toast(r.error ?? T.noSePudo, 'error')
        return
      }
      onListo(r.clave)
    })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4" role="dialog" aria-modal="true" aria-label={editar && item ? T.tituloEditar(item.palabra) : item ? T.tituloCompletar(item.palabra) : T.tituloSubir}>
      <div className="max-h-full w-full max-w-3xl space-y-4 overflow-y-auto rounded-2xl bg-white p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-800">{editar && item ? T.tituloEditar(item.palabra) : item ? T.tituloCompletar(item.palabra) : T.tituloSubir}</h2>
          <button type="button" aria-label={T.cerrar} onClick={onCerrar} className="text-2xl leading-none text-slate-400 hover:text-slate-700">
            ×
          </button>
        </div>

        {recortando ? (
          <RecorteCuadrado
            key={`${recortando.version}-${recortando.archivo.name}-${recortando.archivo.lastModified}`}
            archivo={recortando.archivo}
            onListo={(blob) => {
              if (blob) setFotos((f) => ({ ...f, [recortando.version]: blob }))
              setRecortando(null)
            }}
          />
        ) : (
          <>
            {editar && <p className="text-sm text-slate-600">{T.editarAyuda}</p>}
            {(!item || editar) && (
              <label className="block text-sm font-semibold text-slate-700">
                {T.nombre}
                <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={40} className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-base font-normal" />
              </label>
            )}
            <div>
              <p className="text-sm font-semibold text-slate-700">{T.cuatroFotos}</p>
              <p className="text-xs text-slate-500">{T.cuatroAyuda}</p>
              <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {versiones.map((v) => (
                  <li key={v} className="flex flex-col items-center gap-1.5">
                    <Hueco
                      url={existente(v)}
                      blob={fotos[v] ?? null}
                      texto={T.anadirFoto}
                      cambiar={T.cambiarFoto}
                      cambiable={editar}
                      onArchivo={(archivo) => setRecortando({ version: v, archivo })}
                    />
                    <span className={`text-xs font-semibold ${v === 4 ? 'text-amber-700' : 'text-slate-600'}`}>{T.version(v)}</span>
                  </li>
                ))}
              </ul>
            </div>
            {!item && (
              <fieldset className="space-y-1 text-sm text-slate-700">
                <legend className="font-semibold">{T.guardarEn}</legend>
                <label className="flex items-center gap-2">
                  <input type="radio" name="destino" checked={destino === 'centro'} onChange={() => setDestino('centro')} />
                  {T.enCentro}
                </label>
                <label className="flex items-center gap-2">
                  <input type="radio" name="destino" checked={destino === 'alumno'} onChange={() => setDestino('alumno')} />
                  {T.enAlumno(alumno)}
                </label>
              </fieldset>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={pendiente || faltan > 0 || ((!item || editar) && !nombre.trim())}
                onClick={guardar}
                className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:bg-slate-300"
              >
                {pendiente ? T.guardando : T.guardar}
              </button>
              {faltan > 0 && <span className="text-sm text-amber-700">{T.faltanFotosN(faltan)}</span>}
              {(!item || editar) && !nombre.trim() && faltan === 0 && <span className="text-sm text-amber-700">{T.faltaNombre}</span>}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// Un hueco de foto: la que ya tiene, la recortada o el botón para elegir una
function Hueco({ url, blob, texto, cambiar, cambiable = false, onArchivo }: { url: string | null; blob: Blob | null; texto: string; cambiar: string; cambiable?: boolean; onArchivo: (f: File) => void }) {
  const local = useUrlObjeto(blob)
  const src = local ?? url
  return (
    <label className={`relative flex aspect-square w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 ${src ? 'border-slate-200' : 'border-dashed border-slate-300 hover:border-indigo-400'} bg-white`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="px-2 text-center text-sm font-semibold text-indigo-700">{texto}</span>
      )}
      {src && (!url || cambiable) && <span className="absolute bottom-1 right-1 rounded bg-white/90 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">{cambiar}</span>}
      <input
        type="file"
        accept="image/*"
        className="sr-only"
        disabled={!!url && !cambiable}
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) onArchivo(f)
          e.target.value = ''
        }}
      />
    </label>
  )
}
