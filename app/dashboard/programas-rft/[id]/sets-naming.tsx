'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '../../../providers/toast-provider'
import { useTextos } from '../../textos/cliente'
import { Miniatura } from '../../naming-imagenes'
import { FASES_SET } from '../../naming-sets'
import type { SetNaming } from '../../naming-sets-servidor'
import type { ImagenesBanco } from '../../tomar-datos/rft/[programaId]/pantalla-tablet'
import { borrarSet, marcarCategoriaAprendida } from './sets-actions'
import { borrarCategoriaNaming, renombrarCategoriaNaming } from '../../alumnos/[id]/modulos/categorias-actions'

// Categoría propia (categorias-actions): para quién es y si el usuario la puede renombrar o borrar
type CategoriaPropia = { baseId: string; soloAlumno: boolean; alumno: string; gestionable: boolean }

// Página de un Naming: la lista de sets del terapeuta (naming-sets.ts). Cada set enseña sus
// ítems, sus tres fases y un solo botón para seguir; la app pasa sola de fase
export default function SetsNaming({ titulo, categoriaPropia, aprendida, fechaAprendida, programaAlumnoId, sets, imagenes }: { titulo: string; categoriaPropia: CategoriaPropia | null; aprendida: boolean; fechaAprendida: string | null; programaAlumnoId: string; sets: SetNaming[]; imagenes: ImagenesBanco }) {
  const T = useTextos().setsNaming
  const router = useRouter()
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [borrando, setBorrando] = useState<string | null>(null)
  const [confirmando, setConfirmando] = useState(false)
  const TC = useTextos().categoriasNaming
  // Opciones de la categoría propia: cambiar el nombre o borrarla
  const [opciones, setOpciones] = useState<null | 'menu' | 'borrar'>(null)
  const [nombre, setNombre] = useState(titulo.replace(/^Naming:\s*/, ''))
  const renombrar = () =>
    startTransition(async () => {
      if (!categoriaPropia) return
      const r = await renombrarCategoriaNaming(categoriaPropia.baseId, programaAlumnoId, nombre)
      if (r.error) toast(r.error, 'error')
      else setOpciones(null)
      router.refresh()
    })
  const borrarCategoria = () =>
    startTransition(async () => {
      if (!categoriaPropia) return
      const r = await borrarCategoriaNaming(categoriaPropia.baseId, programaAlumnoId)
      if (r.error || !r.href) {
        toast(r.error ?? TC.noSePudo, 'error')
        return
      }
      router.push(r.href)
    })
  const marcar = () =>
    startTransition(async () => {
      const r = await marcarCategoriaAprendida(programaAlumnoId, !aprendida)
      if (r.error) toast(r.error, 'error')
      setConfirmando(false)
      router.refresh()
    })
  const aprendidos = sets.filter((s) => s.fase === null).reduce((a, s) => a + s.items.length, 0)
  const enCurso = sets.filter((s) => s.fase !== null).length
  // En la página, solo los sets que se trabajan; los aprendidos, plegados al final
  const activos = sets.filter((s) => s.fase !== null)
  const hechos = sets.filter((s) => s.fase === null)
  const fecha = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) : '')

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-600 px-5 py-4 text-white">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{titulo}</h1>
          {categoriaPropia && <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100">{categoriaPropia.soloAlumno ? TC.soloAlumno(categoriaPropia.alumno) : TC.delCentro}</p>}
          <p className="text-sm text-emerald-50">
            {aprendida && <span className="font-semibold text-white">{T.categoriaAprendida(fechaAprendida ? fecha(fechaAprendida) : null)} · </span>}
            {T.resumen(aprendidos, enCurso)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Botones en círculo, sin texto (usuario, 2026-12-22): + nuevo set, ✓ categoría aprendida */}
          <Link
            href={`/dashboard/programas-rft/${programaAlumnoId}/nuevo-set`}
            aria-label={T.nuevoSetAyuda}
            title={T.nuevoSetAyuda}
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white text-2xl font-bold leading-none text-white transition hover:bg-white/15"
          >
            +
          </Link>
          {/* Dar por aprendida la categoría (criterio del terapeuta), o volver a abrirla: un ✓ sin texto */}
          <button
            type="button"
            onClick={() => setConfirmando(true)}
            disabled={pendiente}
            aria-label={aprendida ? T.reabrir : T.darAprendida}
            title={aprendida ? T.reabrir : T.darAprendida}
            aria-pressed={aprendida}
            className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-white text-lg font-bold transition disabled:opacity-50 ${aprendida ? 'bg-white text-emerald-700 hover:bg-emerald-50' : 'text-white hover:bg-white/15'}`}
          >
            ✓
          </button>
          {categoriaPropia?.gestionable && (
            <button
              type="button"
              onClick={() => setOpciones(opciones ? null : 'menu')}
              aria-label={TC.opciones}
              title={TC.opciones}
              aria-expanded={!!opciones}
              className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white text-lg font-bold leading-none text-white transition hover:bg-white/15"
            >
              ⋯
            </button>
          )}
        </div>
        {categoriaPropia?.gestionable && opciones && (
          <div className="flex w-full flex-wrap items-center justify-end gap-2 text-sm">
            {opciones === 'menu' ? (
              <>
                <label className="sr-only" htmlFor="nombre-categoria">{TC.renombrar}</label>
                <input id="nombre-categoria" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={40} className="w-56 rounded-lg px-2 py-1 text-slate-800" />
                <button type="button" disabled={pendiente || !nombre.trim()} onClick={renombrar} className="rounded-lg bg-white px-3 py-1 font-semibold text-emerald-700 disabled:opacity-50">
                  {TC.guardar}
                </button>
                <button type="button" onClick={() => setOpciones('borrar')} className="rounded-lg border border-white/70 px-3 py-1">
                  {TC.borrar}
                </button>
              </>
            ) : (
              <>
                <span>{TC.borrarAviso}</span>
                <button type="button" disabled={pendiente} onClick={borrarCategoria} className="rounded-lg bg-rose-600 px-3 py-1 font-semibold text-white disabled:opacity-50">
                  {TC.borrar}
                </button>
              </>
            )}
            <button type="button" onClick={() => setOpciones(null)} className="rounded-lg border border-white/70 px-2 py-1" aria-label={TC.cancelar}>
              ✕
            </button>
          </div>
        )}
        {confirmando && (
          <div className="flex w-full flex-wrap items-center justify-end gap-2 text-sm">
            <span>{aprendida ? T.reabrirAviso : T.darAprendidaAviso}</span>
            <button type="button" disabled={pendiente} onClick={marcar} className="rounded-lg bg-white px-3 py-1 font-semibold text-emerald-700 disabled:opacity-50">
              {pendiente ? '…' : T.si}
            </button>
            <button type="button" onClick={() => setConfirmando(false)} className="rounded-lg border border-white/70 px-2 py-1" aria-label="Cancelar">
              ✕
            </button>
          </div>
        )}
      </div>

      {!activos.length && <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-600">{T.sinSets}</p>}

      {activos.map((s) => {
        const conDatos = s.hechas.length > 0 || s.ultimo !== null
        return (
          <article key={s.grupo} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold text-slate-800">{T.set(s.n)}</p>
                <p className="text-xs text-slate-500">
                  {T.items(s.items.length)}
                  {s.creado ? ` · ${T.creado(fecha(s.creado))}` : ''}
                </p>
              </div>
              {s.fase ? (
                <div className="flex items-center gap-2">
                  {!conDatos &&
                    (borrando === s.grupo ? (
                      <span className="flex items-center gap-2 text-xs text-slate-600">
                        {T.borrarAviso}
                        <button
                          disabled={pendiente}
                          className="rounded-lg bg-rose-600 px-2 py-1 font-semibold text-white"
                          onClick={() =>
                            startTransition(async () => {
                              const r = await borrarSet(programaAlumnoId, s.grupo)
                              if (r.error) toast(r.error, 'error')
                              setBorrando(null)
                              router.refresh()
                            })
                          }
                        >
                          {T.borrar}
                        </button>
                        <button className="rounded-lg border px-2 py-1" onClick={() => setBorrando(null)}>
                          ✕
                        </button>
                      </span>
                    ) : (
                      <button className="text-xs text-slate-500 hover:text-rose-700" onClick={() => setBorrando(s.grupo)}>
                        {T.borrar}
                      </button>
                    ))}
                  <Link
                    href={`/dashboard/tomar-datos/rft/${programaAlumnoId}?grupo=${encodeURIComponent(s.grupo)}`}
                    aria-label={s.generalizacionFallada ? T.repetirPrueba : conDatos ? T.seguir : T.empezar}
                    title={s.generalizacionFallada ? T.repetirPrueba : conDatos ? T.seguir : T.empezar}
                    className={`flex h-11 w-11 items-center justify-center rounded-full text-white transition ${s.generalizacionFallada ? 'bg-amber-500 hover:bg-amber-600' : 'bg-emerald-600 hover:bg-emerald-700'}`}
                  >
                    {/* En círculo y sin texto (usuario, 2026-12-22): Play; si falló la generalización, ↻ en ámbar */}
                    {s.generalizacionFallada ? (
                      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="currentColor" aria-hidden>
                        <path d="M7 4.5v15l12.5-7.5z" />
                      </svg>
                    )}
                  </Link>
                </div>
              ) : (
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">✓ {T.aprendidoEl}</span>
              )}
            </div>
            <ul className="flex flex-wrap gap-2">
              {s.items.map((i) => (
                <li key={i.claseId} className="flex w-[4.5rem] flex-col items-center gap-1 text-center">
                  <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                    <Miniatura url={i.concepto_imagen ? (imagenes[i.concepto_imagen]?.['1'] ?? null) : null} pantalla={i.pantalla} lado="3.25rem" />
                  </span>
                  <span className="text-xs font-medium text-slate-700">{i.palabra}</span>
                </li>
              ))}
            </ul>
            <ol className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
              {FASES_SET.map((f, k) => {
                const hecha = s.hechas.includes(f)
                const actual = s.fase === f
                return (
                  <li
                    key={f}
                    title={T.faseAyuda[f]}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold ${hecha ? 'bg-emerald-50 text-emerald-700' : actual ? (s.generalizacionFallada ? 'bg-amber-50 text-amber-800' : 'bg-indigo-50 text-indigo-800') : 'bg-slate-50 text-slate-500'}`}
                  >
                    {hecha ? '✓ ' : actual ? '● ' : ''}
                    {k + 1} · {T.fases[f]}
                    {actual && s.ultimo !== null ? ` · ${s.ultimo} %` : ''}
                  </li>
                )
              })}
            </ol>
            {s.generalizacionFallada && <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">{T.noGeneraliza}</p>}
          </article>
        )
      })}
      {hechos.length > 0 && (
        <details className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium text-slate-600">{T.aprendidos(hechos.length)}</summary>
          <ul className="divide-y divide-slate-100 pt-2">
            {hechos.map((s) => (
              <li key={s.grupo} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2">
                <span className="w-16 text-sm font-semibold text-slate-700">{T.set(s.n)}</span>
                <span className="flex flex-wrap gap-2">
                  {s.items.map((i) => (
                    <span key={i.claseId} className="flex items-center gap-1.5 text-xs text-slate-600">
                      <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-md bg-slate-50">
                        <Miniatura url={i.concepto_imagen ? (imagenes[i.concepto_imagen]?.['1'] ?? null) : null} pantalla={i.pantalla} lado="1.8rem" />
                      </span>
                      {i.palabra}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}
