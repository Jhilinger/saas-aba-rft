'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../../ui'
import { useToast } from '../../../../providers/toast-provider'
import Link from 'next/link'
import { comprobarPersonasDeicticas, empezarSondasDeicticas, guardarBloqueRft } from './actions'
import { AYUDA_NIVEL, conPersonas, ensayosDeicticos, faseParte, ensayosSondas, NIVEL_MAX, PARTES_FASE1, PARTES_FASE2, PERSONAS_MINIMAS, personasValidas, resultadoSondas, siguienteNivel, type EnsayoDeictico, type ParteDeictica, type PersonaDeictica } from '../../../deicticos-generada'
import { useTextos } from '../../../textos/cliente'
import type { Json } from '@/database.types'

// «Derivar Relaciones Deícticas», fase 1: el alumno no usa la tableta. La tableta guía al
// terapeuta en cada ensayo (qué hacer, qué preguntar, la respuesta correcta y la ayuda que toca
// al ayudante, situado detrás del alumno) y el terapeuta marca. Ver deicticos-generada.ts.

type Registro = { claseId: string; correcto: boolean; ayuda: string; nivel: number; latenciaMs: number; ensayo: EnsayoDeictico }

const ahora = () => Date.now()

// Texto de la ayuda de cada nivel. Hablante: «X» al oído y guía física (3), solo el principio
// de la palabra y guía física (2), solo guía física (1). Oyente: guía física completa (3),
// parcial (2) o un toque para que empiece (1)
function textoAyuda(e: EnsayoDeictico, nivel: number, T: { guiaParcial: string; toque: string; soloGuia: string; diAlOido: (x: string) => string }) {
  if (e.forma === 'oyente') return nivel === 3 ? e.modelo : nivel === 2 ? T.guiaParcial : T.toque
  const m = /^«([^»]+)»(?:, y (.*))?$/.exec(e.modelo)
  const palabra = m?.[1] ?? e.respuesta
  const guia = m?.[2] ?? null
  if (nivel === 3) return `${T.diAlOido(`«${palabra}»`)}${guia ? ` y ${guia}` : ''}`
  if (nivel === 2) return `${T.diAlOido(`«${palabra.slice(0, palabra.startsWith('En el') ? 7 : guia ? 1 : 3)}…»`)}${guia ? ` y ${guia}` : ''}`
  // Sin guía física (fase 2): solo el primer sonido
  return guia ? `${T.soloGuia}: ${guia}` : T.diAlOido(`«${palabra.slice(0, 1)}…»`)
}

