'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../ui'
import { useToast } from '../../../providers/toast-provider'
import RecorteCuadrado, { archivoDeRecorte, useUrlObjeto } from '../../recorte-cuadrado'
import { anadirObjetoAlumno, quitarObjetoAlumno } from './objetos-alumno-actions'
import { useTextos } from '../../textos/cliente'


// Naming: personas (Personas conocidas) u objetos propios del alumno, con su nombre y una
// foto que sube el terapeuta, recortada en cuadrado
export default function ObjetosAlumno({
  programaAlumnoId,
  personas,
  objetos,
  editable,
}: {
  programaAlumnoId: string
  // Personas conocidas (el banco de la categoría no tiene fotos)
  personas: boolean
  objetos: { claseId: string; nombre: string; url: string | null }[]
  editable: boolean
}) {
  const t = useTextos()
  const T = t.objetosAlumno
  const router = useRouter()
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [nombre, setNombre] = useState('')
  const archivo = useRef<HTMLInputElement>(null)
  // Foto elegida (se está recortando) y su recorte, ya listo para subir
  const [elegida, setElegida] = useState<File | null>(null)
  const [recorte, setRecorte] = useState<Blob | null>(null)
  const vistaPrevia = useUrlObjeto(recorte)
  const limpiarFoto = () => {
    setElegida(null)
    setRecorte(null)
    if (archivo.current) archivo.current.value = ''
  }

  const anadir = () => {
    if (!nombre.trim()) return toast(T.faltaNombre, 'error')
    if (!recorte) return toast(T.faltaFoto, 'error')
    startTransition(async () => {
      const fd = new FormData()
      fd.set('programa_alumno_id', programaAlumnoId)
      fd.set('nombre', nombre.trim())
      fd.set('archivo', archivoDeRecorte(recorte))
      const res = await anadirObjetoAlumno(fd)
      if (res.error) return toast(res.error, 'error')
      setNombre('')
      limpiarFoto()
      router.refresh()
    })
  }

  const contenido = (
    <div className="space-y-3 text-sm">
      <p className="text-slate-600">{personas ? T.ayudaPersonas : T.ayudaObjetos}</p>
      {personas && objetos.length < 6 && <p className="rounded-lg bg-amber-50 px-3 py-2 text-amber-800">{T.pocas(objetos.length)}</p>}
      {objetos.length > 0 && (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {objetos.map((o) => (
            <li key={o.claseId} className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 p-2 text-center">
              {o.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={o.url} alt={o.nombre} className="h-20 w-20 rounded-lg object-cover" />
              ) : (
                <span className="flex h-20 w-20 items-center justify-center rounded-lg bg-slate-50 text-xs text-slate-400">—</span>
              )}
              <span className="font-medium text-slate-700">{o.nombre}</span>
              {editable && (
                <button
                  className="text-xs text-rose-700 hover:underline"
                  disabled={pendiente}
                  onClick={() =>
                    startTransition(async () => {
                      const res = await quitarObjetoAlumno(programaAlumnoId, o.claseId)
                      if (res.error) toast(res.error, 'error')
                      router.refresh()
                    })
                  }
                >
                  {T.quitar}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {editable && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-xs font-medium text-slate-500">{T.nombre}</span>
            <input
              id="objeto-alumno-nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder={personas ? T.nombreEjemplo : ''}
              maxLength={40}
              className="rounded-lg border border-slate-300 px-3 py-2"
            />
          </label>
          <label className={`flex flex-col gap-1 ${recorte ? 'hidden' : ''}`}>
            <span className="text-xs font-medium text-slate-500">{T.foto}</span>
            <input
              id="objeto-alumno-foto"
              ref={archivo}
              type="file"
              accept="image/*"
              className="text-xs"
              onChange={(e) => {
                setRecorte(null)
                setElegida(e.target.files?.[0] ?? null)
              }}
            />
          </label>
          {vistaPrevia && (
            <span className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={vistaPrevia} alt="" className="h-12 w-12 rounded-lg border border-slate-200" />
              <button type="button" className="text-xs text-indigo-700 hover:underline" onClick={limpiarFoto}>
                {T.cambiarFoto}
              </button>
            </span>
          )}
          <Button onClick={anadir} disabled={pendiente || !!(elegida && !recorte)}>
            {pendiente ? T.anadiendo : T.anadir}
          </Button>
        </div>
      )}
      {editable && elegida && !recorte && (
        <RecorteCuadrado
          key={`${elegida.name}-${elegida.lastModified}-${elegida.size}`}
          archivo={elegida}
          onListo={(r) => {
            if (r) setRecorte(r)
            else limpiarFoto()
          }}
        />
      )}
    </div>
  )

  if (personas)
    return (
      <Panel className="space-y-3 p-4 sm:p-5">
        <p className="font-semibold text-slate-700">{T.tituloPersonas}</p>
        {contenido}
      </Panel>
    )
  return (
    <details className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <summary className="cursor-pointer text-sm font-medium text-slate-600">
        {T.tituloObjetos} {objetos.length > 0 && <span className="font-normal text-slate-400">· {objetos.length}</span>}
      </summary>
      <div className="pt-3">{contenido}</div>
    </details>
  )
}
