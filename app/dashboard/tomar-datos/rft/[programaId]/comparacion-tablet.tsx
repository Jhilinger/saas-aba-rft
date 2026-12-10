'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../../ui'
import { useToast } from '../../../../providers/toast-provider'
import ContenidoEstimulo from '../../../contenido-estimulo'
import { parsearEstimuloPantalla, type EstimuloPantalla } from '../../../estimulo-pantalla'
import { urlImagen, type ImagenesBanco } from './pantalla-tablet'
import { guardarBloqueRft } from './actions'
import { conMonedas, monedasEtapa, pasoSet, type EtapaComparacion, type TipoSet } from '../../../comparacion-generada'
import { sonarAcierto, type PreferenciasRefuerzo } from '../../../refuerzo-tablet'
import { useTextos } from '../../../textos/cliente'
import type { Textos } from '../../../textos'
import type { Json } from '@/database.types'

// Toma de datos de «Derivar Relaciones de Comparación» (ver comparacion-generada.ts). La
// relación se dice por trozos: el terapeuta lee el trozo de arriba mientras la tableta
// ilumina la moneda que nombra y pulsa «Siguiente»; en la pregunta, el alumno toca.

export type ObjetoComp = { nombre: string; concepto_imagen: string | null; sim: string | null }

type Item = { pantalla: EstimuloPantalla; moneda?: string; caramelos?: number }
type Trozo = { texto: string; luz: number[] }
type Ensayo = {
  forma: 'oyente' | 'hablante'
  items: Item[]
  trozos: Trozo[]
  pregunta: string
  tocables: number[]
  correcta: number
  esperada?: string
}

const ahora = () => Date.now()
const azar = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)]
function barajar<T>(lista: T[]): T[] {
  const c = [...lista]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}

const PARES_CANTIDAD: [number, number][] = [[5, 2], [4, 1], [6, 3], [3, 1], [5, 1]]

// Imagen de una magnitud en una dimensión (m = 0–1)
function magnitud(dim: string, objeto: ObjetoComp, m: number): EstimuloPantalla {
  const img = objeto.concepto_imagen ?? ''
  if (dim === 'cantidad') return { img, n: Math.max(1, Math.round(6 * m)) }
  if (dim === 'tamano') return { img, escala: m }
  if (dim === 'longitud') return { forma: 'lapiz', valor: m }
  return { forma: 'torre', valor: Math.max(1, Math.round(8 * m)) }
}

// Ensayos de la clave (12 en la enseñanza, 8 en el test)
function ensayosClave(etapa: EtapaComparacion, objetos: ObjetoComp[], n: number, T: Textos['comparacion']): Ensayo[] {
  const lista: Ensayo[] = []
  for (let i = 0; i < n; i++) {
    const mas = i % 2 === 0
    const objeto = azar(objetos)
    if (etapa === 'extremos') {
      // Tres cantidades en fila; se ilumina la primera y la última y se pregunta
      const cuentas = azar([[6, 3, 1], [5, 3, 1], [6, 4, 2]] as number[][])
      const orden = Math.random() < 0.5 ? cuentas : [...cuentas].reverse()
      const primeraMas = orden[0] > orden[2]
      lista.push({
        forma: 'hablante',
        items: orden.map((k) => ({ pantalla: { img: objeto.concepto_imagen ?? '', n: k } })),
        trozos: [{ texto: T.hablanteAqui, luz: [0] }, { texto: T.hablanteQue, luz: [2] }],
        pregunta: '',
        tocables: [],
        correcta: -1,
        esperada: primeraMas ? T.mas : T.menos,
      })
      continue
    }
    const dim = etapa === 'cantidad' ? 'cantidad' : etapa === 'dimensiones' ? azar(['tamano', 'longitud', 'altura']) : azar(['cantidad', 'tamano', 'longitud', 'altura'])
    // Magnitudes: en «intermedio», tres, y la del medio es mayor o menor según la pareja
    let a: number
    let b: number
    if (etapa === 'intermedio') {
      const [x, y, z] = dim === 'cantidad' ? [1, 4 / 6, 2 / 6] : [1, 0.62, 0.38]
      ;[a, b] = i % 4 < 2 ? [x, y] : [y, z]
    } else if (dim === 'cantidad') {
      const [p, q] = azar(PARES_CANTIDAD)
      ;[a, b] = [p / 6, q / 6]
    } else [a, b] = [1, 0.5]
    const izquierdaMayor = Math.random() < 0.5
    const items: Item[] = (izquierdaMayor ? [a, b] : [b, a]).map((m) => ({ pantalla: magnitud(dim, objeto, m) }))
    const mayor = izquierdaMayor ? 0 : 1
    // Uno de cada cuatro, de hablante: «¿Aquí hay más o menos que aquí?»
    if (i % 4 === 3) {
      lista.push({ forma: 'hablante', items, trozos: [{ texto: T.hablanteAqui, luz: [0] }, { texto: T.hablanteQue, luz: [1] }], pregunta: '', tocables: [], correcta: -1, esperada: mayor === 0 ? T.mas : T.menos })
      continue
    }
    lista.push({ forma: 'oyente', items, trozos: [], pregunta: T.preguntas[dim][mas ? 0 : 1], tocables: [0, 1], correcta: mas ? mayor : 1 - mayor })
  }
  return barajar(lista)
}

