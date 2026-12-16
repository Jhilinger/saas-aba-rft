'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../../ui'
import { useToast } from '../../../../providers/toast-provider'
import { cambiarOpcionesLenguaje, guardarBloqueRft } from './actions'
import { ensayosHistorias, ensayosMezcla, type PreguntaAprendida } from '../../../comprension-generada'
import { ensayosLenguaje, faseRolLenguaje, NIVELES_LENGUAJE, TIPOS_PREGUNTA, type EnsayoLenguaje, type NivelLenguaje, type RolLenguaje } from '../../../lenguaje-generado'
import { sonarAcierto, type PreferenciasRefuerzo } from '../../../refuerzo-tablet'
import { useTextos } from '../../../textos/cliente'
import type { Json } from '@/database.types'

// «Generalizar al lenguaje» (ver lenguaje-generado.ts): el terapeuta lee una historia corta y
// pregunta; el alumno responde hablando y el terapeuta marca, o elige entre opciones si están
// activadas. Test sin refuerzo; enseñanza con refuerzo y, tras un error, el porqué.

type Registro = { correcto: boolean; respuesta: string; latenciaMs: number; ensayo: EnsayoLenguaje }
const ahora = () => Date.now()

export default function LenguajeTablet({
  programaAlumnoId,
  alumnoId,
  grupo,
  claseId,
  rol,
  nivel,
  hechos,
  opciones,
  refuerzo,
  terminado,
  comprension = null,
}: {
  // Fases 6 y 7 de «Comprensión Relacional»: otras historias y otros textos (misma pantalla)
  comprension?: { fase: 'mezcla' | 'historias'; hechas: ('mezcla' | 'historias')[]; preguntas: PreguntaAprendida[] } | null
  programaAlumnoId: string
  alumnoId: string
  grupo: string | null
  claseId: string | null
  rol: RolLenguaje | null
  nivel: NivelLenguaje | null
  hechos: NivelLenguaje[]
  opciones: boolean
  refuerzo: PreferenciasRefuerzo
  terminado: boolean
}) {
  const t = useTextos()
  const T = t.lenguaje
  const router = useRouter()
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [ensayos, setEnsayos] = useState<EnsayoLenguaje[] | null>(null)
  const [i, setI] = useState(0)
  const [registros, setRegistros] = useState<Registro[]>([])
  // Enseñanza: tras un error se enseña el porqué antes de seguir
  const [porque, setPorque] = useState(false)
  const [elegida, setElegida] = useState<string | null>(null)
  const [estrellas, setEstrellas] = useState(0)
  const [resultado, setResultado] = useState<{ aciertos: number; total: number; superado: boolean | null; porTipo: { tipo: string; aciertos: number; total: number }[] } | null>(null)
  const [salir, setSalir] = useState(false)
  const inicioEnsayo = useRef(0)
  const inicioBloque = useRef(0)
  const ev = ensayos?.[i]

  useEffect(() => {
    inicioEnsayo.current = ahora()
  }, [i, ensayos])

  const C = t.comprension
  if (terminado) return <Panel className="p-5 text-sm text-emerald-800">{comprension ? C.terminado : T.terminado}</Panel>
  if (!grupo || !claseId || !rol || (!nivel && !comprension)) return null
  const nombreNivel = comprension ? C.fases[comprension.fase] : T.niveles[nivel!]
  const explicacionNivel = comprension ? C.explicacion[comprension.fase] : T.explicacion[nivel!]
  const chips = comprension
    ? (['mezcla', 'historias'] as const).map((f) => ({ clave: f, nombre: C.fases[f], hecho: comprension.hechas.includes(f), actual: f === comprension.fase }))
    : NIVELES_LENGUAJE.map((k) => ({ clave: String(k), nombre: T.niveles[k], hecho: hechos.includes(k), actual: k === nivel }))

  const prueba = rol === 'probar'

  const empezar = () => {
    inicioBloque.current = ahora()
    setRegistros([])
    setEstrellas(0)
    setResultado(null)
    setPorque(false)
    setElegida(null)
    setI(0)
    setEnsayos(comprension ? (comprension.fase === 'mezcla' ? ensayosMezcla(comprension.preguntas) : ensayosHistorias()) : ensayosLenguaje(nivel!))
  }

  const terminar = (lista: Registro[]) =>
    startTransition(async () => {
      const res = await guardarBloqueRft(
        programaAlumnoId,
        alumnoId,
        grupo,
        faseRolLenguaje(rol),
        'A',
        'B',
        opciones ? 3 : 0,
        lista.map((r) => ({
          claseId,
          estimuloOrigenId: null,
          estimuloDestinoId: null,
          correcto: r.correcto,
          ayuda: 'independiente',
          latenciaMs: r.latenciaMs,
          pregunta: r.ensayo.pregunta,
          respuesta: r.respuesta,
          forma: opciones ? 'oyente' : 'hablante',
          generado: (comprension
            ? { comprension: comprension.fase, tipo: r.ensayo.tipo, tipoPregunta: r.ensayo.porque === r.ensayo.historia ? null : r.ensayo.porque, historia: r.ensayo.historia || null, esperada: r.ensayo.respuesta }
            : { lenguaje: r.ensayo.clase, tipo: r.ensayo.tipo, nivel: r.ensayo.nivel, historia: r.ensayo.historia, esperada: r.ensayo.respuesta }) as Json,
        })),
        undefined,
        Math.round((ahora() - inicioBloque.current) / 1000),
        [],
        'tableta',
        null,
        [],
        false,
        'hablante',
        false,
        inicioBloque.current
      )
      if (res.error) return toast(res.error, 'error')
      const porTipo = TIPOS_PREGUNTA.flatMap((tipo) => {
        const de = lista.filter((r) => r.ensayo.tipo === tipo)
        return de.length ? [{ tipo, aciertos: de.filter((r) => r.correcto).length, total: de.length }] : []
      })
      setResultado({ aciertos: lista.filter((r) => r.correcto).length, total: lista.length, superado: prueba ? !!res.dominadoAhora : null, porTipo })
      setEnsayos(null)
    })

  const siguiente = (lista: Registro[]) => {
    setPorque(false)
    setElegida(null)
    if (ensayos && i + 1 < ensayos.length) setI(i + 1)
    else terminar(lista)
  }

  const marcar = (bien: boolean, respuesta?: string) => {
    if (!ev || porque) return
    const r: Registro = { correcto: bien, respuesta: respuesta ?? (bien ? ev.respuesta : ''), latenciaMs: ahora() - inicioEnsayo.current, ensayo: ev }
    const lista = [...registros, r]
    setRegistros(lista)
    if (!prueba && bien) {
      if (refuerzo.fichas) setEstrellas((e) => e + 1)
      if (refuerzo.sonido) sonarAcierto()
    }
    // En la enseñanza, un error enseña el porqué; en el test se sigue sin más
    if (!prueba && !bien) return setPorque(true)
    if (opciones) {
      setElegida(respuesta ?? null)
      setTimeout(() => siguiente(lista), 500)
    } else siguiente(lista)
  }

  // ----- Pantalla durante el bloque -----
  if (ensayos && ev) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-2 text-xs text-slate-400">
          {nombreNivel} · {prueba ? T.test : T.ensenar} · {i + 1}/{ensayos.length}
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
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 overflow-y-auto p-5">
          {ev.historia && (
          <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{ev.nueva ? T.leaHistoria : T.mismaHistoria}</p>
              <p className="mt-1 text-xl leading-relaxed text-slate-800">{ev.historia}</p>
            </div>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{T.pregunte}</p>
            <p className="mt-1 text-3xl font-semibold text-slate-900">«{ev.pregunta}»</p>
          </div>
          {!opciones && (
            <div className="rounded-2xl bg-emerald-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">{T.respuesta}</p>
              <p className="mt-1 text-2xl font-bold text-emerald-800">{ev.respuesta}</p>
            </div>
          )}
          {porque && (
            <div className="rounded-2xl bg-amber-50 p-4 text-amber-900">
              <p className="text-xs font-semibold uppercase tracking-wider">{T.expliquele}</p>
              <p className="mt-1 text-lg">{ev.porque} {T.asiQue(ev.respuesta)}</p>
            </div>
          )}
          {opciones && !porque && (
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {ev.opciones.map((o) => (
                <button
                  key={o}
                  onClick={() => marcar(o === ev.respuesta || (ev.respuesta.startsWith(o) && o !== ''), o)}
                  className={`rounded-2xl border-2 px-6 py-4 text-2xl font-semibold ${elegida === o ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-white'}`}
                >
                  {o}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-3 border-t border-slate-200 p-4">
          {porque ? (
            <button className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white" onClick={() => siguiente(registros)}>{T.seguir}</button>
          ) : (
            !opciones && (
              <>
                <button className="rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white" onClick={() => marcar(true)}>{T.correcto}</button>
                <button className="rounded-xl bg-rose-600 px-6 py-3 font-semibold text-white" onClick={() => marcar(false)}>{T.error}</button>
              </>
            )
          )}
        </div>
        <div className="flex justify-center gap-1 pb-3 text-xl">
          {!prueba && refuerzo.fichas
            ? Array.from({ length: Math.max(10, ensayos.length) }, (_, k) => <span key={k} className={k < estrellas ? 'text-amber-400' : 'text-slate-200'}>★</span>)
            : prueba && <span className="text-xs text-slate-400">{t.refuerzo.tests}</span>}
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
          <p className={`text-lg font-semibold ${resultado.superado === false ? 'text-amber-800' : 'text-emerald-800'}`}>
            {resultado.superado === null ? T.guardado : resultado.superado ? (comprension ? C.superado : T.superado) : T.noSuperado}
          </p>
          <p className="text-sm text-slate-600">{T.aciertos(resultado.aciertos, resultado.total)}</p>
          <ul className="flex flex-wrap gap-2 text-xs" aria-label={T.porTipo}>
            {!comprension && resultado.porTipo.map((x) => (
              <li key={x.tipo} className={`rounded-full px-2.5 py-1 ${x.aciertos === x.total ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                {T.tipos[x.tipo]} {x.aciertos}/{x.total}
              </li>
            ))}
          </ul>
          {resultado.superado === false && <p className="text-sm text-slate-700">{T.trasFallo}</p>}
          <Button onClick={() => { setResultado(null); router.refresh() }}>{T.siguiente}</Button>
        </Panel>
      ) : (
        <Panel className="space-y-4 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{comprension ? C.titulo : T.fase}</p>
            <p className="text-lg font-semibold text-slate-800">{nombreNivel} · {prueba ? T.test : T.ensenar}</p>
            <p className="mt-1 text-sm text-slate-600">{explicacionNivel}</p>
            <p className="mt-1 text-sm text-slate-600">{prueba ? T.ayudaTest : T.ayudaEnsenar}</p>
          </div>
          <ol className="flex flex-wrap gap-2 text-xs">
            {chips.map((k) => (
              <li key={k.clave} className={`rounded-full px-2.5 py-1 ${k.hecho ? 'bg-emerald-50 text-emerald-700' : k.actual ? 'bg-indigo-50 font-semibold text-indigo-700' : 'bg-slate-50 text-slate-400'}`}>
                {k.hecho ? '✓ ' : ''}
                {k.nombre}
              </li>
            ))}
          </ol>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              id="lenguaje-opciones"
              type="checkbox"
              className="h-4 w-4"
              checked={opciones}
              disabled={pendiente}
              onChange={(e) =>
                startTransition(async () => {
                  const r = await cambiarOpcionesLenguaje(programaAlumnoId, e.target.checked)
                  if (r.error) toast(r.error, 'error')
                  router.refresh()
                })
              }
            />
            {T.conOpciones}
          </label>
          <Button onClick={empezar} disabled={pendiente}>{T.empezar}</Button>
        </Panel>
      )}
    </div>
  )
}
