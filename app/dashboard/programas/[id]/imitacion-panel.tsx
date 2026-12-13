'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Panel } from '../../../ui'
import { useToast } from '../../../providers/toast-provider'
import { useTextos } from '../../textos/cliente'
import { anadirModelo, cambiarModelo, ensenarUnoAUno, retirarModelo } from './imitacion-actions'

export type FilaFase = {
  fase: string
  numero: string
  estado: 'bloqueada' | 'pendiente' | 'en_curso' | 'superada'
  sondeos: { ronda: number; aciertos: number; total: number; superado: boolean }[]
}
export type PasoActual = {
  fase: string
  etapa: string
  conjuntoId: string
  estimulos: { id: string; nombre: string; cambiable: boolean }[]
  ofrecerUnoAUno: boolean
}
export type ModeloPropio = { id: string; fase: string; nombre: string; delAlumno: boolean }

const FASES_BANCO = ['objetos', 'gruesa', 'fina', 'orofacial']

export default function ImitacionPanel({
  programaAlumnoId,
  fases,
  actual,
  aviso,
  propios,
  soloLectura,
  disena,
}: {
  programaAlumnoId: string
  fases: FilaFase[]
  actual: PasoActual | null
  aviso: string | null
  propios: ModeloPropio[]
  soloLectura: boolean
  disena: boolean
}) {
  const t = useTextos().imitacion
  const router = useRouter()
  const toast = useToast()
  const [pendiente, iniciar] = useTransition()
  const [nombre, setNombre] = useState('')
  const [fase, setFase] = useState(actual && FASES_BANCO.includes(actual.fase) ? actual.fase : 'objetos')
  const [paraAlumno, setParaAlumno] = useState(false)
  const [verPropios, setVerPropios] = useState(false)
  const todas = fases.every((f) => f.estado === 'superada')

  const ejecutar = (fn: () => Promise<{ error?: string; success?: boolean }>, tras?: () => void) =>
    iniciar(async () => {
      const r = await fn()
      if (r.error) toast(r.error, 'error')
      else {
        tras?.()
        router.refresh()
      }
    })

  return (
    <Panel className="space-y-3 p-4">
      <div>
        <p className="text-sm font-semibold text-slate-700">{t.titulo}</p>
        <p className="text-xs text-slate-500">{t.ayuda}</p>
      </div>
      {todas && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{t.terminado}</p>}
      {aviso && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{aviso}</p>}
      <ol className="space-y-2">
        {fases.map((f) => {
          const enCurso = f.estado === 'en_curso' || f.estado === 'pendiente'
          const esActual = enCurso && actual?.fase === f.fase
          const textos = t.fases[f.fase]
          return (
            <li
              key={f.fase}
              className={`rounded-lg border px-3 py-2 text-sm ${
                f.estado === 'superada'
                  ? 'border-emerald-100 bg-emerald-50/50 text-slate-600'
                  : f.estado === 'bloqueada'
                    ? 'border-slate-100 bg-slate-50 text-slate-500'
                    : 'border-indigo-300 bg-indigo-50/60'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={enCurso ? 'font-medium text-indigo-800' : ''}>
                  {f.estado === 'bloqueada' && '🔒 '}
                  {f.numero}. {textos.nombre}
                  <span className="ml-1 font-normal text-slate-500">({textos.ejemplo})</span>
                </span>
                <span className="flex shrink-0 flex-wrap items-center gap-2">
                  {f.sondeos.map((s) => (
                    <span key={s.ronda} className={`rounded-full px-2 py-0.5 text-xs ${s.superado ? 'bg-emerald-50 text-emerald-700' : 'bg-white text-slate-600'}`}>
                      {t.sondeo(s.ronda, s.aciertos, s.total)}
                    </span>
                  ))}
                  {f.estado === 'superada' && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">{t.superada}</span>}
                  {f.estado === 'bloqueada' && <span className="text-xs">{t.seAbreAlTerminar}</span>}
                  {esActual && <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-indigo-700">{t.etapas[actual.etapa]}</span>}
                  {esActual && !soloLectura && (
                    <Link href={`/dashboard/tomar-datos/aba/${actual.conjuntoId}`} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                      {t.tomarDatos}
                    </Link>
                  )}
                </span>
              </div>
              {esActual && (
                <div className="mt-2 space-y-2">
                  <ul className="space-y-1">
                    {actual.estimulos.map((e) => (
                      <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 rounded bg-white px-2 py-1 text-slate-700">
                        <span>{e.nombre}</span>
                        {e.cambiable && !soloLectura && (
                          <button
                            disabled={pendiente}
                            onClick={() => ejecutar(() => cambiarModelo(programaAlumnoId, e.id))}
                            className="text-xs text-indigo-600 hover:underline disabled:opacity-50"
                          >
                            {actual.fase === 'objetos' ? t.noTengo : t.cambiar}
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                  {actual.ofrecerUnoAUno && !soloLectura && (
                    <div className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      <p>{t.unoAUnoAyuda}</p>
                      <button
                        disabled={pendiente}
                        onClick={() => ejecutar(() => ensenarUnoAUno(programaAlumnoId))}
                        className="mt-1 rounded-lg bg-amber-600 px-3 py-1 font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                      >
                        {t.unoAUno}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ol>

      {(disena || propios.length > 0) && (
        <div className="border-t border-slate-100 pt-2">
          <button onClick={() => setVerPropios((v) => !v)} className="text-sm font-medium text-slate-700 hover:underline">
            {verPropios ? '▾' : '▸'} {t.propios} ({propios.length})
          </button>
          {verPropios && (
            <div className="mt-2 space-y-3 text-sm">
              <p className="text-xs text-slate-500">{t.propiosAyuda}</p>
              {propios.length === 0 && <p className="text-xs text-slate-500">{t.ninguno}</p>}
              {FASES_BANCO.filter((f) => propios.some((m) => m.fase === f)).map((f) => (
                <div key={f}>
                  <p className="text-xs font-semibold text-slate-600">{t.fases[f].nombre}</p>
                  <ul className="mt-1 space-y-1">
                    {propios
                      .filter((m) => m.fase === f)
                      .map((m) => (
                        <li key={m.id} className="flex items-center justify-between gap-2 rounded bg-slate-50 px-2 py-1">
                          <span>
                            {m.nombre} <span className="text-xs text-slate-500">· {m.delAlumno ? t.delAlumno : t.deLaClinica}</span>
                          </span>
                          {disena && (
                            <button disabled={pendiente} onClick={() => ejecutar(() => retirarModelo(programaAlumnoId, m.id))} className="text-xs text-rose-600 hover:underline disabled:opacity-50">
                              {t.retirar}
                            </button>
                          )}
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
              {disena && (
                <form
                  className="flex flex-wrap items-end gap-2"
                  onSubmit={(ev) => {
                    ev.preventDefault()
                    ejecutar(() => anadirModelo(programaAlumnoId, fase, nombre, paraAlumno), () => setNombre(''))
                  }}
                >
                  <label className="flex min-w-[12rem] flex-1 flex-col text-xs text-slate-600">
                    {t.nuevoModelo}
                    <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={120} className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-base sm:text-sm" />
                  </label>
                  <label className="flex flex-col text-xs text-slate-600">
                    {t.fase}
                    <select value={fase} onChange={(e) => setFase(e.target.value)} className="mt-1 rounded-lg border border-slate-300 px-2 py-1.5 text-base sm:text-sm">
                      {FASES_BANCO.map((f) => (
                        <option key={f} value={f}>
                          {t.fases[f].nombre}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex items-center gap-1 pb-2 text-xs text-slate-600">
                    <input type="checkbox" checked={paraAlumno} onChange={(e) => setParaAlumno(e.target.checked)} />
                    {t.paraAlumno}
                  </label>
                  <button disabled={pendiente || nombre.trim().length < 3} className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50">
                    {t.anadir}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </Panel>
  )
}