// Ensayos con monedas: la relación encadenada se dice por trozos y se pregunta por el extremo
function ensayosMonedas(etapa: EtapaComparacion, tipo: TipoSet, monedas: ObjetoComp[], n: number, T: Textos['comparacion']): Ensayo[] {
  return Array.from({ length: n }, (_, i) => {
    const k = etapa === 'cinco' ? (i % 2 === 0 ? 4 : 5) : monedasEtapa(etapa)
    const elegidas = barajar(monedas).slice(0, k)
    // Cadena de valores: orden en que se nombran (de izquierda a derecha, al revés o sin orden)
    const posiciones = Array.from({ length: k }, (_, j) => j)
    const cadena = etapa === 'sin orden' ? barajar(posiciones) : i % 2 === 0 ? posiciones : [...posiciones].reverse()
    // «más»: cada una compra más que la siguiente; «menos»: al revés
    const relacionMas = Math.random() < 0.5
    const preguntaMas = Math.floor(i / 2) % 2 === 0
    // Valor de cada posición (mayor = compra más)
    const valor: number[] = new Array(k).fill(0)
    cadena.forEach((pos, j) => (valor[pos] = relacionMas ? k - j : j + 1))
    const trozos: Trozo[] = []
    for (let j = 0; j < k - 1; j++) {
      trozos.push({ texto: j === 0 ? T.esta : T.yEsta, luz: [cadena[j]] })
      trozos.push({ texto: T.compra(relacionMas), luz: [cadena[j + 1]] })
    }
    let tocables = posiciones
    let pregunta = T.llevarias(preguntaMas)
    if (etapa === 'no contiguas') {
      tocables = [cadena[1], cadena[3]]
      pregunta = T.deEstasDos(preguntaMas)
      trozos.push({ texto: pregunta, luz: tocables })
    }
    const candidatas = tocables.map((p) => ({ p, v: valor[p] }))
    const correcta = candidatas.reduce((x, y) => (preguntaMas ? (y.v > x.v ? y : x) : y.v < x.v ? y : x)).p
    const items: Item[] = elegidas.map((m, j) => ({ pantalla: { sim: m.sim ?? '' }, moneda: m.sim ?? '', caramelos: tipo === 'puente' ? valor[j] * 2 : undefined }))
    return { forma: 'oyente', items, trozos, pregunta, tocables, correcta }
  })
}

// Comprobación: montones de monedas (1 frente a 3), «¿Con cuál montón compras más caramelos?»
function ensayosComprobar(monedas: ObjetoComp[], T: Textos['comparacion']): Ensayo[] {
  return Array.from({ length: 4 }, (_, i) => {
    const izquierdaMas = Math.random() < 0.5
    const mas = i % 2 === 0
    const sim = monedas[0]?.sim ?? ''
    const monton = (k: number): Item => ({ pantalla: { sim }, moneda: sim, caramelos: undefined, ...{ monton: k } } as Item & { monton: number })
    const items = izquierdaMas ? [monton(3), monton(1)] : [monton(1), monton(3)]
    const mayor = izquierdaMas ? 0 : 1
    return { forma: 'oyente', items, trozos: [], pregunta: T.comprobarPregunta(mas), tocables: [0, 1], correcta: mas ? mayor : 1 - mayor }
  })
}

