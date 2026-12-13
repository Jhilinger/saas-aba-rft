'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Panel } from '../../../ui'
import { useToast } from '../../../providers/toast-provider'
import { useTextos } from '../../textos/cliente'
import type { GenFases } from '../../imitacion-generada'
import { anadirModelo, bajarPaso, cambiarModelo, cambiarObjeto, empezarEmparejamiento, empezarFaseOpcional, ensenarUnoAUno, guardarTipoLetra, guardarListaInicial, retirarModelo } from './imitacion-actions'

export type FilaFase = {
  fase: string
  numero: string
  estado: 'bloqueada' | 'pendiente' | 'en_curso' | 'superada' | 'opcional'
  // Fase opcional que empieza el terapeuta (sensoriales de Igualar); si no, la de emparejar
  opcional: boolean
  // Número de la fase que la abre (opcionales)
  abreTras: string | null
  sondeos: { ronda: number; aciertos: number; total: number; superado: boolean; papel?: boolean }[]
}
export type PasoActual = {
  fase: string
  etapa: string
  conjuntoId: string
  estimulos: { id: string; nombre: string; cambiable: boolean }[]
  ofrecerUnoAUno: boolean
  ofrecerBajar: boolean
  nivel?: number
  // Fases de escalones: el escalón en curso («1 min», «2 turnos»)
  escalon?: string
}
export type ModeloPropio = { id: string; fase: string; nombre: string; delAlumno: boolean }
export type ModeloLista = { id: string; fase: string; nombre: string }

