'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '../../../../providers/toast-provider'
import { useTextos } from '../../../textos/cliente'
import type { Tono } from '../../../tono-area'
import { crearCategoriaNaming } from './categorias-actions'

// Tarjeta «+ Nueva categoría» al final del Naming del alumno (usuario, 2026-12-22): nombre y para
// quién (todo el centro o solo este alumno). Al crearla se abre su página, lista para el primer set
export default function NuevaCategoria({ alumnoId, alumno, tono }: { alumnoId: string; alumno: string; tono: Tono }) {
  const T = useTextos().categoriasNaming
  const router = useRouter()
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [abierta, setAbierta] = useState(false)
  const [nombre, setNombre] = useState('')
  const [soloAlumno, setSoloAlumno] = useState(false)

  const crear = () =>
    startTransition(async () => {
      const r = await crearCategoriaNaming(alumnoId, nombre, soloAlumno)
      if (r.error || !r.href) {
        toast(r.error ?? T.noSePudo, 'error')
        return
      }
      router.push(r.href)
    })

  return (
    <li className="min-w-0">
      <button
        type="button"
        onClick={() => setAbierta(true)}
        className="flex w-full items-center gap-4 rounded-2xl border-2 border-dashed bg-white p-4 text-left transition hover:shadow-md active:scale-[0.99] outline-none focus-visible:ring-4 focus-visible:ring-slate-300"
        style={{ borderColor: tono.medio }}
      >
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl font-bold sm:h-16 sm:w-16" style={{ background: tono.claro, color: tono.oscuro }} aria-hidden>
          +
        </span>
        <span className="flex min-w-0 flex-col gap-1">
          <span className="text-base font-extrabold text-slate-900">{T.nueva.replace(/^\+\s*/, '')}</span>
          <span className="text-xs text-slate-600">{T.nuevaAyuda}</span>
        </span>
      </button>

      {abierta && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4" role="dialog" aria-modal="true" aria-label={T.titulo}>
          <form
            className="w-full max-w-md space-y-4 rounded-2xl bg-white p-5 sm:p-6"
            onSubmit={(e) => {
              e.preventDefault()
              crear()
            }}
          >
            <h2 className="text-lg font-bold text-slate-800">{T.titulo}</h2>
            <label className="block text-sm font-semibold text-slate-700">
              {T.nombre}
              <input
                autoFocus
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                maxLength={40}
                placeholder={T.ejemplo}
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-base font-normal"
              />
            </label>
            <fieldset className="space-y-2 text-sm text-slate-700">
              <legend className="font-semibold">{T.paraQuien}</legend>
              <label className="flex items-start gap-2">
                <input type="radio" name="para" className="mt-1" checked={!soloAlumno} onChange={() => setSoloAlumno(false)} />
                <span>
                  {T.centro}
                  <span className="block text-xs text-slate-500">{T.centroAyuda}</span>
                </span>
              </label>
              <label className="flex items-start gap-2">
                <input type="radio" name="para" className="mt-1" checked={soloAlumno} onChange={() => setSoloAlumno(true)} />
                <span>
                  {T.alumno(alumno)}
                  <span className="block text-xs text-slate-500">{T.alumnoAyuda}</span>
                </span>
              </label>
            </fieldset>
            <p className="text-xs text-slate-500">{T.despues}</p>
            <div className="flex flex-wrap gap-2">
              <button type="submit" disabled={pendiente || !nombre.trim()} className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:bg-slate-300">
                {pendiente ? T.creando : T.crear}
              </button>
              <button type="button" onClick={() => setAbierta(false)} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-700">
                {T.cancelar}
              </button>
            </div>
          </form>
        </div>
      )}
    </li>
  )
}
