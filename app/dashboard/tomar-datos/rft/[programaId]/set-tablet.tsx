'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../../ui'
import { useToast } from '../../../../providers/toast-provider'
import ContenidoEstimulo from '../../../contenido-estimulo'
import { parsearEstimuloPantalla } from '../../../estimulo-pantalla'
import { tipoConsigna } from '../../../naming-programas'
import { FASES_SET, OPCIONES_MIN, PASOS_SET, VERSION_PRUEBA, VERSIONES_ENSENAR, type FaseSet, type Forma } from '../../../naming-sets'
import type { ItemSet } from '../../../naming-sets-servidor'
import { sonarAcierto, type PreferenciasRefuerzo } from '../../../refuerzo-tablet'
import { useTextos } from '../../../textos/cliente'
import type { Json } from '@/database.types'
import type { ImagenesBanco } from './pantalla-tablet'
import { guardarBloqueRft } from './actions'
import { cambiarOpcionesSet } from '../../../programas-rft/[id]/sets-actions'

// Un set de Naming en la tableta (naming-sets.ts): hace la fase en curso del set.
//   Receptivo: cada ítem se presenta («Mira, esto es…») antes de pedirlo por primera vez en el
//     bloque; después, «Toca el…» entre tres fotos, una vez con cada versión de enseñar (1–3).
//     Un error: se vuelve a pedir con solo la correcta (no cuenta).
//   Expresivo: «¿Qué es?» con cada versión de enseñar; el terapeuta marca.
//   Generalización: sin refuerzo, con la versión 4: «¿Qué es?» de cada ítem y después «Toca el…».

type Evento =
  | { t: 'presentar'; o: number }
  | { t: 'pedir'; o: number; version: number; opciones: { o: number; version: number }[] }
  | { t: 'preguntar'; o: number; version: number }

type Registro = { forma: Forma; claseId: string; origen: string; destino: string; correcto: boolean; ayuda: string; latenciaMs: number; respuesta: string; generado: Json }

function barajar<T>(lista: T[]): T[] {
  const c = [...lista]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}
const indices = (m: number) => Array.from({ length: m }, (_, k) => k)
const ahora = () => Date.now()

// Una ronda por versión, cada una barajada y sin repetir seguido el mismo ítem
function rondas(m: number, versiones: number[]): { o: number; version: number }[] {
  const lista: { o: number; version: number }[] = []
  for (const version of versiones) {
    let ronda = barajar(indices(m))
    if (lista.length && m > 1 && ronda[0] === lista.at(-1)!.o) ronda = [ronda[1], ronda[0], ...ronda.slice(2)]
    lista.push(...ronda.map((o) => ({ o, version })))
  }
  return lista
}

// Opciones: la correcta y otros ítems del set (n en total), cada uno con una versión al azar (en la prueba, la 4)
function opciones(o: number, m: number, version: number, prueba: boolean, n: number) {
  const otros = barajar(indices(m).filter((x) => x !== o)).slice(0, n - 1)
  const v = () => (prueba ? VERSION_PRUEBA : VERSIONES_ENSENAR[Math.floor(Math.random() * VERSIONES_ENSENAR.length)])
  return barajar([{ o, version }, ...otros.map((x) => ({ o: x, version: v() }))])
}

function secuencia(fase: FaseSet, m: number, n: number): Evento[] {
  if (fase === 'receptivo') {
    const presentados = new Set<number>()
    return rondas(m, VERSIONES_ENSENAR).flatMap(({ o, version }) => {
      const ev: Evento[] = []
      if (!presentados.has(o)) {
        presentados.add(o)
        ev.push({ t: 'presentar', o })
      }
      ev.push({ t: 'pedir', o, version, opciones: opciones(o, m, version, false, n) })
      return ev
    })
  }
  if (fase === 'expresivo') return rondas(m, VERSIONES_ENSENAR).map(({ o, version }) => ({ t: 'preguntar', o, version }))
  return [
    ...barajar(indices(m)).map((o): Evento => ({ t: 'preguntar', o, version: VERSION_PRUEBA })),
    ...barajar(indices(m)).map((o): Evento => ({ t: 'pedir', o, version: VERSION_PRUEBA, opciones: opciones(o, m, VERSION_PRUEBA, true, n) })),
  ]
}

