'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../../ui'
import { useToast } from '../../../../providers/toast-provider'
import { guardarBloqueRft } from './actions'
import { ensayosFlex, FASES_FLEX, UMBRAL_FLUIDEZ_MS, type EnsayoFlex, type EtapaFlex, type FaseFlex } from '../../../flexibilidad-generada'
import { sonarAcierto, type PreferenciasRefuerzo } from '../../../refuerzo-tablet'
import { useTextos } from '../../../textos/cliente'
import type { Json } from '@/database.types'

// «Flexibilidad y Fluidez Cognitiva» (ver flexibilidad-generada.ts): premisas con palabras
// inventadas y una pregunta de sí, no o no se sabe. Lo toca el alumno (si lee) o el terapeuta
// tras oírle. Con retroalimentación en cada ensayo. En la etapa de fluidez solo cuentan los
// aciertos en menos de 3 s.

type Registro = { correcto: boolean; elegida: string; latenciaMs: number; ensayo: EnsayoFlex }
const ahora = () => Date.now()

export default function FlexibilidadTablet({
  programaAlumnoId,
  alumnoId,
  grupo,
  claseId,
  fase,
  etapa,
  hechas,
  refuerzo,
  terminado,
}: {
  programaAlumnoId: string
  alumnoId: string
  grupo: string | null
  claseId: string | null
  fase: FaseFlex | null
  etapa: EtapaFlex | null
  // Fases superadas también en fluidez
  hechas: FaseFlex[]
  refuerzo: PreferenciasRefuerzo
  terminado: boolean
}) {
  const t = useTextos()
  const T = t.flexibilidad
  const router = useRouter()
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [ensayos, setEnsayos] = useState<EnsayoFlex[] | null>(null)
  const [i, setI] = useState(0)
  const [registros, setRegistros] = useState<Registro[]>([])
  const [aviso, setAviso] = useState<{ bien: boolean; lento: boolean } | null>(null)
  const [estrellas, setEstrellas] = useState(0)
  const [resultado, setResultado] = useState<{ aciertos: number; total: number; lentos: number; superado: boolean } | null>(null)
  const [salir, setSalir] = useState(false)
  const inicioEnsayo = useRef(0)
  const inicioBloque = useRef(0)
  const ev = ensayos?.[i]

  useEffect(() => {
    inicioEnsayo.current = ahora()
  }, [i, ensayos])

  if (terminado) return <Panel className="p-5 text-sm text-emerald-800">{T.terminado}</Panel>
  if (!grupo || !claseId || !fase || !etapa) return null
  const fluidez = etapa === 'fluidez'

  const empezar = () => {
    inicioBloque.current = ahora()
    setRegistros([])
    setEstrellas(0)
    setResultado(null)
    setAviso(null)
    setI(0)
    setEnsayos(ensayosFlex(fase))
  }

  const terminar = (lista: Registro[]) =>
    startTransition(async () => {
      const res = await guardarBloqueRft(
        programaAlumnoId,
        alumnoId,
        grupo,
        'entrenamiento',
        'A',
        'B',
        3,
        lista.map((r) => ({
          claseId,
          estimuloOrigenId: null,
          estimuloDestinoId: null,
          correcto: r.correcto,
          ayuda: 'independiente',
          latenciaMs: r.latenciaMs,
          pregunta: `${r.ensayo.premisas.join(' ')} ${r.ensayo.pregunta}`,
          respuesta: r.elegida,
          generado: { flexibilidad: fase, etapa, marco: r.ensayo.marco, esperada: r.ensayo.respuesta, lento: fluidez && r.elegida === r.ensayo.respuesta && r.latenciaMs > UMBRAL_FLUIDEZ_MS } as Json,
        })),
        undefined,
        Math.round((ahora() - inicioBloque.current) / 1000),
        [],
        'tableta',
        null,
        [],
        true,
        'oyente',
        false,
        inicioBloque.current
      )
      if (res.error) return toast(res.error, 'error')
      setResultado({
        aciertos: lista.filter((r) => r.correcto).length,
        total: lista.length,
        lentos: lista.filter((r) => r.elegida === r.ensayo.respuesta && !r.correcto).length,
        superado: !!res.dominadoAhora,
      })
      setEnsayos(null)
    })

  const elegir = (o: string) => {
    if (!ev || aviso) return
    const latenciaMs = ahora() - inicioEnsayo.current
    const bien = o === ev.respuesta
    // En fluidez, un acierto lento no cuenta como acierto
    const lento = fluidez && bien && latenciaMs > UMBRAL_FLUIDEZ_MS
    const lista = [...registros, { correcto: bien && !lento, elegida: o, latenciaMs, ensayo: ev }]
    setRegistros(lista)
    if (bien) {
      if (refuerzo.fichas && !lento) setEstrellas((e) => e + 1)
      if (refuerzo.sonido && !lento) sonarAcierto()
    }
    setAviso({ bien, lento })
    setTimeout(
      () => {
        setAviso(null)
        if (ensayos && i + 1 < ensayos.length) setI(i + 1)
        else terminar(lista)
      },
      bien && !lento ? 600 : 2200
    )
  }

  // ----- Pantalla del bloque -----
  if (ensayos && ev) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-2 text-xs text-slate-400">
          {T.fases[fase]} · {fluidez ? T.fluidez : T.precision} · {i + 1}/{ensayos.length}
          <span className="flex-1" />
          {salir ? (
            <span className="flex items-center gap-2">
              {T.salirAviso}
              <button className="rounded-lg bg-rose-600 px-2 py-1 font-semibold text-white" onClick={() => { setEnsayos(null); setSalir(false) }}>{T.salir}</button>
              <button className="rounded-lg border px-2 py-1" onClick={() => setSalir(false)}>✕</button>
            </span>
          ) : (
            <button className="rounded-lg border border-slate-200 px-3 py-1 text-slate-500" onClick={() => setSalir(true)}>{T.salir}</button>
          )}
        </div>
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-6 p-5 text-center">
          <div className="space-y-1 text-2xl leading-relaxed text-slate-800">
            {ev.premisas.map((p, k) => <p key={k}>{p}</p>)}
          </div>
          <p className="text-3xl font-semibold text-slate-900">{ev.pregunta}</p>
          <div className="flex flex-wrap justify-center gap-3">
            {ev.opciones.map((o) => (
              <button
                key={o}
                onClick={() => elegir(o)}
                disabled={!!aviso}
                className={`min-w-32 rounded-2xl border-2 px-6 py-4 text-2xl font-semibold ${
                  aviso && o === ev.respuesta ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-white text-slate-800'
                }`}
              >
                {o}
              </button>
            ))}
          </div>
          <p className="h-6 text-base font-medium" aria-live="polite">
            {aviso && (aviso.bien ? (aviso.lento ? <span className="text-amber-700">{T.lento}</span> : <span className="text-emerald-700">✓</span>) : <span className="text-rose-700">{T.eraOtra(ev.respuesta)}</span>)}
          </p>
        </div>
        <div className="flex justify-center gap-1 pb-3 text-xl">
          {refuerzo.fichas && Array.from({ length: ensayos.length }, (_, k) => <span key={k} className={k < estrellas ? 'text-amber-400' : 'text-slate-200'}>★</span>)}
        </div>
        {pendiente && <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/70 text-sm text-slate-600">{T.guardando}</div>}
      </div>
    )
  }

  // ----- Antes de empezar y resultado -----
  return (
    <div className="space-y-4">
      {resultado ? (
        <Panel className="space-y-2 p-5">
          <p className={`text-lg font-semibold ${resultado.superado ? 'text-emerald-800' : 'text-slate-800'}`}>{resultado.superado ? T.superado : T.guardado}</p>
          <p className="text-sm text-slate-600">{fluidez ? T.aciertosRapidos(resultado.aciertos, resultado.total) : T.aciertos(resultado.aciertos, resultado.total)}</p>
          {fluidez && resultado.lentos > 0 && <p className="text-sm text-amber-800">{T.lentos(resultado.lentos)}</p>}
          <Button onClick={() => { setResultado(null); router.refresh() }}>{T.siguiente}</Button>
        </Panel>
      ) : (
        <Panel className="space-y-4 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{T.titulo}</p>
            <p className="text-lg font-semibold text-slate-800">{T.fases[fase]} · {fluidez ? T.fluidez : T.precision}</p>
            <p className="mt-1 text-sm text-slate-600">{T.explicacion[fase]}</p>
            <p className="mt-1 text-sm text-slate-600">{fluidez ? T.ayudaFluidez : T.ayudaPrecision}</p>
          </div>
          <ol className="flex flex-wrap gap-2 text-xs">
            {FASES_FLEX.map((f) => (
              <li key={f} className={`rounded-full px-2.5 py-1 ${hechas.includes(f) ? 'bg-emerald-50 text-emerald-700' : f === fase ? 'bg-indigo-50 font-semibold text-indigo-700' : 'bg-slate-50 text-slate-400'}`}>
                {hechas.includes(f) ? '✓ ' : ''}
                {T.fases[f]}
              </li>
            ))}
          </ol>
          <Button onClick={empezar} disabled={pendiente}>{T.empezar}</Button>
        </Panel>
      )}
    </div>
  )
}