export default function DeicticosTablet({
  programaAlumnoId,
  alumnoId,
  grupo,
  claseId,
  parte,
  hechas,
  titulo,
  terminado,
  personas = [],
  sondas = null,
}: {
  // Últimas sondas de generalización (fase 3, opcionales)
  sondas?: { fecha: string; resultados: { sonda: string; superada: boolean }[] } | null
  // Ficha de personas del programa (fase 2)
  personas?: PersonaDeictica[]
  programaAlumnoId: string
  alumnoId: string
  grupo: string | null
  claseId: string | null
  parte: ParteDeictica | null
  hechas: ParteDeictica[]
  titulo: string
  terminado: boolean
}) {
  const t = useTextos()
  const T = t.deicticos
  const router = useRouter()
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [ensayos, setEnsayos] = useState<EnsayoDeictico[] | null>(null)
  const [i, setI] = useState(0)
  const [registros, setRegistros] = useState<Registro[]>([])
  // Ayuda del ensayo en curso (0 = sin ayuda) y aciertos seguidos con esa ayuda
  const [nivel, setNivel] = useState(0)
  const [seguidos, setSeguidos] = useState(0)
  const [resultado, setResultado] = useState<{ sinAyuda: number; total: number; superada: boolean } | null>(null)
  const [salir, setSalir] = useState(false)
  const inicioEnsayo = useRef(0)
  const inicioBloque = useRef(0)
  // Comprobación de lo que sabe de las personas de la ficha (no se guarda como bloque)
  const [comprobando, setComprobando] = useState<{ persona: PersonaDeictica; pregunta: string; respuesta: string }[] | null>(null)
  const [fallos, setFallos] = useState<string[]>([])
  // Sondas (fase 3): grupo en curso y resultado de la que se acaba de hacer
  const [sondasGrupo, setSondasGrupo] = useState<{ grupo: string; claseId: string } | null>(null)
  const [resSondas, setResSondas] = useState<{ sonda: string; superada: boolean }[] | null>(null)
  const ev = ensayos?.[i]

  useEffect(() => {
    inicioEnsayo.current = ahora()
  }, [i, ensayos])

  // ----- Sondas de generalización (fase 3): opcionales, sin refuerzo ni ayudas -----
  const empezarSondas = () =>
    startTransition(async () => {
      const r = await empezarSondasDeicticas(programaAlumnoId)
      if (!('grupo' in r) || !r.grupo) return toast(r.error ?? T.sinGrupo, 'error')
      inicioBloque.current = ahora()
      setRegistros([])
      setResSondas(null)
      setNivel(0)
      setSeguidos(0)
      setI(0)
      setSondasGrupo({ grupo: r.grupo, claseId: r.claseId })
      setEnsayos(ensayosSondas(personas))
    })
  const bloqueSondas = (
    <div className="space-y-2 rounded-xl border border-slate-200 p-3">
      <p className="text-sm font-semibold text-slate-700">{T.sondas.titulo}</p>
      <p className="text-sm text-slate-600">{T.sondas.ayuda}</p>
      {sondas && (
        <div className="text-sm">
          <p className="text-xs text-slate-500">{T.sondas.ultimas(new Date(sondas.fecha).toLocaleDateString('es-ES'))}</p>
          <ul className="mt-1 space-y-0.5">
            {sondas.resultados.map((r) => (
              <li key={r.sonda} className={r.superada ? 'text-emerald-700' : 'text-amber-800'}>
                {r.superada ? '✓' : '✗'} {T.sondas.nombres[r.sonda]}
                {!r.superada && <span className="text-slate-500"> · {T.sondas.propuesta[r.sonda]}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      <Button onClick={empezarSondas} disabled={pendiente}>{T.sondas.empezar}</Button>
    </div>
  )

  if (resSondas && !ensayos)
    return (
      <Panel className="space-y-3 p-5">
        <p className="text-lg font-semibold text-slate-800">{T.sondas.resultado}</p>
        <ul className="space-y-1 text-sm">
          {resSondas.map((r) => (
            <li key={r.sonda} className={r.superada ? 'text-emerald-700' : 'text-amber-800'}>
              {r.superada ? `✓ ${T.sondas.nombres[r.sonda]}: ${T.sondas.generalizada}` : `✗ ${T.sondas.nombres[r.sonda]}: ${T.sondas.propuesta[r.sonda]}`}
            </li>
          ))}
        </ul>
        <Button onClick={() => { setResSondas(null); router.refresh() }}>{T.siguiente}</Button>
      </Panel>
    )

  if (terminado && !sondasGrupo)
    return (
      <Panel className="space-y-4 p-5 text-sm">
        <p className="text-emerald-800">{T.terminado}</p>
        {bloqueSondas}
      </Panel>
    )
  if (!sondasGrupo && (!grupo || !parte || !claseId)) return <Panel className="p-5 text-sm text-slate-600">{T.sinGrupo}</Panel>

  // Fase 2 con personas: hacen falta tres conocidas, comprobadas antes de empezar
  const usaPersonas = !!parte && !sondasGrupo && conPersonas(parte)
  const utiles = personasValidas(personas)
  const sinComprobar = utiles.filter((p) => !p.comprobada)
  if (usaPersonas && utiles.length < PERSONAS_MINIMAS)
    return (
      <Panel className="space-y-3 p-5 text-sm">
        <p className="text-slate-700">{T.faltanPersonas(utiles.length, PERSONAS_MINIMAS)}</p>
        <Link href={`/dashboard/programas-rft/${programaAlumnoId}`} className="inline-block rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white">
          {T.irAFicha}
        </Link>
      </Panel>
    )

  const empezarComprobacion = () => {
    setFallos([])
    setI(0)
    setComprobando(
      sinComprobar.flatMap((p) => [
        { persona: p, pregunta: T.comprobarDonde(p.nombre), respuesta: p.donde },
        { persona: p, pregunta: T.comprobarHace(p.nombre), respuesta: p.hace },
      ])
    )
  }
  const marcarComprobacion = (bien: boolean) => {
    if (!comprobando) return
    const actual = comprobando[i]
    const nuevos = bien || fallos.includes(actual.persona.id) ? fallos : [...fallos, actual.persona.id]
    setFallos(nuevos)
    if (i + 1 < comprobando.length) return setI(i + 1)
    startTransition(async () => {
      const r = await comprobarPersonasDeicticas(programaAlumnoId, sinComprobar.map((p) => p.id), nuevos)
      if (r.error) toast(r.error, 'error')
      setComprobando(null)
      setI(0)
      router.refresh()
    })
  }

  const empezar = () => {
    inicioBloque.current = ahora()
    setRegistros([])
    setResultado(null)
    setNivel(0)
    setSeguidos(0)
    setI(0)
    setEnsayos(ensayosDeicticos(parte!, personas).ensayos)
  }

  const terminar = (lista: Registro[]) => {
    startTransition(async () => {
      const res = await guardarBloqueRft(
        programaAlumnoId,
        alumnoId,
        sondasGrupo?.grupo ?? grupo!,
        sondasGrupo ? 'generalizacion' : 'entrenamiento',
        'A',
        'B',
        0,
        lista.map((r) => ({
          claseId: r.claseId,
          estimuloOrigenId: null,
          estimuloDestinoId: null,
          correcto: r.correcto,
          ayuda: r.ayuda,
          nivelAyuda: r.nivel || null,
          latenciaMs: r.latenciaMs,
          pregunta: r.ensayo.pregunta,
          respuesta: r.correcto ? r.ensayo.respuesta : '',
          forma: r.ensayo.forma,
          generado: { deictico: r.ensayo.parte, antes: r.ensayo.antes, clave: r.ensayo.clave, esperada: r.ensayo.respuesta, sonda: r.ensayo.sonda ?? null, control: r.ensayo.control ?? false } as Json,
        })),
        undefined,
        Math.round((ahora() - inicioBloque.current) / 1000),
        [],
        'material',
        null,
        [],
        false,
        'oyente',
        false,
        inicioBloque.current
      )
      if (res.error) {
        toast(res.error, 'error')
        return
      }
      if (sondasGrupo) {
        setResSondas(resultadoSondas(lista.map((r) => ({ sonda: r.ensayo.sonda, correcto: r.correcto }))))
        setSondasGrupo(null)
      } else setResultado({ sinAyuda: lista.filter((r) => r.correcto && r.nivel === 0).length, total: lista.length, superada: !!res.dominadoAhora })
      setEnsayos(null)
    })
  }

  const marcar = (bien: boolean) => {
    if (!ev) return
    const r: Registro = { claseId: sondasGrupo?.claseId ?? claseId!, correcto: bien, ayuda: AYUDA_NIVEL[nivel], nivel, latenciaMs: ahora() - inicioEnsayo.current, ensayo: ev }
    const lista = [...registros, r]
    setRegistros(lista)
    // En las sondas no hay ayudas
    const s = sondasGrupo ? { nivel: 0, seguidos: 0 } : siguienteNivel(nivel, bien, seguidos)
    setNivel(s.nivel)
    setSeguidos(s.seguidos)
    if (ensayos && i + 1 < ensayos.length) setI(i + 1)
    else terminar(lista)
  }

  // ----- Comprobación de lo que sabe de las personas (sin corregir ni reforzar) -----
  if (comprobando && comprobando[i]) {
    const c = comprobando[i]
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-2 text-xs text-slate-400">
          {T.comprobando} · {i + 1}/{comprobando.length}
          <span className="flex-1" />
          <button className="rounded-lg border border-slate-200 px-3 py-1 text-xs text-slate-500" onClick={() => setComprobando(null)}>{T.salir}</button>
        </div>
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{T.pregunte}</p>
            <p className="mt-1 text-3xl font-semibold text-slate-900">«{c.pregunta}»</p>
          </div>
          <div className="rounded-2xl bg-emerald-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">{T.segunFicha}</p>
            <p className="mt-1 text-2xl font-bold text-emerald-800">{c.respuesta.charAt(0).toUpperCase() + c.respuesta.slice(1)}</p>
          </div>
          <p className="text-sm text-slate-500">{T.comprobarAyuda}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 border-t border-slate-200 p-4">
          <button className="rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white" onClick={() => marcarComprobacion(true)}>{T.loSabe}</button>
          <button className="rounded-xl bg-rose-600 px-6 py-3 font-semibold text-white" onClick={() => marcarComprobacion(false)}>{T.noLoSabe}</button>
        </div>
        {pendiente && <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/70 text-sm text-slate-600">{T.guardando}</div>}
      </div>
    )
  }

  // ----- Pantalla del terapeuta durante el bloque -----
  if (ensayos && ev) {
    const conAyuda = nivel > 0
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-2 text-sm text-slate-600">
          <span className="text-xs text-slate-400">
            {sondasGrupo ? T.sondas.titulo : T.partes[parte!]} · {i + 1}/{ensayos.length}
          </span>
          <span className="flex-1" />
          {salir ? (
            <span className="flex items-center gap-2 text-xs">
              {T.salirAviso}
              <button className="rounded-lg bg-rose-600 px-2 py-1 font-semibold text-white" onClick={() => { setEnsayos(null); setSalir(false) }}>
                {T.salir}
              </button>
              <button className="rounded-lg border px-2 py-1" onClick={() => setSalir(false)}>✕</button>
            </span>
          ) : (
            <button className="rounded-lg border border-slate-200 px-3 py-1 text-xs text-slate-500" onClick={() => setSalir(true)}>
              {T.salir}
            </button>
          )}
        </div>

        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 overflow-y-auto p-5">
          {sondasGrupo && <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{T.sondas.nombres[ev.sonda ?? '']}{ev.control ? ` · ${T.sondas.control}` : ''} · {t.tomaDatos.sinRefuerzo}</span>}
          {ev.clave && <span className="w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">{T.clave}</span>}
          {ev.antes && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{T.antes}</p>
              <p className="mt-1 text-lg text-slate-800">{ev.antes}</p>
            </div>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{ev.forma === 'hablante' ? T.pregunte : T.pida}</p>
            <p className="mt-1 text-3xl font-semibold text-slate-900">«{ev.pregunta}»</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-emerald-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">{ev.abierta ? T.respuestaAbierta : T.respuesta}</p>
              <p className={`mt-1 font-bold text-emerald-800 ${ev.abierta ? 'text-xl' : 'text-3xl'}`}>{ev.respuesta}</p>
            </div>
            <div className={`rounded-2xl p-4 ${conAyuda ? 'bg-amber-50' : 'bg-slate-50'}`}>
              <p className={`text-xs font-semibold uppercase tracking-wider ${conAyuda ? 'text-amber-700' : 'text-slate-500'}`}>{conAyuda ? T.ayudaNivel(nivel, NIVEL_MAX) : T.sinAyuda}</p>
              <p className={`mt-1 text-base ${conAyuda ? 'text-amber-900' : 'text-slate-600'}`}>
                {conAyuda ? `${T.ayudante}: ${textoAyuda(ev, nivel, T)}` : T.espere}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 border-t border-slate-200 p-4">
          <button className="rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white" onClick={() => marcar(true)}>
            {conAyuda ? T.conLaAyuda : T.correcto}
          </button>
          <button className="rounded-xl bg-rose-600 px-6 py-3 font-semibold text-white" onClick={() => marcar(false)}>
            {conAyuda ? T.noLoHizo : T.error}
          </button>
        </div>
        {pendiente && <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/70 text-sm text-slate-600">{T.guardando}</div>}
      </div>
    )
  }

  // ----- Antes de empezar y resultado -----
  // Aquí parte no es null: sin parte solo se llega con las sondas en curso (arriba)
  if (!parte) return null
  return (
    <div className="space-y-4">
      {resultado && (
        <Panel className="space-y-2 p-5">
          <p className={`text-lg font-semibold ${resultado.superada ? 'text-emerald-800' : 'text-slate-800'}`}>{resultado.superada ? T.superada : T.guardado}</p>
          <p className="text-sm text-slate-600">{T.aciertos(resultado.sinAyuda, resultado.total)}</p>
          <Button onClick={() => { setResultado(null); router.refresh() }}>{T.siguiente}</Button>
        </Panel>
      )}
      {!resultado && (
        <Panel className="space-y-4 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{titulo} · {faseParte(parte) === 1 ? T.fase1 : T.fase2}</p>
            <p className="text-lg font-semibold text-slate-800">{T.partes[parte]}</p>
            <p className="mt-1 text-sm text-slate-600">{T.explicacion[parte]}</p>
          </div>
          <ol className="flex flex-wrap gap-2 text-xs">
            {(faseParte(parte) === 1 ? PARTES_FASE1 : PARTES_FASE2).map((p) => (
              <li key={p} className={`rounded-full px-2.5 py-1 ${hechas.includes(p) ? 'bg-emerald-50 text-emerald-700' : p === parte ? 'bg-indigo-50 font-semibold text-indigo-700' : 'bg-slate-50 text-slate-400'}`}>
                {hechas.includes(p) ? '✓ ' : ''}
                {T.partes[p]}
              </li>
            ))}
          </ol>
          {faseParte(parte) === 1 && <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-3">
              <p className="text-sm font-semibold text-slate-700">{T.pregunta.titulo}</p>
              <p className="mt-1 text-sm text-slate-600">{T.pregunta.texto}</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3">
              <p className="text-sm font-semibold text-slate-700">{T.ayudanteRol.titulo}</p>
              <p className="mt-1 text-sm text-slate-600">{T.ayudanteRol.texto}</p>
            </div>
          </div>}
          <p className="text-xs text-slate-500">{faseParte(parte) === 1 ? T.ayudasExplicacion : T.ayudasFase2}</p>
          {usaPersonas && sinComprobar.length > 0 ? (
            <div className="space-y-1.5">
              <p className="text-sm text-slate-600">{T.comprobarAntes(sinComprobar.map((p) => p.nombre))}</p>
              <Button onClick={empezarComprobacion} disabled={pendiente}>{T.comprobar}</Button>
            </div>
          ) : (
            <Button onClick={empezar} disabled={pendiente}>
              {T.empezar}
            </Button>
          )}
          {bloqueSondas}
        </Panel>
      )}
    </div>
  )
}
