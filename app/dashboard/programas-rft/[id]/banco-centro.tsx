'use client'

import { useState, useTransition } from 'react'
import { useToast } from '../../../providers/toast-provider'
import { Miniatura } from '../../naming-imagenes'
import { cargarBancoCentro, ocultarImagenApp, quitarBancoCentro, type BancoCentro as Datos } from './banco-centro-actions'
import { useTextos } from '../../textos/cliente'

// Banco de la categoría para el centro (usuario, 2026-12-21; maqueta «Naming: elegir el set y
// banco del centro»): arriba, lo que ha añadido el centro, con «Quitar»; abajo, las imágenes de
// la app, con «Ocultar». Solo para quien diseña; se carga al abrirlo. Los ítems nuevos se suben
// desde «Nuevo set», con sus 4 fotos (naming-sets.ts)

export default function BancoCentro({ programaBaseId }: { programaBaseId: string }) {
  const T = useTextos().bancoCentro
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [datos, setDatos] = useState<Datos | null>(null)

  const recargar = () => cargarBancoCentro(programaBaseId).then(setDatos)
  const accion = (fn: () => Promise<{ error?: string }>) =>
    startTransition(async () => {
      const r = await fn()
      if (r.error) toast(r.error, 'error')
      await recargar()
    })

  const ocultas = datos?.app.filter((o) => o.oculto).length ?? 0
  const titulo = 'text-xs font-semibold uppercase tracking-wider text-slate-500'

  return (
    <details className="rounded-2xl border border-slate-200 bg-white px-4 py-3" onToggle={(e) => e.currentTarget.open && !datos && recargar()}>
      <summary className="cursor-pointer text-sm font-medium text-slate-600">{T.titulo}</summary>
      <div className="space-y-4 pt-3 text-sm">
        <p className="max-w-xl text-slate-600">{T.ayuda}</p>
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
