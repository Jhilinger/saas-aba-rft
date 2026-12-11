'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../../ui'
import { useToast } from '../../../../providers/toast-provider'
import ContenidoEstimulo from '../../../contenido-estimulo'
import type { EstimuloPantalla } from '../../../estimulo-pantalla'
import { urlImagen, type ImagenesBanco } from './pantalla-tablet'
import { cambiarConocidoDistincion, guardarBloqueRft } from './actions'
import { faseEtapaDistincion, pasoSetDistincion, type EtapaDistincion, type TipoSetDistincion } from '../../../distincion-generada'
import { ensayosDistincion, type EnsayoDist, type ParVinculo } from '../../../distincion-ensayos'
import { sonarAcierto, type PreferenciasRefuerzo } from '../../../refuerzo-tablet'
import { useTextos } from '../../../textos/cliente'
import type { Json } from '@/database.types'

// Toma de datos de «Derivar Relaciones de Distinción» (ver distincion-generada.ts). Si hay
// relación que decir, el terapeuta lee el trozo de arriba mientras la tableta ilumina lo que
// nombra y pulsa «Siguiente»; en la pregunta, el alumno toca una tarjeta o una respuesta.
// Las tarjetas boca abajo se dan la vuelta al responder, solo en la enseñanza.

type Registro = { correcto: boolean; forma: 'oyente' | 'hablante'; respuesta: string; consigna: string; latenciaMs: number; clave: string }

const ahora = () => Date.now()
const FUENTE_SIMBOLOS = '"Noto Sans Symbols", "Noto Sans Symbols 2", serif'

function Tarjeta({ pantalla, tapada, imagenes }: { pantalla: EstimuloPantalla; tapada: boolean; imagenes: ImagenesBanco }) {
  if (tapada)
    return (
      <span
        className="flex h-52 w-44 items-center justify-center rounded-2xl border-4 border-indigo-300 text-6xl text-indigo-300"
        style={{ backgroundImage: 'repeating-linear-gradient(45deg, #eef2ff 0 12px, #e0e7ff 12px 24px)' }}
      >
        ?
      </span>
    )
  if ('sim' in pantalla)
    return (
      <span className="flex h-52 w-44 items-center justify-center rounded-2xl border-2 border-slate-300 bg-slate-50 text-8xl text-slate-900" style={{ fontFamily: FUENTE_SIMBOLOS }}>
        {pantalla.sim}
      </span>
    )
  return (
    <span className="flex h-52 w-44 items-center justify-center">
      <ContenidoEstimulo estimulo={pantalla} lado="10rem" urlImagen={(c) => urlImagen(imagenes, c, 'entrenamiento', 0)} />
    </span>
  )
}