export default function ImitacionPanel({
  programaAlumnoId,
  gen,
  fasesBanco,
  tipoLetra,
  lista,
  puedeEmparejar,
  avisoMotor,
  matriz,
  fases,
  actual,
  aviso,
  propios,
  soloLectura,
  disena,
}: {
  programaAlumnoId: string
  gen: GenFases
  // Escritura: tipo de letra elegido (null = falta elegirlo; undefined = no aplica)
  tipoLetra?: string | null
  // Fases con banco (para añadir modelos propios)
  fasesBanco: string[]
  // Lista inicial «ya lo hace» pendiente (si no, null)
  lista: ModeloLista[] | null
  puedeEmparejar: boolean
  avisoMotor: string | null
  // Matriz verbo × objeto: sus objetos (se pueden cambiar mientras no tenga datos)
  matriz: { fase: string; verbos: string[]; objetos: { id: string; nombre: string }[]; cambiable: boolean } | null
  fases: FilaFase[]
  actual: PasoActual | null
  aviso: 'noQuedan' | 'lista' | 'letra' | null
  propios: ModeloPropio[]
  soloLectura: boolean
  disena: boolean
}) {
  const t = useTextos().imitacion
  const router = useRouter()
  const toast = useToast()
  const [pendiente, iniciar] = useTransition()
  const [nombre, setNombre] = useState('')
  const T = useTextos().imitacion.programas[gen]
  const [fase, setFase] = useState(actual && fasesBanco.includes(actual.fase) ? actual.fase : fasesBanco[0])
  const [marcados, setMarcados] = useState<string[]>([])
  const [paraAlumno, setParaAlumno] = useState(false)
  const [verPropios, setVerPropios] = useState(false)
  const todas = fases.every((f) => f.estado === 'superada' || f.estado === 'opcional' || (f.opcional && f.estado !== 'en_curso'))
  const opcionalEnCurso = fases.some((f) => f.opcional && (f.estado === 'en_curso' || f.estado === 'pendiente'))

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
        <p className="text-xs text-slate-500">{T.ayuda}</p>
      </div>
      {todas && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{T.terminado}</p>}
      {aviso === 'noQuedan' && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{t.noQuedan}</p>}
      {avisoMotor && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{avisoMotor}</p>}
      {tipoLetra !== undefined && (
        <div className="space-y-2 rounded-lg border border-indigo-300 bg-indigo-50/60 p-3 text-sm">
          <p className="font-medium text-indigo-800">{tipoLetra ? t.letra.elegida(t.letra.tipos[tipoLetra] ?? tipoLetra) : t.letra.titulo}</p>
          <p className="text-xs text-slate-600">{tipoLetra ? t.letra.cambiarAyuda : t.letra.ayuda}</p>
          {!soloLectura && (
            <div className="flex flex-wrap gap-1">
              {(['palo', 'script', 'ligada'] as const).map((x) => (
                <button
                  key={x}
                  disabled={pendiente || x === tipoLetra}
                  onClick={() => ejecutar(() => guardarTipoLetra(programaAlumnoId, x))}
                  className={`rounded-full border px-2.5 py-1 text-xs ${x === tipoLetra ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-indigo-50'} disabled:cursor-default`}
                >
                  {t.letra.tipos[x]}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {lista && (
        <div className="space-y-2 rounded-lg border border-indigo-300 bg-indigo-50/60 p-3 text-sm">
          <p className="font-medium text-indigo-800">{t.lista.titulo}</p>
          <p className="text-xs text-slate-600">{t.lista.ayuda}</p>
          {[...new Set(lista.map((m) => m.fase))].map((f) => (
            <div key={f}>
              <p className="text-xs font-semibold text-slate-600">{t.fases[f]?.nombre ?? f}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {lista
                  .filter((m) => m.fase === f)
                  .map((m) => {
                    const on = marcados.includes(m.id)
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMarcados((xs) => (on ? xs.filter((x) => x !== m.id) : [...xs, m.id]))}
                        className={`rounded-full border px-2.5 py-1 text-xs ${on ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700'}`}
                      >
                        {m.nombre}
                      </button>
                    )
                  })}
              </div>
            </div>
          ))}
          {!soloLectura && (
            <button
              disabled={pendiente}
              onClick={() => ejecutar(() => guardarListaInicial(programaAlumnoId, marcados))}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {t.lista.guardar}
            </button>
          )}
        </div>
      )}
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
                      {s.papel ? t.papel(s.ronda, s.aciertos, s.total) : t.sondeo(s.ronda, s.aciertos, s.total)}
                    </span>
                  ))}
                  {f.estado === 'superada' && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">{t.superada}</span>}
                  {f.estado === 'bloqueada' && <span className="text-xs">{f.abreTras ? t.seAbreTras(f.abreTras) : t.seAbreAlTerminar}</span>}
                  {f.estado === 'opcional' && <span className="text-xs text-slate-500">{t.opcional}</span>}
                  {f.estado === 'opcional' && f.opcional && !opcionalEnCurso && !soloLectura && (
                    <button
                      disabled={pendiente}
                      onClick={() => ejecutar(() => empezarFaseOpcional(programaAlumnoId, f.fase))}
                      className="rounded-lg border border-indigo-300 bg-white px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
                    >
                      {t.empezarFase}
                    </button>
                  )}
                  {f.estado === 'opcional' && !f.opcional && puedeEmparejar && !soloLectura && (
                    <button
                      disabled={pendiente}
                      onClick={() => ejecutar(() => empezarEmparejamiento(programaAlumnoId))}
                      className="rounded-lg border border-indigo-300 bg-white px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
                    >
                      {'empezarEmparejamiento' in T ? T.empezarEmparejamiento : t.empezarEmparejamiento}
                    </button>
                  )}
                  {enCurso && !esActual && !f.opcional && opcionalEnCurso && <span className="text-xs text-slate-500">{t.enEspera}</span>}
                  {esActual && <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-indigo-700">{actual.escalon ?? t.etapas[actual.etapa]}{actual.nivel ? ` · ${t.niveles[actual.nivel]}` : ''}</span>}
                  {esActual && !soloLectura && (
                    <Link href={`/dashboard/tomar-datos/aba/${actual.conjuntoId}`} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                      {t.tomarDatos}
                    </Link>
                  )}
                </span>
              </div>
              {matriz && matriz.fase === f.fase && enCurso && (
                <div className="mt-2 rounded bg-white px-2 py-1.5 text-xs text-slate-600">
                  <p className="font-semibold">{t.objetosMatriz}</p>
                  <p className="mt-0.5">{matriz.verbos.join(' · ')}</p>
                  <ul className="mt-1 flex flex-wrap gap-1">
                    {matriz.objetos.map((o) => (
                      <li key={o.id} className="flex items-center gap-1 rounded-full border border-slate-200 px-2 py-0.5">
                        {o.nombre}
                        {matriz.cambiable && !soloLectura && (
                          <button disabled={pendiente} onClick={() => ejecutar(() => cambiarObjeto(programaAlumnoId, o.id))} title={t.noTengo} className="text-indigo-600 hover:underline disabled:opacity-50">
                            ({t.noTengo})
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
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
                            {['objetos', 'conObjeto'].includes(actual.fase) || (gen === 'igualar' && actual.fase !== 'idImagenes') ? t.noTengo : t.cambiar}
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                  {actual.ofrecerBajar && !soloLectura && (
                    <div className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      <p>{t.bajarAyuda}</p>
                      <button
                        disabled={pendiente}
                        onClick={() => ejecutar(() => bajarPaso(programaAlumnoId))}
                        className="mt-1 rounded-lg bg-amber-600 px-3 py-1 font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
                      >
                        {t.bajar}
                      </button>
                    </div>
                  )}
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
              {fasesBanco.filter((f) => propios.some((m) => m.fase === f)).map((f) => (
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
                      {fasesBanco.map((f) => (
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
                  <button disabled={pendiente || nombre.trim().length < 1} className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50">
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
