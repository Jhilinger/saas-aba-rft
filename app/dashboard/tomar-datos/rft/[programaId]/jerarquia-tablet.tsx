'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../../ui'
import { useToast } from '../../../../providers/toast-provider'
import ContenidoEstimulo from '../../../contenido-estimulo'
import { urlImagen, type ImagenesBanco } from './pantalla-tablet'
import { empezarCompletarRed, guardarBloqueRft } from './actions'
import { faseEtapaJer, pasoSetJer, type EtapaJer, type TipoSetJer } from '../../../jerarquia-generada'
import { barajarJer, ensayosJerarquia, mundosVinculo, type EnsayoJer, type FormaJer, type ItemJer } from '../../../jerarquia-ensayos'
import type { Mundo } from '../../../jerarquia-banco'
import { sonarAcierto, type PreferenciasRefuerzo } from '../../../refuerzo-tablet'
import { useTextos } from '../../../textos/cliente'
import type { Json } from '@/database.types'

// Toma de datos de «Derivar Relaciones Jerárquicas» (ver jerarquia-generada.ts). En la clave, los
// objetos están en cajas que les dan su marca sin quitarles lo suyo (Villarroel et al., 2024); con
// símbolos, el terapeuta lee los trozos mientras se iluminan («este» en ámbar y «estos» en azul).
// En el puente, la red se ve dibujada como cajas dentro de cajas.

type Registro = { correcto: boolean; forma: 'oyente' | 'hablante'; respuesta: string; consigna: string; latenciaMs: number; clave: string; formaResp: FormaJer }
type Comprobacion = { mundos: Mundo[]; preguntas: { texto: string; img: string; si: boolean }[]; k: number }

const ahora = () => Date.now()
const FUENTE_SIMBOLOS = '"Noto Sans Symbols", "Noto Sans Symbols 2", serif'
const MS_LUZ2 = 900

function preguntasComprobacion(M: Mundo, T: ReturnType<typeof useTextos>['jerarquia']) {
  const [S1, S2] = barajarJer([...M.aps])
  const a = barajarJer(S1.objs)[0]
  const b = barajarJer(S2.objs)[0]
  return barajarJer([
    { texto: T.preg(a.n, M.prop.s), img: a.img, si: true },
    { texto: T.preg(a.n, S1.prop.s), img: a.img, si: true },
    { texto: T.preg(b.n, S1.prop.s), img: b.img, si: false },
  ])
}