function Moneda({ sim, luz }: { sim: string; luz: boolean }) {
  return (
    <span
      className={`flex h-28 w-28 items-center justify-center rounded-full border-4 border-amber-500 bg-amber-100 text-5xl text-amber-900 transition ${
        luz ? 'ring-8 ring-indigo-300' : ''
      }`}
      style={{ fontFamily: '"Noto Sans Symbols", "Noto Sans Symbols 2", serif' }}
    >
      {sim}
    </span>
  )
}

export default function ComparacionTablet({
  programaAlumnoId,
  alumnoId,
  grupo,
  etapa,
  tipo,
  nombreSet,
  titulo,
  claseId,
  objetos,
  imagenes,
  refuerzo,
  terminado,
  comprobar = false,
}: {
  programaAlumnoId: string
  alumnoId: string
  grupo: string | null
  etapa: EtapaComparacion | null
  tipo: TipoSet | null
  nombreSet: string
  titulo: string
  claseId: string | null
  objetos: ObjetoComp[]
  imagenes: ImagenesBanco
  refuerzo: PreferenciasRefuerzo
  terminado: boolean
  // Primer set de monedas: antes, comprobar que con más dinero se compran más caramelos
  comprobar?: boolean
}) {
  const t = useTextos()
  const T = t.comparacion
  const router = useRouter()
  const toast = useToast()
  const [ensayos, setEnsayos] = useState<Ensayo[] | null>(null)
  const [i, setI] = useState(0)
  const [trozo, setTrozo] = useState(0)
  const [registros, setRegistros] = useState<{ correcto: boolean; forma: 'oyente' | 'hablante'; respuesta: string; consigna: string; latenciaMs: number }[]>([])
  const [marcada, setMarcada] = useState<{ k: number; bien: boolean } | null>(null)
  const [correccion, setCorreccion] = useState(false)
  const [estrellas, setEstrellas] = useState(0)
  const [resultado, setResultado] = useState<{ aciertos: number; total: number; superado: boolean | null } | null>(null)
  const [salir, setSalir] = useState(false)
  const [comprobando, setComprobando] = useState(false)
  const [comprobado, setComprobado] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const [pendiente, startTransition] = useTransition()
  const inicioEnsayo = useRef(0)
  const inicioBloque = useRef(0)
  const paso = tipo ? pasoSet(tipo) : null
  const prueba = !!paso?.test || comprobando
  const ev = ensayos?.[i]
  const enPregunta = !!ev && trozo >= ev.trozos.length

  useEffect(() => {
    if (enPregunta) inicioEnsayo.current = ahora()
  }, [enPregunta, i])

  if (terminado) return <Panel className="p-5 text-sm text-emerald-800">{T.terminado}</Panel>
  if (!grupo || !etapa || !tipo || !paso || !claseId || !objetos.length) return <Panel className="p-5 text-sm text-slate-600">{T.sinGrupo}</Panel>

  const monedas = conMonedas(etapa)
  const empezar = () => {
    setAviso(null)
    setRegistros([])
    setI(0)
    setTrozo(0)
    if (comprobar && !comprobado) {
      setComprobando(true)
      setEnsayos(ensayosComprobar(objetos, T))
      return
    }
    setComprobando(false)
    inicioBloque.current = ahora()
    setEstrellas(0)
    setResultado(null)
    const n = paso.test ? 8 : 12
    setEnsayos(monedas ? ensayosMonedas(etapa, tipo, objetos, n, T) : ensayosClave(etapa, objetos, n, T))
  }

  const terminar = (lista: typeof registros) => {
    if (comprobando) {
      setEnsayos(null)
      setComprobando(false)
      setComprobado(true)
      setAviso(lista.every((r) => r.correcto) ? T.comprobadoBien : T.comprobadoMal)
      return
    }
    startTransition(async () => {
      const res = await guardarBloqueRft(
        programaAlumnoId,
        alumnoId,
        grupo,
        paso.fase,
        paso.origen,
        paso.destino,
        monedas ? monedasEtapa(etapa) : 2,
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
          generado: { comparacion: `${etapa} ${tipo}` } as Json,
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

  const avanzar = (nuevo?: (typeof registros)[number]) => {
    const lista = nuevo ? [...registros, nuevo] : registros
    if (nuevo) setRegistros(lista)
    setMarcada(null)
    setCorreccion(false)
    setTrozo(0)
    if (ensayos && i + 1 < ensayos.length) setI(i + 1)
    else terminar(lista)
  }

  const premiar = () => {
    if (prueba) return
    if (refuerzo.fichas) setEstrellas((e) => e + 1)
    if (refuerzo.sonido) sonarAcierto()
  }

  const registro = (correcto: boolean, respuesta: string) => ({
    correcto,
    forma: ev!.forma,
    respuesta,
    consigna: [...ev!.trozos.map((x) => x.texto), ev!.pregunta].filter(Boolean).join(' '),
    latenciaMs: ahora() - inicioEnsayo.current,
  })

  const elegir = (k: number) => {
    if (!ev || !enPregunta || marcada || !ev.tocables.includes(k)) return
    if (correccion) {
      setMarcada({ k, bien: true })
      setTimeout(() => avanzar(), 700)
      return
    }
    const bien = k === ev.correcta
    const r = registro(bien, String(k + 1))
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

  // ----- Pantalla de la tableta -----
  if (ensayos && ev) {
    const actual = ev.trozos[trozo]
    const luz = !enPregunta && actual ? actual.luz : []
    const tocables = correccion ? [ev.correcta] : ev.tocables
    let barra: React.ReactNode
    if (!enPregunta) barra = <>{T.lea} <b className="text-indigo-700">«{actual.texto}»</b></>
    else if (ev.forma === 'hablante') barra = <>{T.respuestaEsperada(ev.esperada ?? '')}. {t.tomaDatos.sinRefuerzo}</>
    else barra = <>{correccion ? T.correccion : T.lea} <b className="text-indigo-700">«{ev.pregunta}»</b>{!correccion && <>. {prueba ? t.tomaDatos.sinRefuerzo : t.tomaDatos.refuerce}</>}</>

    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        <div className="flex items-start gap-3 border-b border-slate-200 px-4 py-2 text-sm text-slate-700">
          <span className="whitespace-nowrap pt-0.5 text-xs text-slate-400">
            {comprobando ? T.comprobando : T.etapas[etapa]} · {i + 1}/{ensayos.length}
          </span>
          <span className="min-w-0 flex-1">{barra}</span>
          {!enPregunta && (
            <button className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white" onClick={() => setTrozo((x) => x + 1)}>
              {T.siguiente}
            </button>
          )}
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

        <div className="flex flex-1 flex-col items-center justify-center gap-8 p-4">
          <div className="flex flex-wrap items-end justify-center gap-6">
            {ev.items.map((it, k) => {
              const monton = (it as Item & { monton?: number }).monton
              const tocable = enPregunta && ev.forma === 'oyente' && tocables.includes(k)
              return (
                <button
                  key={k}
                  aria-label={`${k + 1}`}
                  data-ok={process.env.NODE_ENV === 'development' && enPregunta && k === ev.correcta && ev.forma === 'oyente' ? '' : undefined}
                  disabled={!tocable}
                  onClick={() => elegir(k)}
                  className={`flex flex-col items-center gap-2 rounded-3xl border-2 bg-white p-3 transition ${
                    marcada?.k === k ? (marcada.bien ? 'border-emerald-500 ring-4 ring-emerald-200' : 'border-rose-500 ring-4 ring-rose-200') : luz.includes(k) ? 'border-indigo-400 ring-8 ring-indigo-200' : 'border-slate-200'
                  } ${enPregunta && ev.forma === 'oyente' && !tocables.includes(k) ? 'opacity-40' : ''}`}
                >
                  {it.caramelos ? (
                    <span className="flex h-24 w-28 items-end justify-center">
                      <ContenidoEstimulo estimulo={{ img: 'alimentos/gominolas', n: it.caramelos }} lado="6.5rem" urlImagen={(c) => urlImagen(imagenes, c, 'entrenamiento', 0)} />
                    </span>
                  ) : null}
                  {monton ? (
                    <span className="flex flex-wrap items-end justify-center gap-1" style={{ width: '9rem' }}>
                      {Array.from({ length: monton }, (_, j) => (
                        <Moneda key={j} sim={it.moneda ?? ''} luz={false} />
                      ))}
                    </span>
                  ) : it.moneda !== undefined ? (
                    <Moneda sim={it.moneda} luz={false} />
                  ) : 'img' in it.pantalla && it.pantalla.n ? (
                    // Cantidades: cada unidad del mismo tamaño en las dos tarjetas (si no, la
                    // que tiene menos se vería más grande y daría la respuesta)
                    <span className="flex h-60 w-60 flex-wrap content-center items-center justify-center gap-2">
                      {Array.from({ length: it.pantalla.n }, (_, j) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={j} src={urlImagen(imagenes, (it.pantalla as { img: string }).img, 'entrenamiento', 0) ?? ''} alt="" className="h-16 w-16 object-contain" />
                      ))}
                    </span>
                  ) : (
                    <span className="flex h-60 w-60 items-center justify-center">
                      <ContenidoEstimulo estimulo={it.pantalla} lado="13rem" urlImagen={(c) => urlImagen(imagenes, c, 'entrenamiento', 0)} />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          {enPregunta && ev.forma === 'hablante' && (
            <div className="flex flex-wrap justify-center gap-3">
              <button className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white" data-ok={process.env.NODE_ENV === 'development' ? '' : undefined} onClick={() => marcar(true)}>{T.loDice}</button>
              <button className="rounded-xl bg-rose-600 px-5 py-3 font-semibold text-white" onClick={() => marcar(false)}>{T.noLoDice}</button>
            </div>
          )}
        </div>

        <div className="flex justify-center gap-1 pb-4 text-xl">
          {!prueba && refuerzo.fichas
            ? Array.from({ length: Math.max(10, ensayos.length) }, (_, k) => (
                <span key={k} className={k < estrellas ? 'text-amber-400' : 'text-slate-200'}>★</span>
              ))
            : prueba && !comprobando && <span className="text-xs text-slate-400">{t.refuerzo.tests}</span>}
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
            {resultado.superado === null ? T.guardado : resultado.superado ? T.superado : T.noSuperado}
          </p>
          <p className="text-sm text-slate-600">{T.aciertos(resultado.aciertos, resultado.total)}</p>
          {!prueba && refuerzo.fichas && estrellas > 0 && <p className="text-sm text-slate-600">{t.tomaDatos.canjear}</p>}
          <Button onClick={() => { setResultado(null); router.refresh() }}>{T.siguienteBloque}</Button>
        </Panel>
      ) : (
        <Panel className="space-y-4 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{titulo}</p>
            <p className="text-lg font-semibold text-slate-800">{nombreSet}</p>
            <p className="mt-1 text-sm text-slate-600">{T.explicacion[tipo === 'puente' ? 'puente' : monedas ? 'monedas' : 'clave']}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {objetos.map((o, k) =>
              monedas ? (
                <Moneda key={k} sim={o.sim ?? ''} luz={false} />
              ) : (
                <span key={k} className="flex h-16 w-16 items-center justify-center rounded-lg bg-slate-50" title={o.nombre}>
                  <ContenidoEstimulo estimulo={parsearEstimuloPantalla({ img: o.concepto_imagen }) ?? { img: o.concepto_imagen ?? '' }} lado="3.5rem" urlImagen={(c) => urlImagen(imagenes, c, 'entrenamiento', 0)} />
                </span>
              )
            )}
          </div>
          {aviso && <p className="rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-800">{aviso}</p>}
          {comprobar && !comprobado && <p className="text-sm text-slate-600">{T.comprobarAyuda}</p>}
          <Button onClick={empezar} disabled={pendiente}>
            {comprobar && !comprobado ? T.comprobar : comprobado ? T.empezarEnsenanza : T.empezar}
          </Button>
        </Panel>
      )}
    </div>
  )
}
