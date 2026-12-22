'use client'

import { useEffect, useState, useTransition } from 'react'
import { useToast } from '../../../../providers/toast-provider'
import { useTextos } from '../../../textos/cliente'
import { Miniatura } from '../../../naming-imagenes'
import { buscarItemsOtrasCategorias, traerItemOtraCategoria, type ItemOtraCategoria } from '../sets-actions'

// Buscar en las categorías de la app y traer ítems (con sus 4 versiones) al banco de esta
// (usuario, 2026-12-22). Cada ítem traído queda elegido para el set
export default function TraerItems({ programaAlumnoId, onTraido, onCerrar }: { programaAlumnoId: string; onTraido: (clave: string) => void; onCerrar: () => void }) {
  const T = useTextos().categoriasNaming
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [texto, setTexto] = useState('')
  const [resultados, setResultados] = useState<ItemOtraCategoria[] | null>(null)
  const [traidos, setTraidos] = useState<Set<string>>(new Set())

  // Busca al escribir (con una pausa breve)
  useEffect(() => {
    const q = texto.trim()
    if (q.length < 2) return
    const id = setTimeout(() => buscarItemsOtrasCategorias(programaAlumnoId, q).then(setResultados), 300)
    return () => clearTimeout(id)
  }, [texto, programaAlumnoId])

  const traer = (i: ItemOtraCategoria) =>
    startTransition(async () => {
      const r = await traerItemOtraCategoria(programaAlumnoId, i.concepto)
      if (r.error || !r.clave) {
        toast(r.error ?? T.noSePudo, 'error')
        return
      }
      setTraidos((s) => new Set(s).add(i.concepto))
      onTraido(r.clave)
    })

  const corto = texto.trim().length < 2
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4" role="dialog" aria-modal="true" aria-label={T.traerTitulo}>
      <div className="flex max-h-full w-full max-w-3xl flex-col gap-3 overflow-hidden rounded-2xl bg-white p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-800">{T.traerTitulo}</h2>
          <button type="button" aria-label={T.cancelar} onClick={onCerrar} className="text-2xl leading-none text-slate-400 hover:text-slate-700">
            ×
          </button>
        </div>
        <p className="text-sm text-slate-600">{T.traerAyuda}</p>
        <input
          autoFocus
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={T.traerBuscar}
          aria-label={T.traerBuscar}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <div className="min-h-[8rem] overflow-y-auto">
          {corto ? (
            <p className="text-sm text-slate-500">{T.traerMinimo}</p>
          ) : resultados && !resultados.length ? (
            <p className="text-sm text-slate-500">{T.traerNada}</p>
          ) : (
            <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
              {(resultados ?? []).map((i) => {
                const ya = i.traido || traidos.has(i.concepto)
                return (
                  <li key={i.concepto} className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 p-2 text-center">
                    <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                      <Miniatura url={i.url} lado="4rem" />
                    </span>
                    <span className="text-sm font-semibold text-slate-800">{i.palabra}</span>
                    <span className="text-[11px] text-slate-500">{i.categoria}</span>
                    <button
                      type="button"
                      disabled={ya || pendiente}
                      onClick={() => traer(i)}
                      className="mt-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-600"
                    >
                      {ya ? T.traido : T.traerUno}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