export default function JerarquiaTablet({
  programaAlumnoId,
  alumnoId,
  grupo,
  etapa,
  tipo,
  nombreSet,
  titulo,
  claseId,
  sims,
  imagenes,
  refuerzo,
  terminado,
  puedeCompletar,
  completarHecha,
}: {
  programaAlumnoId: string
  alumnoId: string
  grupo: string | null
  etapa: EtapaJer | null
  tipo: TipoSetJer | null
  nombreSet: string
  titulo: string
  claseId: string | null
  sims: string[]
  imagenes: ImagenesBanco
  refuerzo: PreferenciasRefuerzo
  terminado: boolean
  puedeCompletar: boolean
  completarHecha: boolean
}) {
  const t = useTextos()
  const T = t.jerarquia
  const C = t.comparacion
  const router = useRouter()
  const toast = useToast()
  const [ensayos, setEnsayos] = useState<EnsayoJer[] | null>(null)
  const [i, setI] = useState(0)
  const [trozo, setTrozo] = useState(0)
  const [luz2, setLuz2] = useState(false)
  const [registros, setRegistros] = useState<Registro[]>([])
  const [elegidas, setElegidas] = useState<number[]>([])
  const [marcada, setMarcada] = useState<{ ks: number[]; bien: boolean; donde: 'opcion' | 'tarjeta' } | null>(null)
  const [correccion, setCorreccion] = useState(false)
  const [estrellas, setEstrellas] = useState(0)
  const [comprobacion, setComprobacion] = useState<Comprobacion | null>(null)
  const [avisoComprobacion, setAvisoComprobacion] = useState<string | null>(null)
  const [resultado, setResultado] = useState<{ aciertos: number; total: number; superado: boolean | null; formas: [FormaJer, number, number][] } | null>(null)
  const [salir, setSalir] = useState(false)
  const [pendiente, startTransition] = useTransition()
  const inicioEnsayo = useRef(0)
  const inicioBloque = useRef(0)
  const temporizadores = useRef<ReturnType<typeof setTimeout>[]>([])
  const paso = tipo ? pasoSetJer(tipo) : null
  const prueba = !!paso?.test
  const ev = ensayos?.[i]
  const enPregunta = !!ev && trozo >= ev.trozos.length

  useEffect(() => {
    if (enPregunta) inicioEnsayo.current = ahora()
  }, [enPregunta, i])

  useEffect(() => () => temporizadores.current.forEach(clearTimeout), [])

  if (terminado)
    return (
      <Panel className="space-y-3 p-5 text-sm">
        <p className="text-emerald-800">{T.terminado}{completarHecha ? ` ${T.completarHecha}` : ''}</p>
        {puedeCompletar && (
          <>
            <p className="text-slate-600">{T.completarOferta}</p>
            <Button
              disabled={pendiente}
              onClick={() =>
                startTransition(async () => {
                  const r = await empezarCompletarRed(programaAlumnoId)
                  if (r.error) toast(r.error, 'error')
                  else router.refresh()
                })
              }
            >
              {T.empezarCompletar}
            </Button>
          </>
        )}
      </Panel>
    )
  const fase = etapa ? faseEtapaJer(etapa) : null
  if (!grupo || !etapa || !tipo || !paso || !claseId || (fase !== 'clave' && sims.length < 5)) return <Panel className="p-5 text-sm text-slate-600">{C.sinGrupo}</Panel>

  const despues = (ms: number, f: () => void) => {
    temporizadores.current.push(setTimeout(f, ms))
  }
  const limpiar = () => {
    temporizadores.current.forEach(clearTimeout)
    temporizadores.current = []
  }
  // Cada trozo enciende su primera luz y, un poco después, la segunda
  const irATrozo = (k: number) => {
    setTrozo(k)
    setLuz2(false)
    despues(MS_LUZ2, () => setLuz2(true))
  }

  const arrancar = (mundo?: Mundo) => {
    limpiar()
    setRegistros([])
    setI(0)
    setCorreccion(false)
    setMarcada(null)
    setElegidas([])
    inicioBloque.current = ahora()
    setEstrellas(0)
    setResultado(null)
    setComprobacion(null)
    setEnsayos(ensayosJerarquia(etapa, tipo, sims, T, mundo))
    irATrozo(0)
  }

  // En el vínculo, antes de empezar se comprueba que el alumno conoce la categoría del bloque
  const empezar = () => {
    setAvisoComprobacion(null)
    if (etapa !== 'vinculo') return arrancar()
    const mundos = barajarJer(mundosVinculo(tipo))
    setComprobacion({ mundos, preguntas: preguntasComprobacion(mundos[0], T), k: 0 })
  }
  const responderComprobacion = (si: boolean) => {
    if (!comprobacion) return
    const p = comprobacion.preguntas[comprobacion.k]
    const M = comprobacion.mundos[0]
    if (p.si !== si) {
      const resto = comprobacion.mundos.slice(1)
      if (!resto.length) {
        setComprobacion(null)
        setAvisoComprobacion(T.comprobacionNinguna)
        return
      }
      setAvisoComprobacion(T.comprobacionFalla(M.caja))
      setComprobacion({ mundos: resto, preguntas: preguntasComprobacion(resto[0], T), k: 0 })
      return
    }
    if (comprobacion.k + 1 < comprobacion.preguntas.length) setComprobacion({ ...comprobacion, k: comprobacion.k + 1 })
    else arrancar(M)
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
        ev?.opciones.length || ev?.tocables.length || 2,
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
          generado: { jerarquia: `${etapa} ${tipo}`, clave: r.clave, formaRespuesta: r.formaResp } as Json,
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
      // Aciertos por forma de pregunta (decidido con el usuario: la forma cambia lo que se deriva)
      const formas = [...new Set(lista.map((r) => r.formaResp))].map((f) => {
        const de = lista.filter((r) => r.formaResp === f)
        return [f, de.filter((r) => r.correcto).length, de.length] as [FormaJer, number, number]
      })
      setResultado({ aciertos: lista.filter((r) => r.correcto).length, total: lista.length, superado: paso.test ? !!res.dominadoAhora : null, formas })
      setEnsayos(null)
    })
  }

  const avanzar = (nuevo?: Registro) => {
    const lista = nuevo ? [...registros, nuevo] : registros
    if (nuevo) setRegistros(lista)
    setMarcada(null)
    setCorreccion(false)
    setElegidas([])
    if (ensayos && i + 1 < ensayos.length) {
      setI(i + 1)
      irATrozo(0)
    } else terminar(lista)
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
    formaResp: ev!.formaResp,
  })

  // Error en la enseñanza: se repite lo dicho y queda solo lo correcto
  const corregir = () => {
    setMarcada(null)
    setElegidas([])
    setCorreccion(true)
    irATrozo(0)
  }

  // Comprueba una respuesta (una o varias elegidas) y sigue
  const resolver = (ks: number[], texto: string, donde: 'opcion' | 'tarjeta') => {
    if (!ev || !enPregunta || marcada) return
    const correctas = donde === 'tarjeta' ? ev.correctas : ev.correctasOpcion
    const bien = ev.multi ? ks.length === correctas.length && ks.every((k) => correctas.includes(k)) : ks.length === 1 && correctas.includes(ks[0])
    if (correccion) {
      if (!bien) return
      setMarcada({ ks, bien: true, donde })
      despues(900, () => avanzar())
      return
    }
    const r = registro(bien, texto)
    if (prueba) {
      setMarcada({ ks, bien: true, donde })
      despues(450, () => avanzar(r))
      return
    }
    setMarcada({ ks, bien, donde })
    if (bien) {
      premiar()
      despues(900, () => avanzar(r))
    } else {
      setRegistros((l) => [...l, r])
      despues(900, corregir)
    }
  }

  const tocar = (k: number, donde: 'opcion' | 'tarjeta') => {
    if (!ev || !enPregunta || marcada) return
    if (!ev.multi) return resolver([k], donde === 'opcion' ? ev.opciones[k] : String(k + 1), donde)
    setElegidas((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]))
  }
  const yaEsta = () => {
    if (!ev) return
    const donde = ev.opciones.length ? 'opcion' : 'tarjeta'
    const orden = [...elegidas].sort((a, b) => a - b)
    resolver(orden, orden.map((k) => (donde === 'opcion' ? ev.opciones[k] : String(k + 1))).join(' + '), donde)
  }

  const marcar = (bien: boolean) => {
    if (!ev) return
    if (bien) premiar()
    avanzar(registro(bien, bien ? ev.esperada ?? '' : ''))
  }

  // ----- Comprobación de la categoría (vínculo) -----
  if (comprobacion) {
    const p = comprobacion.preguntas[comprobacion.k]
    return (
      <Panel className="space-y-4 p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{T.comprobacionTitulo(comprobacion.mundos[0].caja)}</p>
        {avisoComprobacion && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{avisoComprobacion}</p>}
        <p className="text-sm text-slate-600">{T.comprobacionAyuda}</p>
        <div className="flex items-center gap-4">
          <ContenidoEstimulo estimulo={{ img: p.img }} lado="7rem" urlImagen={(c) => urlImagen(imagenes, c, 'entrenamiento', 0)} />
          <p className="text-lg font-semibold text-slate-800">«{p.texto}»</p>
        </div>
        <div className="flex gap-3">
          <button className="rounded-xl border-2 border-slate-300 px-6 py-3 text-lg font-semibold" data-ok={process.env.NODE_ENV === 'development' && p.si ? '' : undefined} onClick={() => responderComprobacion(true)}>{T.si}</button>
          <button className="rounded-xl border-2 border-slate-300 px-6 py-3 text-lg font-semibold" data-ok={process.env.NODE_ENV === 'development' && !p.si ? '' : undefined} onClick={() => responderComprobacion(false)}>{T.no}</button>
        </div>
      </Panel>
    )
  }

  // ----- Pantalla de la tableta -----
  if (ensayos && ev) {
    const actual = ev.trozos[trozo]
    const luzA = !enPregunta && actual ? actual.luz : enPregunta ? ev.luzPregunta : []
    const luzB = !enPregunta && actual ? (luz2 ? actual.luz2 ?? [] : []) : enPregunta ? ev.luzPregunta2 ?? [] : []
    // Lo que se ve: la última disposición dicha hasta ahora
    let raiz = ev.raiz
    ev.trozos.forEach((tz, j) => {
      if (tz.raiz && (j <= trozo || enPregunta)) raiz = tz.raiz
    })
    let barra: React.ReactNode
    if (!enPregunta) barra = <>{correccion ? `${C.correccion} ` : ''}{C.lea} <b className="text-indigo-700">«{actual.texto}»</b></>
    else if (ev.forma === 'hablante') barra = <>{C.lea} <b className="text-indigo-700">«{ev.pregunta}»</b>. {C.respuestaEsperada(ev.esperada ?? '')}. {t.tomaDatos.sinRefuerzo}</>
    else barra = <>{correccion ? C.correccion : C.lea} <b className="text-indigo-700">«{ev.pregunta}»</b>{!correccion && <>. {prueba ? t.tomaDatos.sinRefuerzo : t.tomaDatos.refuerce}</>}</>
    const tocaTarjeta = enPregunta && ev.forma === 'oyente' && ev.tocables.length > 0
    const marcas = fase === 'clave'

    const anillo = (k: number, donde: 'tarjeta' | 'caja') => {
      if (marcada?.donde === 'tarjeta' && marcada.ks.includes(k)) return marcada.bien ? 'border-emerald-500 ring-4 ring-emerald-200' : 'border-rose-500 ring-4 ring-rose-200'
      if (elegidas.includes(k) && ev.opciones.length === 0) return 'border-violet-500 ring-4 ring-violet-200'
      if (luzA.includes(k)) return 'border-amber-400 ring-8 ring-amber-200'
      if (luzB.includes(k)) return 'border-sky-400 ring-8 ring-sky-200'
      return donde === 'caja' ? 'border-slate-300' : 'border-transparent'
    }

    const tarjeta = (k: number, chica?: boolean) => {
      const it = ev.items[k] as Exclude<ItemJer, { k: 'caja' }>
      const tocable = tocaTarjeta && !marcada && (correccion ? ev.correctas.includes(k) : ev.tocables.includes(k))
      const atenuada = tocaTarjeta && ev.tocables.includes(k) && !tocable && !marcada
      return (
        <button
          key={k}
          aria-label={`${k + 1}`}
          data-ok={process.env.NODE_ENV === 'development' && tocaTarjeta && ev.correctas.includes(k) && !elegidas.includes(k) ? '' : undefined}
          disabled={!tocable}
          onClick={() => tocar(k, 'tarjeta')}
          className={`relative rounded-3xl border-4 p-1.5 transition ${anillo(k, 'tarjeta')} ${atenuada ? 'opacity-40' : ''}`}
        >
          {it.k === 'img' && (
            <span className={`flex items-center justify-center ${chica ? 'h-24 w-24' : 'h-32 w-32'}`}>
              <ContenidoEstimulo estimulo={{ img: it.img }} lado={chica ? '5.5rem' : '7.5rem'} urlImagen={(c) => urlImagen(imagenes, c, 'entrenamiento', 0)} />
            </span>
          )}
          {it.k === 'sim' && (
            <span className={`flex items-center justify-center rounded-2xl border-2 border-slate-300 bg-slate-50 text-slate-900 ${chica ? 'h-16 w-14 text-4xl' : 'h-28 w-24 text-6xl'}`} style={{ fontFamily: FUENTE_SIMBOLOS }}>
              {it.sim}
            </span>
          )}
          {it.k === 'hueco' && <span className={`flex items-center justify-center rounded-2xl border-4 border-dashed border-slate-300 text-3xl text-slate-300 ${chica ? 'h-16 w-14' : 'h-28 w-24'}`}>?</span>}
          {marcas && it.k === 'img' && it.marcas && (
            <span className="absolute -right-2 -top-2 flex gap-0.5 rounded-full bg-white px-1 text-xl shadow">{it.marcas.map((m) => <span key={m}>{m}</span>)}</span>
          )}
        </button>
      )
    }

    const nodo = (k: number, nivel: number): React.ReactNode => {
      const it = ev.items[k]
      if (it.k !== 'caja') return tarjeta(k, nivel > 0)
      const props = it.props.filter((p) => (p.desde ?? 0) <= trozo)
      return (
        <div key={k} className={`flex flex-col items-center gap-2 rounded-3xl border-4 bg-white/70 p-3 transition ${anillo(k, 'caja')} ${nivel === 0 ? 'bg-amber-50/40' : 'bg-sky-50/40'}`}>
          <div className="flex flex-wrap items-center justify-center gap-2 text-center">
            {it.cabecera !== undefined && tarjeta(it.cabecera, true)}
            {it.titulo && <span className="text-base font-semibold text-slate-800">{it.titulo}</span>}
            {props.map((p) => (
              <span key={p.txt} className="rounded-full bg-slate-800 px-3 py-0.5 text-sm font-medium text-white">
                {p.e ? `${p.e} ` : ''}{p.txt}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-start justify-center gap-3">
            {it.hijos.map((h) => <span key={h}>{nodo(h, nivel + 1)}</span>)}
          </div>
        </div>
      )
    }

    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        <div className="flex items-start gap-3 border-b border-slate-200 px-4 py-2 text-sm text-slate-700">
          <span className="whitespace-nowrap pt-0.5 text-xs text-slate-400">{T.etapas[etapa]} · {i + 1}/{ensayos.length}</span>
          <span className="min-w-0 flex-1">{barra}</span>
          {!enPregunta && (
            <button className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white" onClick={() => irATrozo(trozo + 1)}>
              {C.siguiente}
            </button>
          )}
          {salir ? (
            <span className="flex items-center gap-2 text-xs">
              {C.salirAviso}
              <button className="rounded-lg bg-rose-600 px-2 py-1 font-semibold text-white" onClick={() => { limpiar(); setEnsayos(null); setSalir(false) }}>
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

        <div className="flex flex-1 flex-col items-center justify-center gap-6 overflow-auto p-4">
          <div className="flex flex-wrap items-start justify-center gap-6">
            {raiz.map((k) => <span key={k}>{nodo(k, 0)}</span>)}
          </div>

          {enPregunta && ev.forma === 'oyente' && ev.opciones.length > 0 && (
            <div className="flex max-w-4xl flex-wrap justify-center gap-3">
              {ev.opciones.map((o, k) => {
                const visibleOp = !correccion || ev.correctasOpcion.includes(k)
                const elegida = elegidas.includes(k)
                const esMarcada = marcada?.donde === 'opcion' && marcada.ks.includes(k)
                return (
                  <button
                    key={o}
                    data-ok={process.env.NODE_ENV === 'development' && ev.correctasOpcion.includes(k) && !elegida ? '' : undefined}
                    disabled={!visibleOp || !!marcada}
                    onClick={() => tocar(k, 'opcion')}
                    className={`min-w-28 rounded-2xl border-2 px-5 py-3 text-lg font-semibold transition ${
                      esMarcada ? (marcada!.bien ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-rose-500 bg-rose-50 text-rose-800') : elegida ? 'border-violet-500 bg-violet-50 text-violet-800' : 'border-slate-300 bg-white text-slate-800'
                    } ${visibleOp ? '' : 'opacity-20'}`}
                  >
                    {o}
                  </button>
                )
              })}
            </div>
          )}

          {enPregunta && ev.forma === 'oyente' && ev.multi && (
            <button
              data-ya={process.env.NODE_ENV === 'development' ? '' : undefined}
              disabled={!elegidas.length || !!marcada}
              onClick={yaEsta}
              className="rounded-xl bg-indigo-600 px-6 py-3 text-base font-semibold text-white disabled:opacity-40"
            >
              {T.yaEsta}
            </button>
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
  const peor = resultado?.formas.filter(([, , n]) => n >= 2).map(([f, a, n]) => [f, a / n] as const) ?? []
  const media = resultado ? resultado.aciertos / resultado.total : 0
  const flojas = peor.filter(([, p]) => media - p >= 0.2)
  return (
    <div className="space-y-4">
      {resultado ? (
        <Panel className="space-y-2 p-5">
          <p className={`text-lg font-semibold ${resultado.superado === false ? 'text-amber-800' : 'text-emerald-800'}`}>
            {resultado.superado === null ? C.guardado : resultado.superado ? C.superado : C.noSuperado}
          </p>
          <p className="text-sm text-slate-600">{C.aciertos(resultado.aciertos, resultado.total)}</p>
          <div className="text-sm text-slate-600">
            <p>{T.porFormas}</p>
            <ul className="ml-5 list-disc">
              {resultado.formas.map(([f, a, n]) => <li key={f}>{T.formas[f]}: {a}/{n}</li>)}
            </ul>
          </div>
          {flojas.map(([f]) => <p key={f} className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{T.avisoForma(T.formas[f])}</p>)}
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
          {avisoComprobacion && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{avisoComprobacion}</p>}
          {fase !== 'clave' && (
            <div className="flex flex-wrap gap-3 text-4xl text-slate-900" style={{ fontFamily: FUENTE_SIMBOLOS }}>
              {sims.map((s) => <span key={s}>{s}</span>)}
            </div>
          )}
          <Button onClick={empezar} disabled={pendiente}>
            {C.empezar}
          </Button>
        </Panel>
      )}
    </div>
  )
}