export default function DistincionTablet({
  programaAlumnoId,
  alumnoId,
  grupo,
  etapa,
  tipo,
  nombreSet,
  titulo,
  claseId,
  pares,
  sims,
  imagenes,
  refuerzo,
  terminado,
  comprobar = false,
}: {
  programaAlumnoId: string
  alumnoId: string
  grupo: string | null
  etapa: EtapaDistincion | null
  tipo: TipoSetDistincion | null
  nombreSet: string
  titulo: string
  claseId: string | null
  pares: ParVinculo[]
  sims: string[]
  imagenes: ImagenesBanco
  refuerzo: PreferenciasRefuerzo
  terminado: boolean
  // Set de vínculo sin datos: antes, comprobar que conoce los colores de los objetos
  comprobar?: boolean
}) {
  const t = useTextos()
  const T = t.distincion
  const C = t.comparacion
  const router = useRouter()
  const toast = useToast()
  const [ensayos, setEnsayos] = useState<EnsayoDist[] | null>(null)
  const [i, setI] = useState(0)
  const [trozo, setTrozo] = useState(0)
  const [registros, setRegistros] = useState<Registro[]>([])
  const [marcada, setMarcada] = useState<{ k: number; bien: boolean } | null>(null)
  const [correccion, setCorreccion] = useState(false)
  const [destapado, setDestapado] = useState(false)
  const [estrellas, setEstrellas] = useState(0)
  const [resultado, setResultado] = useState<{ aciertos: number; total: number; superado: boolean | null } | null>(null)
  const [salir, setSalir] = useState(false)
  // Comprobación de colores: índice del objeto que se pregunta y los que no sabe
  const [comprobando, setComprobando] = useState<number | null>(null)
  const [noSabe, setNoSabe] = useState<string[]>([])
  const [comprobado, setComprobado] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const [pendiente, startTransition] = useTransition()
  const inicioEnsayo = useRef(0)
  const inicioBloque = useRef(0)
  const paso = tipo ? pasoSetDistincion(tipo) : null
  const prueba = !!paso?.test
  const ev = ensayos?.[i]
  const enPregunta = !!ev && trozo >= ev.trozos.length

  useEffect(() => {
    if (enPregunta) inicioEnsayo.current = ahora()
  }, [enPregunta, i])

  if (terminado) return <Panel className="p-5 text-sm text-emerald-800">{T.terminado}</Panel>
  const fase = etapa ? faseEtapaDistincion(etapa) : null
  const faltanDatos = (fase === 'vinculo' && tipo !== 'puente' && pares.length === 0) || (fase === 'redes' && tipo !== 'puente' && sims.length < 3)
  if (!grupo || !etapa || !tipo || !paso || !claseId || faltanDatos) return <Panel className="p-5 text-sm text-slate-600">{C.sinGrupo}</Panel>

  const empezar = () => {
    setAviso(null)
    setRegistros([])
    setI(0)
    setTrozo(0)
    setDestapado(false)
    if (comprobar && !comprobado) {
      setNoSabe([])
      setComprobando(0)
      return
    }
    inicioBloque.current = ahora()
    setEstrellas(0)
    setResultado(null)
    setEnsayos(ensayosDistincion(etapa, tipo, { pares, sims }, T))
  }

  // Fin de la comprobación: cambiar los que no sabe (sin guardar bloque)
  const terminarComprobacion = (lista: string[]) => {
    setComprobando(null)
    if (!lista.length) {
      setComprobado(true)
      setAviso(T.comprobadoBien)
      return
    }
    startTransition(async () => {
      const avisos: string[] = []
      for (const concepto of lista) {
        const antes = pares.find((p) => p.conocido.concepto === concepto)?.conocido.nombre ?? ''
        const r = await cambiarConocidoDistincion(programaAlumnoId, claseId, concepto)
        if (r.error) {
          toast(r.error, 'error')
          setComprobado(true)
          return
        }
        avisos.push(T.cambiado(antes, r.nuevo ?? ''))
      }
      setAviso(avisos.join(' '))
      router.refresh()
    })
  }

  const terminar = (lista: Registro[]) => {
    startTransition(async () => {
      const res = await guardarBloqueRft(
        programaAlumnoId,
        alumnoId,
        grupo,
        paso.fase,
        paso.origen,
        paso.destino,
        ev?.items.length ?? 2,
        lista.map((r) => ({
          claseId,
          estimuloOrigenId: null,
          estimuloDestinoId: null,
          correcto: r.correcto,
          ayuda: 'independiente',
          latenciaMs: r.latenciaMs,
          respuesta: r.respuesta,
          pregunta: r.consigna,
          forma: r.forma,
          generado: { distincion: `${etapa} ${tipo}`, clave: r.clave } as Json,
        })),
        undefined,
        Math.round((ahora() - inicioBloque.current) / 1000),
        [],
        'tableta',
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
      setResultado({ aciertos: lista.filter((r) => r.correcto).length, total: lista.length, superado: paso.test ? !!res.dominadoAhora : null })
      setEnsayos(null)
    })
  }

  const avanzar = (nuevo?: Registro) => {
    const lista = nuevo ? [...registros, nuevo] : registros
    if (nuevo) setRegistros(lista)
    setMarcada(null)
    setCorreccion(false)
    setDestapado(false)
    setTrozo(0)
    if (ensayos && i + 1 < ensayos.length) setI(i + 1)
    else terminar(lista)
  }

  const premiar = () => {
    if (prueba) return
    if (refuerzo.fichas) setEstrellas((e) => e + 1)
    if (refuerzo.sonido) sonarAcierto()
  }

  const registro = (correcto: boolean, respuesta: string): Registro => ({
    correcto,
    forma: ev!.forma,
    respuesta,
    consigna: [...ev!.trozos.map((x) => x.texto), ev!.pregunta].filter(Boolean).join(' '),
    latenciaMs: ahora() - inicioEnsayo.current,
    clave: ev!.clave,
  })

  // En la enseñanza, al acertar (o tras la corrección) se dan la vuelta las tarjetas
  const espera = () => (ev?.revelar && !prueba ? 1800 : 900)

  // k: índice de la opción (botón) o de la tarjeta tocada
  const responder = (k: number, texto: string) => {
    if (!ev || !enPregunta || marcada) return
    if (correccion) {
      if (k !== ev.correcta) return
      setMarcada({ k, bien: true })
      if (ev.revelar) setDestapado(true)
      setTimeout(() => avanzar(), espera())
      return
    }
    const bien = k === ev.correcta
    const r = registro(bien, texto)
    if (prueba) {
      setMarcada({ k, bien: true })
      setTimeout(() => avanzar(r), 450)
      return
    }
    setMarcada({ k, bien })
    if (bien) {
      premiar()
      if (ev.revelar) setDestapado(true)
      setTimeout(() => avanzar(r), espera())
    } else {
      setRegistros((l) => [...l, r])
      setTimeout(() => {
        setMarcada(null)
        setCorreccion(true)
      }, 900)
    }
  }

  const marcar = (bien: boolean) => {
    if (!ev) return
    if (bien) premiar()
    avanzar(registro(bien, bien ? ev.esperada ?? '' : ''))
  }

  const cabecera = (izquierda: React.ReactNode, barra: React.ReactNode, siguiente: boolean) => (
    <div className="flex items-start gap-3 border-b border-slate-200 px-4 py-2 text-sm text-slate-700">
      <span className="whitespace-nowrap pt-0.5 text-xs text-slate-400">{izquierda}</span>
      <span className="min-w-0 flex-1">{barra}</span>
      {siguiente && (
        <button className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white" onClick={() => setTrozo((x) => x + 1)}>
          {C.siguiente}
        </button>
      )}
      {salir ? (
        <span className="flex items-center gap-2 text-xs">
          {C.salirAviso}
          <button className="rounded-lg bg-rose-600 px-2 py-1 font-semibold text-white" onClick={() => { setEnsayos(null); setComprobando(null); setSalir(false) }}>
            {C.salir}
          </button>
          <button className="rounded-lg border px-2 py-1" onClick={() => setSalir(false)}>✕</button>
        </span>
      ) : (
        <button className="rounded-lg border border-slate-200 px-3 py-1 text-xs text-slate-500" onClick={() => setSalir(true)}>
          {C.salir}
        </button>
      )}
    </div>
  )

  // ----- Comprobación de colores -----
  if (comprobando !== null && pares[comprobando]) {
    const p = pares[comprobando]
    const siguiente = (sabe: boolean) => {
      const lista = sabe ? noSabe : [...noSabe, p.conocido.concepto]
      setNoSabe(lista)
      if (comprobando + 1 < pares.length) setComprobando(comprobando + 1)
      else terminarComprobacion(lista)
    }
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        {cabecera(<>{C.comprobando} · {comprobando + 1}/{pares.length}</>, <>{C.lea} <b className="text-indigo-700">«{T.comprobarPregunta(p.conocido.nombre)}»</b>. {t.tomaDatos.sinRefuerzo}</>, false)}
        <div className="flex flex-1 flex-col items-center justify-center gap-8 p-4">
          <Tarjeta pantalla={{ img: p.conocido.concepto }} tapada={false} imagenes={imagenes} />
          <div className="flex flex-wrap justify-center gap-3">
            <button className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white" data-ok={process.env.NODE_ENV === 'development' ? '' : undefined} onClick={() => siguiente(true)}>{T.loSabe}</button>
            <button className="rounded-xl bg-rose-600 px-5 py-3 font-semibold text-white" onClick={() => siguiente(false)}>{T.noLoSabe}</button>
          </div>
        </div>
      </div>
    )
  }

  // ----- Pantalla de la tableta -----
  if (ensayos && ev) {
    const actual = ev.trozos[trozo]
    const luz = !enPregunta && actual ? actual.luz : enPregunta ? ev.luzPregunta : []
    let barra: React.ReactNode
    if (!enPregunta) barra = <>{C.lea} <b className="text-indigo-700">«{actual.texto}»</b></>
    else if (ev.forma === 'hablante') barra = <>{C.lea} <b className="text-indigo-700">«{ev.pregunta}»</b>. {C.respuestaEsperada(ev.esperada ?? '')}. {t.tomaDatos.sinRefuerzo}</>
    else barra = <>{correccion ? C.correccion : C.lea} <b className="text-indigo-700">«{ev.pregunta}»</b>{!correccion && <>. {prueba ? t.tomaDatos.sinRefuerzo : t.tomaDatos.refuerce}</>}</>
    const tocaTarjeta = enPregunta && ev.forma === 'oyente' && ev.tocables.length > 0

    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        {cabecera(<>{T.etapas[etapa]} · {i + 1}/{ensayos.length}</>, barra, !enPregunta)}

        <div className="flex flex-1 flex-col items-center justify-center gap-8 p-4">
          <div className="flex flex-wrap items-end justify-center gap-6">
            {ev.items.map((it, k) => {
              const tocable = tocaTarjeta && (correccion ? k === ev.correcta : ev.tocables.includes(k))
              const borde =
                tocaTarjeta && marcada?.k === k
                  ? marcada.bien ? 'border-emerald-500 ring-4 ring-emerald-200' : 'border-rose-500 ring-4 ring-rose-200'
                  : luz.includes(k) ? 'border-indigo-400 ring-8 ring-indigo-200' : 'border-transparent'
              return (
                <button
                  key={k}
                  aria-label={`${k + 1}`}
                  data-ok={process.env.NODE_ENV === 'development' && tocaTarjeta && k === ev.correcta ? '' : undefined}
                  disabled={!tocable}
                  onClick={() => responder(k, String(k + 1))}
                  className={`rounded-3xl border-4 p-2 transition ${borde} ${tocaTarjeta && ev.tocables.includes(k) && !tocable ? 'opacity-40' : ''}`}
                >
                  <Tarjeta pantalla={it.pantalla} tapada={!!it.tapada && !destapado} imagenes={imagenes} />
                </button>
              )
            })}
          </div>

          {enPregunta && ev.forma === 'oyente' && ev.opciones.length > 0 && (
            <div className="flex flex-wrap justify-center gap-3">
              {ev.opciones.map((o, k) => {
                const visible = !correccion || k === ev.correcta
                return (
                  <button
                    key={o}
                    data-ok={process.env.NODE_ENV === 'development' && k === ev.correcta ? '' : undefined}
                    disabled={!visible}
                    onClick={() => responder(k, o)}
                    className={`min-w-36 rounded-2xl border-2 px-6 py-4 text-xl font-semibold transition ${
                      marcada?.k === k ? (marcada.bien ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-rose-500 bg-rose-50 text-rose-800') : 'border-slate-300 bg-white text-slate-800'
                    } ${visible ? '' : 'opacity-20'}`}
                  >
                    {o}
                  </button>
                )
              })}
            </div>
          )}

          {enPregunta && ev.forma === 'hablante' && (
            <div className="flex flex-wrap justify-center gap-3">
              <button className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white" data-ok={process.env.NODE_ENV === 'development' ? '' : undefined} onClick={() => marcar(true)}>{C.loDice}</button>
              <button className="rounded-xl bg-rose-600 px-5 py-3 font-semibold text-white" onClick={() => marcar(false)}>{C.noLoDice}</button>
            </div>
          )}
        </div>

        <div className="flex justify-center gap-1 pb-4 text-xl">
          {!prueba && refuerzo.fichas
            ? Array.from({ length: Math.max(10, ensayos.length) }, (_, k) => (
                <span key={k} className={k < estrellas ? 'text-amber-400' : 'text-slate-200'}>★</span>
              ))
            : prueba && <span className="text-xs text-slate-400">{t.refuerzo.tests}</span>}
        </div>
        {pendiente && <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/70 text-sm text-slate-600">{C.guardando}</div>}
      </div>
    )
  }

  // ----- Antes de empezar y resultado -----
  const explicacion = T.explicacion[tipo === 'puente' ? 'puente' : fase ?? 'clave']
  return (
    <div className="space-y-4">
      {resultado ? (
        <Panel className="space-y-2 p-5">
          <p className={`text-lg font-semibold ${resultado.superado === false ? 'text-amber-800' : 'text-emerald-800'}`}>
            {resultado.superado === null ? C.guardado : resultado.superado ? C.superado : C.noSuperado}
          </p>
          <p className="text-sm text-slate-600">{C.aciertos(resultado.aciertos, resultado.total)}</p>
          {!prueba && refuerzo.fichas && estrellas > 0 && <p className="text-sm text-slate-600">{t.tomaDatos.canjear}</p>}
          <Button onClick={() => { setResultado(null); router.refresh() }}>{C.siguienteBloque}</Button>
        </Panel>
      ) : (
        <Panel className="space-y-4 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{titulo}</p>
            <p className="text-lg font-semibold text-slate-800">{nombreSet}</p>
            <p className="mt-1 text-sm text-slate-600">{explicacion}</p>
          </div>
          {fase === 'vinculo' && tipo !== 'puente' && (
            <div className="flex flex-wrap gap-4">
              {pares.map((p) => (
                <span key={p.conocido.concepto} className="flex items-center gap-2 rounded-lg bg-slate-50 px-2 py-1 text-sm text-slate-600">
                  <ContenidoEstimulo estimulo={{ img: p.conocido.concepto }} lado="3rem" urlImagen={(c) => urlImagen(imagenes, c, 'entrenamiento', 0)} />
                  <span className="text-3xl text-slate-900" style={{ fontFamily: FUENTE_SIMBOLOS }}>{p.sim}</span>
                </span>
              ))}
            </div>
          )}
          {fase === 'redes' && tipo !== 'puente' && (
            <div className="flex flex-wrap gap-3 text-4xl text-slate-900" style={{ fontFamily: FUENTE_SIMBOLOS }}>
              {sims.map((s) => <span key={s}>{s}</span>)}
            </div>
          )}
          {aviso && <p className="rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-800">{aviso}</p>}
          {comprobar && !comprobado && <p className="text-sm text-slate-600">{T.comprobarAyuda}</p>}
          <Button onClick={empezar} disabled={pendiente}>
            {comprobar && !comprobado ? T.comprobar : comprobado ? C.empezarEnsenanza : C.empezar}
          </Button>
        </Panel>
      )}
    </div>
  )
}
