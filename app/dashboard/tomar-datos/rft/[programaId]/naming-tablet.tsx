'use client'

import { useEffect, useMemo, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../../ui'
import { useToast } from '../../../../providers/toast-provider'
import ContenidoEstimulo from '../../../contenido-estimulo'
import { parsearEstimuloPantalla } from '../../../estimulo-pantalla'
import { urlImagen, type ImagenesBanco } from './pantalla-tablet'
import { cambiarObjetoNaming, guardarBloqueRft } from './actions'
import { esPrueba, pasoRol, type RolNaming } from '../../../naming-generado'
import { sonarAcierto, type PreferenciasRefuerzo } from '../../../refuerzo-tablet'
import { t } from '../../../textos'
import type { Json } from '@/database.types'

// Naming en la tableta (Feder, Luciano y Ruiz, 2015): el terapeuta presenta cada objeto
// («Mira, esto es…»), la imagen entra en la caja y se pide más tarde (la misma caja se abre
// con tres imágenes dentro). Hablante: «¿Qué es esto?» y el terapeuta marca.

const T = t.naming

export type ObjetoTablet = {
  // Clase del set (null en los objetos de relleno que aún no han salido)
  claseId: string | null
  palabra: string
  idA: string | null
  idB: string | null
  concepto_imagen: string | null
  pantalla: Json | null
}

type Evento =
  | { t: 'presentar'; o: number }
  | { t: 'pedir'; o: number; demora: boolean; opciones: ObjetoTablet[] }
  | { t: 'preguntar'; o: number; demora: boolean }

type Registro = { claseId: string; origen: string; destino: string; correcto: boolean; ayuda: string; latenciaMs: number; respuesta: string; generado: Json }

const ahora = () => Date.now()

function barajar<T>(lista: T[]): T[] {
  const c = [...lista]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}

// Secuencia del bloque. P = presentar, I = pedir enseguida, D = pedir más tarde (con
// otros ensayos en medio), Q = «¿Qué es esto?»
function secuencia(rol: RolNaming, objetos: ObjetoTablet[], relleno: ObjetoTablet[]): Evento[] {
  const [a, b, c] = barajar([0, 1, 2])
  const presentados = new Set<number>()
  // En la caja: la correcta, una ya presentada (o de relleno) y una que aún no ha salido
  const opciones = (o: number): ObjetoTablet[] => {
    const yaVista = [...presentados].filter((x) => x !== o)
    const sinSalir = [0, 1, 2].filter((x) => x !== o && !presentados.has(x))
    const r = barajar(relleno)
    const d1 = yaVista.length ? objetos[yaVista[Math.floor(Math.random() * yaVista.length)]] : r[0]
    const d2 = sinSalir.length ? objetos[sinSalir[Math.floor(Math.random() * sinSalir.length)]] : r.find((x) => x !== d1) ?? r[1]
    return barajar([objetos[o], d1, d2].filter(Boolean) as ObjetoTablet[])
  }
  const P = (o: number): Evento => (presentados.add(o), { t: 'presentar', o })
  const R = (o: number, demora: boolean): Evento => ({ t: 'pedir', o, demora, opciones: opciones(o) })
  const Q = (o: number, demora: boolean): Evento => ({ t: 'preguntar', o, demora })
  const ev: Evento[] = []
  const push = (...xs: (() => Evento)[]) => xs.forEach((f) => ev.push(f()))
  if (rol === 'probar oyente') push(() => P(a), () => P(b), () => R(a, true), () => P(c), () => R(b, true), () => R(c, true), () => R(a, true), () => R(b, true), () => R(c, true))
  else if (rol === 'enseñar oyente')
    push(() => P(a), () => R(a, false), () => P(b), () => R(b, false), () => R(a, true), () => P(c), () => R(c, false), () => R(b, true), () => R(c, true), () => R(a, true), () => R(b, true), () => R(c, true))
  else if (rol === 'probar naming') push(() => P(a), () => P(b), () => Q(a, true), () => P(c), () => Q(b, true), () => Q(c, true), () => Q(a, true), () => Q(b, true), () => Q(c, true))
  else {
    // Hablante: cada objeto tres veces, sin repetir seguido
    let orden: number[] = []
    for (let k = 0; k < 3; k++) {
      let ronda = barajar([0, 1, 2])
      if (orden.length && ronda[0] === orden.at(-1)) ronda = [ronda[1], ronda[0], ronda[2]]
      orden = [...orden, ...ronda]
    }
    orden.forEach((o) => push(() => Q(o, false)))
  }
  return ev
}

function Imagen({ o, imagenes, lado }: { o: ObjetoTablet; imagenes: ImagenesBanco; lado: string }) {
  const pantalla = parsearEstimuloPantalla(o.pantalla)
  const url = (c: string) => urlImagen(imagenes, c, 'entrenamiento', 0)
  if (pantalla) return <ContenidoEstimulo estimulo={pantalla} lado={lado} urlImagen={url} />
  const src = o.concepto_imagen ? url(o.concepto_imagen) : null
  // eslint-disable-next-line @next/next/no-img-element
  if (src) return <img src={src} alt="" className="h-full w-full object-contain" />
  return <span className="px-2 text-center text-lg font-semibold text-slate-600">{o.palabra}</span>
}

export default function NamingTablet({
  programaAlumnoId,
  alumnoId,
  grupo,
  rol,
  titulo,
  objetos,
  relleno,
  imagenes,
  refuerzo,
  avisoImitar,
  terminado,
  sinObjetos = T.sinObjetos,
}: {
  // Mensaje si no hay set preparado (en Personas conocidas: faltan las personas)
  sinObjetos?: string
  programaAlumnoId: string
  alumnoId: string
  grupo: string | null
  rol: RolNaming | null
  titulo: string
  objetos: ObjetoTablet[]
  relleno: ObjetoTablet[]
  imagenes: ImagenesBanco
  refuerzo: PreferenciasRefuerzo
  avisoImitar: boolean
  terminado: boolean
}) {
  const router = useRouter()
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [eventos, setEventos] = useState<Evento[] | null>(null)
  const [i, setI] = useState(0)
  const [guardandoCaja, setGuardandoCaja] = useState(false)
  const [abierta, setAbierta] = useState(false)
  const [marcada, setMarcada] = useState<{ palabra: string; bien: boolean } | null>(null)
  const [correccion, setCorreccion] = useState(false)
  const [registros, setRegistros] = useState<Registro[]>([])
  const [estrellas, setEstrellas] = useState(0)
  const [resultado, setResultado] = useState<{ aciertos: number; total: number; superado: boolean | null } | null>(null)
  const [salir, setSalir] = useState(false)
  const inicioEnsayo = useRef(0)
  const inicioBloque = useRef(0)

  const prueba = rol ? esPrueba(rol) : false
  const conRefuerzo = !prueba
  const ev = eventos?.[i]

  // Al pedir: la tapa de la misma caja se retira (y empieza a contar la latencia)
  useEffect(() => {
    inicioEnsayo.current = ahora()
    if (ev?.t !== 'pedir') return
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setAbierta(true)))
    return () => cancelAnimationFrame(id)
  }, [i, eventos, ev?.t])

  const objetosValidos = useMemo(() => objetos.filter((o) => o.claseId && o.idA && o.idB), [objetos])

  if (terminado) return <Panel className="p-5 text-sm text-emerald-800">{T.terminado}</Panel>
  if (!grupo || !rol || objetosValidos.length < 3) return <Panel className="p-5 text-sm text-slate-600">{sinObjetos}</Panel>

  const empezar = () => {
    inicioBloque.current = ahora()
    setRegistros([])
    setEstrellas(0)
    setResultado(null)
    setI(0)
    setEventos(secuencia(rol, objetosValidos, relleno))
  }

  const terminar = (lista: Registro[]) => {
    const paso = pasoRol(rol)
    startTransition(async () => {
      const res = await guardarBloqueRft(
        programaAlumnoId,
        alumnoId,
        grupo,
        paso.fase,
        paso.origen,
        paso.destino,
        paso.forma === 'oyente' ? 3 : 0,
        lista.map((r) => ({
          claseId: r.claseId,
          estimuloOrigenId: r.origen,
          estimuloDestinoId: r.destino,
          correcto: r.correcto,
          ayuda: r.ayuda,
          latenciaMs: r.latenciaMs,
          respuesta: r.respuesta,
          generado: r.generado,
        })),
        undefined,
        Math.round((ahora() - inicioBloque.current) / 1000),
        [],
        'tableta',
        null,
        [],
        false,
        paso.forma,
        false,
        inicioBloque.current
      )
      if (res.error) {
        toast(res.error, 'error')
        return
      }
      const aciertos = lista.filter((r) => r.correcto && r.ayuda === 'independiente').length
      setResultado({ aciertos, total: lista.length, superado: prueba ? !!res.dominadoAhora : null })
      setEventos(null)
    })
  }

  const avanzar = (nuevo?: Registro) => {
    const lista = nuevo ? [...registros, nuevo] : registros
    if (nuevo) setRegistros(lista)
    setAbierta(false)
    setMarcada(null)
    setCorreccion(false)
    if (eventos && i + 1 < eventos.length) setI(i + 1)
    else terminar(lista)
  }

  const objeto = ev ? objetosValidos[ev.o] : null
  const registro = (correcto: boolean, ayuda: string, respuesta: string, extra: Record<string, unknown>): Registro => {
    const paso = pasoRol(rol)
    return {
      claseId: objeto!.claseId!,
      origen: paso.origen === 'A' ? objeto!.idA! : objeto!.idB!,
      destino: paso.destino === 'A' ? objeto!.idA! : objeto!.idB!,
      correcto,
      ayuda,
      latenciaMs: ahora() - inicioEnsayo.current,
      respuesta,
      generado: { naming: rol, demorada: ev && ev.t !== 'presentar' ? ev.demora : false, ...extra } as Json,
    }
  }

  const premiar = () => {
    if (!conRefuerzo) return
    if (refuerzo.fichas) setEstrellas((e) => e + 1)
    if (refuerzo.sonido) sonarAcierto()
  }

  const elegir = (o: ObjetoTablet) => {
    if (!ev || ev.t !== 'pedir' || !objeto || marcada) return
    if (correccion) {
      // Ensayo de corrección (sin error): no cuenta; se pasa al siguiente
      setMarcada({ palabra: o.palabra, bien: true })
      setTimeout(() => avanzar(), 700)
      return
    }
    const bien = o.palabra === objeto.palabra
    const r = registro(bien, 'independiente', o.palabra, { opciones: ev.opciones.map((x) => x.palabra) })
    if (prueba) {
      setMarcada({ palabra: o.palabra, bien: true })
      setTimeout(() => avanzar(r), 450)
      return
    }
    setMarcada({ palabra: o.palabra, bien })
    if (bien) {
      premiar()
      setTimeout(() => avanzar(r), 900)
    } else {
      // Sin «No»: la caja se queda solo con la correcta
      setRegistros((l) => [...l, r])
      setTimeout(() => {
        setMarcada(null)
        setCorreccion(true)
      }, 900)
    }
  }

  // Tras el fallo con corrección, el registro ya está guardado: avanzar sin añadir otro
  const marcar = (resp: 'si' | 'ayuda' | 'no') => {
    if (!ev || ev.t !== 'preguntar' || !objeto) return
    const r = registro(resp === 'si', resp === 'ayuda' ? 'verbal' : 'independiente', resp === 'si' ? objeto.palabra : resp === 'ayuda' ? `${objeto.palabra} (con ayuda)` : '', {})
    if (resp === 'si') premiar()
    avanzar(r)
  }

  // ----- Pantalla de la tableta -----
  if (eventos && ev && objeto) {
    const peticiones = eventos.filter((x) => x.t !== 'presentar').length
    const hechas = eventos.slice(0, i).filter((x) => x.t !== 'presentar').length + (ev.t === 'presentar' ? 0 : 1)
    const opciones = ev.t === 'pedir' ? (correccion ? [objeto] : ev.opciones) : []
    let barra: React.ReactNode
    if (ev.t === 'presentar') barra = guardandoCaja ? T.guardando : <>{T.presentar} <b className="text-indigo-700">{objeto.palabra}</b></>
    else if (ev.t === 'pedir')
      barra = correccion ? <>{T.correccion} <b className="text-indigo-700">{objeto.palabra}</b></> : <>{T.pedir} <b className="text-indigo-700">{objeto.palabra}</b>. {prueba ? t.tomaDatos.sinRefuerzo : t.tomaDatos.refuerce}</>
    else barra = <>{T.preguntar} <b className="text-indigo-700">{objeto.palabra}</b>. {prueba ? t.tomaDatos.sinRefuerzo : `${T.ayudaEcoica} ${t.tomaDatos.refuerce}`}</>

    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        <div className="flex items-start gap-3 border-b border-slate-200 px-4 py-2 text-sm text-slate-700">
          <span className="whitespace-nowrap pt-0.5 text-xs text-slate-400">
            {T.roles[rol]} · {Math.max(hechas, 1)}/{peticiones}
          </span>
          <span className="min-w-0 flex-1">{barra}</span>
          {salir ? (
            <span className="flex items-center gap-2 text-xs">
              {T.salirAviso}
              <button className="rounded-lg bg-rose-600 px-2 py-1 font-semibold text-white" onClick={() => { setEventos(null); setSalir(false) }}>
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

        <div className="flex flex-1 flex-col items-center justify-center gap-6 p-4">
          {ev.t === 'presentar' && (
            <>
              <div className={`flex h-48 w-48 items-center justify-center rounded-3xl border-2 border-slate-200 bg-white p-3 ${guardandoCaja ? 'naming-cae' : ''}`}>
                <Imagen o={objeto} imagenes={imagenes} lado="10rem" />
              </div>
              <div className="relative h-40 w-full max-w-md">
                <div className="absolute inset-0 rounded-2xl border-[10px] border-amber-800/70 bg-amber-600/60" />
                <div className="absolute -inset-1.5 z-10 flex items-center justify-center rounded-2xl bg-amber-800/90 text-sm font-semibold text-amber-950/80 shadow-lg">
                  {T.caja}
                </div>
              </div>
              {!guardandoCaja && (
                <Button
                  onClick={() => {
                    setGuardandoCaja(true)
                    setTimeout(() => {
                      setGuardandoCaja(false)
                      avanzar()
                    }, 1100)
                  }}
                >
                  {T.guardar}
                </Button>
              )}
            </>
          )}

          {ev.t === 'pedir' && (
            <div className="relative w-full max-w-2xl">
              <div className="flex min-h-[13rem] flex-wrap items-center justify-center gap-4 rounded-2xl border-[10px] border-amber-800/70 bg-amber-600/60 p-4 shadow-inner">
                {opciones.map((o, k) => (
                  <button
                    key={`${o.palabra}-${k}`}
                    aria-label={o.palabra}
                    onClick={() => elegir(o)}
                    className={`flex h-40 w-40 items-center justify-center rounded-2xl border-2 bg-white p-2 transition ${
                      marcada?.palabra === o.palabra ? (marcada.bien ? 'border-emerald-500 ring-4 ring-emerald-200' : 'border-rose-500 ring-4 ring-rose-200') : 'border-slate-200'
                    }`}
                  >
                    <Imagen o={o} imagenes={imagenes} lado="8.5rem" />
                  </button>
                ))}
              </div>
              <div
                className={`absolute -inset-1.5 z-10 flex items-center justify-center rounded-2xl bg-amber-800/95 text-sm font-semibold text-amber-950/80 shadow-lg transition-all duration-500 motion-reduce:transition-none ${
                  abierta ? 'pointer-events-none -translate-y-[120%] -rotate-6 opacity-0' : ''
                }`}
              >
                {T.caja}
              </div>
            </div>
          )}

          {ev.t === 'preguntar' && (
            <>
              <div className="flex h-56 w-56 items-center justify-center rounded-3xl border-2 border-slate-200 bg-white p-3">
                <Imagen o={objeto} imagenes={imagenes} lado="12rem" />
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <button className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white" onClick={() => marcar('si')}>{T.loDice}</button>
                {!prueba && <button className="rounded-xl bg-indigo-50 px-5 py-3 font-semibold text-indigo-700" onClick={() => marcar('ayuda')}>{T.conAyuda}</button>}
                <button className="rounded-xl bg-rose-600 px-5 py-3 font-semibold text-white" onClick={() => marcar('no')}>{T.noLoDice}</button>
              </div>
            </>
          )}
        </div>

        <div className="flex justify-center gap-1 pb-4 text-xl">
          {conRefuerzo && refuerzo.fichas
            ? Array.from({ length: Math.max(10, peticiones) }, (_, k) => (
                <span key={k} className={k < estrellas ? 'text-amber-400' : 'text-slate-200'}>★</span>
              ))
            : prueba && <span className="text-xs text-slate-400">{t.refuerzo.tests}</span>}
        </div>
        {pendiente && <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/70 text-sm text-slate-600">{T.guardandoBloque}</div>}
        <style>{`.naming-cae{animation:naming-cae 1.1s ease-in forwards}@keyframes naming-cae{0%{transform:none;opacity:1}80%{transform:translateY(11rem) scale(.6);opacity:1}100%{transform:translateY(12rem) scale(.5);opacity:0}}@media (prefers-reduced-motion:reduce){.naming-cae{animation:none;opacity:.3}}`}</style>
      </div>
    )
  }

  // ----- Antes de empezar y resultado -----
  return (
    <div className="space-y-4">
      {resultado && (
        <Panel className="space-y-2 p-5">
          <p className={`text-lg font-semibold ${resultado.superado === false ? 'text-amber-800' : 'text-emerald-800'}`}>
            {resultado.superado === null ? T.guardado : resultado.superado ? T.superado : T.noSuperado}
          </p>
          <p className="text-sm text-slate-600">{T.aciertos(resultado.aciertos, resultado.total)}</p>
          {resultado.superado !== null && <p className="text-sm text-slate-700">{T.tras[rol]?.[resultado.superado ? 0 : 1]}</p>}
          {conRefuerzo && refuerzo.fichas && estrellas > 0 && <p className="text-sm text-slate-600">{t.tomaDatos.canjear}</p>}
          <Button onClick={() => { setResultado(null); router.refresh() }}>{T.siguiente}</Button>
        </Panel>
      )}
      {!resultado && (
        <Panel className="space-y-4 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{titulo}</p>
            <p className="text-lg font-semibold text-slate-800">{T.roles[rol]}</p>
            <p className="mt-1 text-sm text-slate-600">{T.explicacion[rol]}</p>
          </div>
          {rol === 'hablante' && avisoImitar && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{T.avisoImitar}</p>}
          <div>
            <p className="text-sm font-medium text-slate-700">{T.objetos}</p>
            {prueba && <p className="text-xs text-slate-500">{T.revisar}</p>}
            <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {objetosValidos.map((o) => (
                <li key={o.claseId} className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 p-3 text-center">
                  <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-slate-50">
                    <Imagen o={o} imagenes={imagenes} lado="4.5rem" />
                  </span>
                  <span className="text-sm font-medium text-slate-700">{o.palabra}</span>
                  {prueba && (
                    <button
                      disabled={pendiente}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50"
                      onClick={() =>
                        startTransition(async () => {
                          const res = await cambiarObjetoNaming(programaAlumnoId, o.claseId!)
                          if (res.error) toast(res.error, 'error')
                          router.refresh()
                        })
                      }
                    >
                      {T.yaLoConoce}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <Button onClick={empezar} disabled={pendiente}>
            {T.empezar}
          </Button>
        </Panel>
      )}
    </div>
  )
}