function Imagen({ item, version, imagenes, lado }: { item: ItemSet; version: number; imagenes: ImagenesBanco; lado: string }) {
  const pantalla = parsearEstimuloPantalla(item.pantalla)
  const url = (c: string) => imagenes[c]?.[String(version)] ?? imagenes[c]?.['1'] ?? null
  if (pantalla) return <ContenidoEstimulo estimulo={pantalla} lado={lado} urlImagen={url} />
  const src = item.concepto_imagen ? url(item.concepto_imagen) : null
  // eslint-disable-next-line @next/next/no-img-element
  if (src) return <img src={src} alt="" className="h-full w-full object-contain" />
  return <span className="px-2 text-center text-lg font-semibold text-slate-600">{item.palabra}</span>
}

export default function SetTablet({
  programaAlumnoId,
  programaBaseId,
  alumnoId,
  pregunta,
  grupo,
  numero,
  fase,
  hechas,
  items,
  imagenes,
  refuerzo,
  avisoImitar,
  opciones: nOpciones,
}: {
  programaAlumnoId: string
  programaBaseId: string | null
  alumnoId: string
  // Pregunta propia de la categoría para el expresivo («¿Qué deporte es?»)
  pregunta: string | null
  grupo: string
  numero: number
  fase: FaseSet | null
  hechas: FaseSet[]
  items: ItemSet[]
  imagenes: ImagenesBanco
  refuerzo: PreferenciasRefuerzo
  avisoImitar: boolean
  // Fotos en pantalla en «Toca…»
  opciones: number
}) {
  const t = useTextos()
  const T = t.setsNaming
  const N = t.naming
  const router = useRouter()
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [eventos, setEventos] = useState<Evento[] | null>(null)
  const [i, setI] = useState(0)
  const [marcada, setMarcada] = useState<{ k: number; bien: boolean } | null>(null)
  const [correccion, setCorreccion] = useState(false)
  const [registros, setRegistros] = useState<Registro[]>([])
  const [estrellas, setEstrellas] = useState(0)
  const [resultado, setResultado] = useState<{ aciertos: number; total: number; mensaje: string; bien: boolean } | null>(null)
  const [salir, setSalir] = useState(false)
  const inicioEnsayo = useRef(0)
  const inicioBloque = useRef(0)
  const ev = eventos?.[i]
  const prueba = fase === 'generalizacion'

  useEffect(() => {
    inicioEnsayo.current = ahora()
  }, [i, eventos])

  const validos = useMemo(() => items.filter((x) => x.idA && x.idB), [items])

  // Consignas del tipo de programa (acciones, colores…) o de objetos; la pregunta de la categoría
  const tipo = N.consignas[tipoConsigna(programaBaseId)] ?? N
  const C = pregunta && tipo === N ? { ...tipo, preguntar: N.preguntarCon(pregunta) } : tipo

  const volver = (
    <Link href={`/dashboard/programas-rft/${programaAlumnoId}`} className="text-sm font-semibold text-indigo-700 hover:underline">
      {T.volverSets}
    </Link>
  )

  if (!fase)
    return (
      <Panel className="space-y-3 p-5">
        <p className="text-lg font-semibold text-emerald-800">{T.aprendido}</p>
        {volver}
      </Panel>
    )

  const empezar = () => {
    inicioBloque.current = ahora()
    setRegistros([])
    setEstrellas(0)
    setResultado(null)
    setI(0)
    setEventos(secuencia(fase, validos.length, nOpciones))
  }

  // Un bloque por función (la generalización guarda dos: expresivo y receptivo)
  const terminar = (lista: Registro[]) => {
    startTransition(async () => {
      let todas = true
      for (const paso of PASOS_SET[fase]) {
        const deForma = lista.filter((r) => r.forma === paso.forma)
        if (!deForma.length) continue
        const res = await guardarBloqueRft(
          programaAlumnoId,
          alumnoId,
          grupo,
          paso.fase,
          paso.origen,
          paso.destino,
          paso.forma === 'oyente' ? nOpciones : 0,
          deForma.map((r) => ({ claseId: r.claseId, estimuloOrigenId: r.origen, estimuloDestinoId: r.destino, correcto: r.correcto, ayuda: r.ayuda, latenciaMs: r.latenciaMs, respuesta: r.respuesta, generado: r.generado })),
          undefined,
          Math.round((ahora() - inicioBloque.current) / 1000),
          [],
          'tableta',
          null,
          [],
          false,
          paso.forma,
          false,
          // Identifica el bloque (reintentos): uno distinto por función
          inicioBloque.current + (paso.forma === 'hablante' ? 1 : 0),
          null
        )
        if (res.error) {
          toast(res.error, 'error')
          return
        }
        todas = todas && !!res.dominadoAhora
      }
      const aciertos = lista.filter((r) => r.correcto && r.ayuda === 'independiente').length
      const siguiente = FASES_SET[FASES_SET.indexOf(fase) + 1]
      const mensaje = prueba ? (todas ? T.aprendido : T.noGeneraliza) : todas ? T.pasaA(T.fases[siguiente] ?? '') : T.sigueFase
      setResultado({ aciertos, total: lista.length, mensaje, bien: todas })
      setEventos(null)
    })
  }

  const avanzar = (nuevo?: Registro) => {
    const lista = nuevo ? [...registros, nuevo] : registros
    if (nuevo) setRegistros(lista)
    setMarcada(null)
    setCorreccion(false)
    if (eventos && i + 1 < eventos.length) setI(i + 1)
    else terminar(lista)
  }

  const item = ev ? validos[ev.o] : null
  const registro = (forma: Forma, correcto: boolean, ayuda: string, respuesta: string, extra: Record<string, unknown>): Registro => {
    const paso = PASOS_SET[fase].find((p) => p.forma === forma) ?? PASOS_SET[fase][0]
    return {
      forma,
      claseId: item!.claseId,
      origen: paso.origen === 'A' ? item!.idA : item!.idB,
      destino: paso.destino === 'A' ? item!.idA : item!.idB,
      correcto,
      ayuda,
      latenciaMs: ahora() - inicioEnsayo.current,
      respuesta,
      generado: { set: grupo, fase, version: ev && ev.t !== 'presentar' ? ev.version : null, ...extra } as Json,
    }
  }

  const premiar = () => {
    if (prueba) return
    if (refuerzo.fichas) setEstrellas((e) => e + 1)
    if (refuerzo.sonido) sonarAcierto()
  }

  const elegir = (k: number) => {
    if (!ev || ev.t !== 'pedir' || !item || marcada) return
    const op = ev.opciones[k]
    if (correccion) {
      setMarcada({ k, bien: true })
      setTimeout(() => avanzar(), 700)
      return
    }
    const bien = op.o === ev.o
    const r = registro('oyente', bien, 'independiente', validos[op.o].palabra, { opciones: ev.opciones.map((x) => `${validos[x.o].palabra}#${x.version}`) })
    if (prueba) {
      setMarcada({ k, bien: true })
      setTimeout(() => avanzar(r), 450)
      return
    }
    setMarcada({ k, bien })
    if (bien) {
      premiar()
      setTimeout(() => avanzar(r), 900)
    } else {
      // Sin «No»: se vuelve a pedir con solo la correcta
      setRegistros((l) => [...l, r])
      setTimeout(() => {
        setMarcada(null)
        setCorreccion(true)
      }, 900)
    }
  }

  const marcar = (resp: 'si' | 'ayuda' | 'no') => {
    if (!ev || ev.t !== 'preguntar' || !item) return
    const r = registro('hablante', resp === 'si', resp === 'ayuda' ? 'verbal' : 'independiente', resp === 'si' ? item.palabra : resp === 'ayuda' ? `${item.palabra} (con ayuda)` : '', {})
    if (resp === 'si') premiar()
    avanzar(r)
  }

  // ----- Pantalla de la tableta -----
  if (eventos && ev && item) {
    const peticiones = eventos.filter((x) => x.t !== 'presentar').length
    const hechasN = eventos.slice(0, i).filter((x) => x.t !== 'presentar').length + (ev.t === 'presentar' ? 0 : 1)
    const ops = ev.t === 'pedir' ? (correccion ? ev.opciones.filter((x) => x.o === ev.o) : ev.opciones) : []
    // Con más fotos, más pequeñas
    const tam = ops.length <= 3 ? { caja: 'h-48 w-48', lado: '10rem' } : ops.length <= 5 ? { caja: 'h-40 w-40', lado: '8.5rem' } : { caja: 'h-32 w-32', lado: '6.5rem' }
    let barra: React.ReactNode
    if (ev.t === 'presentar') barra = <>{C.presentar} <b className="text-indigo-700">{item.palabra}</b></>
    else if (ev.t === 'pedir')
      barra = correccion ? <>{C.correccion} <b className="text-indigo-700">{item.palabra}</b></> : <>{C.pedir} <b className="text-indigo-700">{item.palabra}</b>. {prueba ? t.tomaDatos.sinRefuerzo : t.tomaDatos.refuerce}</>
    else barra = <>{C.preguntar} <b className="text-indigo-700">{item.palabra}</b>. {prueba ? t.tomaDatos.sinRefuerzo : `${N.ayudaEcoica} ${t.tomaDatos.refuerce}`}</>

    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        <div className="flex items-start gap-3 border-b border-slate-200 px-4 py-2 text-sm text-slate-700">
          <span className="whitespace-nowrap pt-0.5 text-xs text-slate-400">
            {T.set(numero)} · {T.fases[fase]} · {Math.max(hechasN, 1)}/{peticiones}
          </span>
          <span className="min-w-0 flex-1">{barra}</span>
          {salir ? (
            <span className="flex items-center gap-2 text-xs">
              {N.salirAviso}
              <button className="rounded-lg bg-rose-600 px-2 py-1 font-semibold text-white" onClick={() => { setEventos(null); setSalir(false) }}>
                {N.salir}
              </button>
              <button className="rounded-lg border px-2 py-1" onClick={() => setSalir(false)}>✕</button>
            </span>
          ) : (
            <button className="rounded-lg border border-slate-200 px-3 py-1 text-xs text-slate-500" onClick={() => setSalir(true)}>
              {N.salir}
            </button>
          )}
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-6 p-4">
          {ev.t === 'presentar' && (
            <>
              <div className="flex h-60 w-60 items-center justify-center rounded-3xl border-2 border-slate-200 bg-white p-3">
                <Imagen item={item} version={VERSIONES_ENSENAR[0]} imagenes={imagenes} lado="13rem" />
              </div>
              <Button onClick={() => avanzar()}>{N.siguientePaso}</Button>
            </>
          )}

          {ev.t === 'pedir' && (
            <div className="flex flex-wrap items-center justify-center gap-5">
              {ops.map((op) => {
                const k = ev.opciones.indexOf(op)
                return (
                  <button
                    key={`${op.o}-${op.version}-${k}`}
                    aria-label={validos[op.o].palabra}
                    onClick={() => elegir(k)}
                    className={`flex ${tam.caja} items-center justify-center rounded-3xl border-2 bg-white p-3 transition ${
                      marcada?.k === k ? (marcada.bien ? 'border-emerald-500 ring-4 ring-emerald-200' : 'border-rose-500 ring-4 ring-rose-200') : 'border-slate-200'
                    }`}
                  >
                    <Imagen item={validos[op.o]} version={op.version} imagenes={imagenes} lado={tam.lado} />
                  </button>
                )
              })}
            </div>
          )}

          {ev.t === 'preguntar' && (
            <>
              <div className="flex h-56 w-56 items-center justify-center rounded-3xl border-2 border-slate-200 bg-white p-3">
                <Imagen item={item} version={ev.version} imagenes={imagenes} lado="12rem" />
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <button className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white" onClick={() => marcar('si')}>{N.loDice}</button>
                {!prueba && <button className="rounded-xl bg-indigo-50 px-5 py-3 font-semibold text-indigo-700" onClick={() => marcar('ayuda')}>{N.conAyuda}</button>}
                <button className="rounded-xl bg-rose-600 px-5 py-3 font-semibold text-white" onClick={() => marcar('no')}>{N.noLoDice}</button>
              </div>
            </>
          )}
        </div>

        <div className="flex justify-center gap-1 pb-4 text-xl">
          {!prueba && refuerzo.fichas
            ? Array.from({ length: Math.max(10, peticiones) }, (_, k) => (
                <span key={k} className={k < estrellas ? 'text-amber-400' : 'text-slate-200'}>★</span>
              ))
            : prueba && <span className="text-xs text-slate-400">{t.refuerzo.tests}</span>}
        </div>
        {pendiente && <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/70 text-sm text-slate-600">{N.guardandoBloque}</div>}
      </div>
    )
  }

  // ----- Antes de empezar y resultado -----
  return (
    <div className="space-y-4">
      {resultado ? (
        <Panel className="space-y-3 p-5">
          <p className={`text-lg font-semibold ${resultado.bien ? 'text-emerald-800' : prueba ? 'text-amber-800' : 'text-slate-800'}`}>{resultado.mensaje}</p>
          <p className="text-sm text-slate-600">{N.aciertos(resultado.aciertos, resultado.total)}</p>
          {!prueba && refuerzo.fichas && estrellas > 0 && <p className="text-sm text-slate-600">{t.tomaDatos.canjear}</p>}
          <div className="flex flex-wrap items-center gap-4">
            <Button onClick={() => { setResultado(null); router.refresh() }}>{T.otroBloque}</Button>
            {volver}
          </div>
        </Panel>
      ) : (
        <Panel className="space-y-4 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{T.set(numero)}</p>
            <ol className="mt-1 flex flex-wrap gap-1.5 text-xs font-semibold">
              {FASES_SET.map((f, k) => (
                <li key={f} className={`rounded-lg px-2.5 py-1 ${hechas.includes(f) ? 'bg-emerald-50 text-emerald-700' : f === fase ? 'bg-indigo-50 text-indigo-800' : 'bg-slate-50 text-slate-500'}`}>
                  {hechas.includes(f) ? '✓ ' : ''}
                  {k + 1} · {T.fases[f]}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-lg font-semibold text-slate-800">{T.fases[fase]}</p>
            <p className="text-sm text-slate-600">{T.faseAyuda[fase]}</p>
          </div>
          {fase !== 'expresivo' && validos.length > OPCIONES_MIN && (
            <div>
              <p className="text-sm font-medium text-slate-700">{T.fotosPantalla}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {Array.from({ length: validos.length - OPCIONES_MIN + 1 }, (_, k) => k + OPCIONES_MIN).map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={n === nOpciones}
                    disabled={pendiente || n === nOpciones}
                    className={`h-9 w-9 rounded-full border text-sm ${n === nOpciones ? 'border-indigo-500 bg-indigo-50 font-semibold text-indigo-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    onClick={() =>
                      startTransition(async () => {
                        const r = await cambiarOpcionesSet(programaAlumnoId, grupo, n)
                        if (r.error) toast(r.error, 'error')
                        router.refresh()
                      })
                    }
                  >
                    {n}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-xs text-slate-500">{T.fotosAyuda}</p>
            </div>
          )}
          {fase !== 'receptivo' && avisoImitar && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{N.avisoImitar}</p>}
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {validos.map((x) => (
              <li key={x.claseId} className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 p-2 text-center">
                <span className="flex h-16 w-16 items-center justify-center">
                  <Imagen item={x} version={1} imagenes={imagenes} lado="3.8rem" />
                </span>
                <span className="text-xs font-medium text-slate-700">{x.palabra}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-4">
            <Button onClick={empezar} disabled={pendiente || validos.length < 3}>
              {N.empezar}
            </Button>
            {volver}
          </div>
        </Panel>
      )}
    </div>
  )
}
