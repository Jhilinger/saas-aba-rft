'use client'

import { useState, useTransition } from 'react'
import { useToast } from '../../../providers/toast-provider'
import { archivoDeRecorte } from '../../recorte-cuadrado'
import { BuscadorBiblioteca, Miniatura, SubirFoto } from '../../naming-imagenes'
import { anadirBancoCentro, cargarBancoCentro, ocultarImagenApp, quitarBancoCentro, type BancoCentro as Datos } from './banco-centro-actions'
import { useTextos } from '../../textos/cliente'

// Banco de la categoría para el centro (usuario, 2026-12-21; maqueta «Naming: elegir el set y
// banco del centro»): arriba, lo que ha añadido el centro, con «Quitar»; abajo, las imágenes de
// la app, con «Ocultar». Solo para quien diseña; se carga al abrirlo.
type Anadir = 'subir' | 'biblioteca' | null

export default function BancoCentro({ programaBaseId }: { programaBaseId: string }) {
  const T = useTextos().bancoCentro
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [datos, setDatos] = useState<Datos | null>(null)
  const [anadir, setAnadir] = useState<Anadir>(null)

  const recargar = () => cargarBancoCentro(programaBaseId).then(setDatos)
  const guardar = (nombre: string, extra: { archivo?: Blob; concepto?: string }) =>
    startTransition(async () => {
      const fd = new FormData()
      fd.set('programa_base_id', programaBaseId)
      fd.set('nombre', nombre)
      if (extra.archivo) fd.set('archivo', archivoDeRecorte(extra.archivo))
      if (extra.concepto) fd.set('concepto', extra.concepto)
      const r = await anadirBancoCentro(fd)
      if (r.error) return toast(r.error, 'error')
      toast(T.anadida, 'exito')
      setAnadir(null)
      await recargar()
    })
  const accion = (fn: () => Promise<{ error?: string }>) =>
    startTransition(async () => {
      const r = await fn()
      if (r.error) toast(r.error, 'error')
      await recargar()
    })

  const ocultas = datos?.app.filter((o) => o.oculto).length ?? 0
  const boton = (activo: boolean) =>
    `rounded-lg px-3 py-1.5 text-sm font-semibold ${activo ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'border border-slate-300 text-slate-700 hover:bg-slate-50'}`
  const titulo = 'text-xs font-semibold uppercase tracking-wider text-slate-500'

  return (
    <details className="rounded-2xl border border-slate-200 bg-white px-4 py-3" onToggle={(e) => e.currentTarget.open && !datos && recargar()}>
      <summary className="cursor-pointer text-sm font-medium text-slate-600">{T.titulo}</summary>
      <div className="space-y-4 pt-3 text-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="max-w-xl text-slate-600">{T.ayuda}</p>
          <div className="flex gap-2">
            <button type="button" className={boton(anadir === 'subir')} onClick={() => setAnadir(anadir === 'subir' ? null : 'subir')}>
              {T.subir}
            </button>
            <button type="button" className={boton(anadir === 'biblioteca')} onClick={() => setAnadir(anadir === 'biblioteca' ? null : 'biblioteca')}>
              {T.biblioteca}
            </button>
          </div>
        </div>

        {anadir && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-3">
            {anadir === 'subir' ? (
              <SubirFoto onFaltaNombre={() => toast(T.faltaNombre, 'error')} onListo={(nombre, recorte) => guardar(nombre, { archivo: recorte })} ayuda={T.subirAyuda} />
            ) : (
              <BuscadorBiblioteca pendiente={pendiente} onElegir={(img, nombre) => guardar(nombre, { concepto: img.concepto })} />
            )}
          </div>
        )}

        {!datos ? (
          <p className="text-slate-500">{T.cargando}</p>
        ) : (
          <>
            <div className="space-y-2">
              <p className={titulo}>{T.delCentro(datos.centro.length)}</p>
              {!datos.centro.length ? (
                <p className="text-slate-500">{T.sinCentro}</p>
              ) : (
                <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {datos.centro.map((o) => (
                    <li key={o.id} className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 p-2 text-center">
                      <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                        <Miniatura url={o.url} lado="4rem" />
                      </span>
                      <span className="font-medium text-slate-700">{o.nombre}</span>
                      <button type="button" disabled={pendiente} className="text-xs text-rose-700 hover:underline" onClick={() => accion(() => quitarBancoCentro(o.id))}>
                        {T.quitar}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="space-y-2">
              <p className={titulo}>{T.deLaApp(datos.app.length, ocultas)}</p>
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {datos.app.map((o) => (
                  <li key={o.claseBaseId} className={`flex flex-col items-center gap-1 rounded-xl border border-slate-200 p-2 text-center ${o.oculto ? 'opacity-40' : ''}`}>
                    <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                      <Miniatura url={o.url} pantalla={o.pantalla} lado="4rem" />
                    </span>
                    <span className="font-medium text-slate-700">{o.palabra}</span>
                    <button type="button" disabled={pendiente} className="text-xs text-indigo-700 hover:underline" onClick={() => accion(() => ocultarImagenApp(o.claseBaseId, !o.oculto))}>
                      {o.oculto ? T.mostrar : T.ocultar}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
        <p className="border-t border-slate-100 pt-2 text-xs text-slate-500">{T.soloDiseno}</p>
      </div>
    </details>
  )
}
