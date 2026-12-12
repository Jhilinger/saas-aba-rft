'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../../ui'
import { useToast } from '../../../../providers/toast-provider'
import ContenidoEstimulo from '../../../contenido-estimulo'
import type { EstimuloPantalla } from '../../../estimulo-pantalla'
import { urlImagen, type ImagenesBanco } from './pantalla-tablet'
import { guardarBloqueRft } from './actions'
import { faseEtapaTemporal, pasoSetTemporal, type EtapaTemporal, type TipoSetTemporal } from '../../../temporales-generada'
import { ensayosTemporales, type EnsayoTemp } from '../../../temporales-ensayos'
import { sonarAcierto, type PreferenciasRefuerzo } from '../../../refuerzo-tablet'
import { useTextos } from '../../../textos/cliente'
import type { Json } from '@/database.types'

// Toma de datos de «Derivar Relaciones Temporales» (ver temporales-generada.ts). En la clave,
// las imágenes aparecen una tras otra (1,5 s cada una y un momento en blanco) y después todas
// a la vez; si se equivoca en la enseñanza, la secuencia se repite rotulada «Antes»/«Después»
// (Barry et al., 2024). Con símbolos, el terapeuta lee los trozos mientras se iluminan; en el
// puente, cada símbolo cae en su hueco de la línea del tiempo.

type Registro = { correcto: boolean; forma: 'oyente' | 'hablante'; respuesta: string; consigna: string; latenciaMs: number; clave: string; congruente?: boolean }

const ahora = () => Date.now()
const FUENTE_SIMBOLOS = '"Noto Sans Symbols", "Noto Sans Symbols 2", serif'
const MS_IMAGEN = 1500
const MS_BLANCO = 800

function Tarjeta({ pantalla, imagenes }: { pantalla: EstimuloPantalla; imagenes: ImagenesBanco }) {
  if ('sim' in pantalla)
    return (
      <span className="flex h-36 w-32 items-center justify-center rounded-2xl border-2 border-slate-300 bg-slate-50 text-7xl text-slate-900" style={{ fontFamily: FUENTE_SIMBOLOS }}>
        {pantalla.sim}
      </span>
    )
  return (
    <span className="flex h-48 w-48 items-center justify-center">
      <ContenidoEstimulo estimulo={pantalla} lado="11rem" urlImagen={(c) => urlImagen(imagenes, c, 'entrenamiento', 0)} />
    </span>
  )
}

export default function TemporalesTablet({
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
}: {
  programaAlumnoId: string
  alumnoId: string
  grupo: string | null
  etapa: EtapaTemporal | null
  tipo: TipoSetTemporal | null
  nombreSet: string
  titulo: string
  claseId: string | null
  sims: string[]
  imagenes: ImagenesBanco
  refuerzo: PreferenciasRefuerzo
  terminado: boolean
}) {
  const t = useTextos()
  const T = t.temporales
  const C = t.comparacion
  const router = useRouter()
  const toast = useToast()
  const [ensayos, setEnsayos] = useState<EnsayoTemp[] | null>(null)
  const [i, setI] = useState(0)
  const [trozo, setTrozo] = useState(0)
  const [registros, setRegistros] = useState<Registro[]>([])
  const [marcada, setMarcada] = useState<{ k: number; bien: boolean; donde: 'opcion' | 'tarjeta' } | null>(null)
  const [correccion, setCorreccion] = useState(false)
  const [tocados, setTocados] = useState<number[]>([])
  const [estrellas, setEstrellas] = useState(0)
  const [resultado, setResultado] = useState<{ aciertos: number; total: number; superado: boolean | null; mitades: [number, number, number, number] | null } | null>(null)
  const [salir, setSalir] = useState(false)
  // Secuencia que aparece: desde cuándo se reproduce (la imagen visible sale del reloj)
  const [rep, setRep] = useState<{ desde: number } | null>(null)
  const [reloj, setReloj] = useState(0)
  const [rotular, setRotular] = useState(false)
  const [pendiente, startTransition] = useTransition()
  const inicioEnsayo = useRef(0)
  const inicioBloque = useRef(0)
  const paso = tipo ? pasoSetTemporal(tipo) : null
  const prueba = !!paso?.test
  const ev = ensayos?.[i]
  const reproduciendo = !!rep && !!ev?.secuencia
  // Imagen que se ve sola en este momento de la secuencia (null = pantalla en blanco)
  let visible: number | null = null
  if (reproduciendo) {
    const t = Math.max(0, reloj - rep!.desde)
    const k = Math.floor(t / (MS_IMAGEN + MS_BLANCO))
    visible = k < ev!.secuencia!.length && t % (MS_IMAGEN + MS_BLANCO) < MS_IMAGEN ? ev!.secuencia![k] : null
  }
  const enPregunta = !!ev && trozo >= ev.trozos.length && !reproduciendo

  // Reloj de la secuencia: avanza mientras dura y luego se para
  useEffect(() => {
    if (!rep || !ev?.secuencia) return
    const total = ev.secuencia.length * (MS_IMAGEN + MS_BLANCO)
    const id = setInterval(() => {
      const t = ahora()
      setReloj(t)
      if (t - rep.desde >= total) {
        clearInterval(id)
        setRep(null)
      }
    }, 100)
    return () => clearInterval(id)
  }, [rep, ev])

  useEffect(() => {
    if (enPregunta) inicioEnsayo.current = ahora()
  }, [enPregunta, i])

  if (terminado) return <Panel className="p-5 text-sm text-emerald-800">{T.terminado}</Panel>
  const fase = etapa ? faseEtapaTemporal(etapa) : null
  if (!grupo || !etapa || !tipo || !paso || !claseId || (fase !== 'clave' && sims.length < 3)) return <Panel className="p-5 text-sm text-slate-600">{C.sinGrupo}</Panel>

  const arrancar = () => {
    const t = ahora()
    setReloj(t)
    setRep({ desde: t })
  }

  const empezar = () => {
    setRegistros([])
    setI(0)
    setTrozo(0)
    setTocados([])
    inicioBloque.current = ahora()
    setEstrellas(0)
    setResultado(null)
    const lista = ensayosTemporales(etapa, tipo, sims, T)
    setEnsayos(lista)
    setRotular(false)
    if (lista[0]?.secuencia) arrancar()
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
          generado: { temporales: `${etapa} ${tipo}`, clave: r.clave, congruente: r.congruente ?? null } as Json,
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
      // Aciertos por mitades: frases en el orden del tiempo y en orden contrario
      const con = lista.filter((r) => r.congruente === true)
      const inc = lista.filter((r) => r.congruente === false)
      const mitades: [number, number, number, number] | null = con.length && inc.length ? [con.filter((r) => r.correcto).length, con.length, inc.filter((r) => r.correcto).length, inc.length] : null
      setResultado({ aciertos: lista.filter((r) => r.correcto).length, total: lista.length, superado: paso.test ? !!res.dominadoAhora : null, mitades })
      setEnsayos(null)
    })
  }

  const avanzar = (nuevo?: Registro) => {
    const lista = nuevo ? [...registros, nuevo] : registros
    if (nuevo) setRegistros(lista)
    setMarcada(null)
    setCorreccion(false)
    setTocados([])
    setTrozo(0)
    setRotular(false)
    if (ensayos && i + 1 < ensayos.length) {
      setI(i + 1)
      if (ensayos[i + 1].secuencia) arrancar()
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
    congruente: ev!.congruente,
  })

  // Error en la enseñanza: corrección; en la clave, repetir la secuencia rotulada (Barry)
  const corregir = () => {
    setMarcada(null)
    setTocados([])
    setCorreccion(true)
    if (ev?.secuencia) {
      setRotular(true)
      arrancar()
    }
  }

  const responder = (k: number, texto: string, donde: 'opcion' | 'tarjeta') => {
    if (!ev || !enPregunta || marcada) return
    if (correccion) {
      if (k !== ev.correcta) return
      setMarcada({ k, bien: true, donde })
      setTimeout(() => avanzar(), 900)
      return
    }
    const bien = k === ev.correcta
    const r = registro(bien, texto)
    if (prueba) {
      setMarcada({ k, bien: true, donde })
      setTimeout(() => avanzar(r), 450)
      return
    }
    setMarcada({ k, bien, donde })
    if (bien) {
      premiar()
      setTimeout(() => avanzar(r), 900)
    } else {
      setRegistros((l) => [...l, r])
      setTimeout(corregir, 900)
    }
  }

  // Tocar en orden: cada toque se numera; al completar, se comprueba el orden entero
  const tocarEnOrden = (k: number) => {
    if (!ev?.orden || !enPregunta || tocados.includes(k)) return
    if (correccion && k !== ev.orden[tocados.length]) return
    const lista = [...tocados, k]
    setTocados(lista)
    if (lista.length < ev.orden.length) return
    if (correccion) {
      setTimeout(() => avanzar(), 900)
      return
    }
    const bien = lista.every((x, j) => x === ev.orden![j])
    const r = registro(bien, lista.map((x) => x + 1).join('-'))
    if (prueba) {
      setTimeout(() => avanzar(r), 450)
      return
    }
    if (bien) {
      premiar()
      setTimeout(() => avanzar(r), 900)
    } else {
      setRegistros((l) => [...l, r])
      setTimeout(corregir, 1200)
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
    const luz = reproduciendo ? [] : !enPregunta && actual ? actual.luz : enPregunta ? ev.luzPregunta : []
    let barra: React.ReactNode
    if (reproduciendo) barra = <span className="text-slate-500">{correccion ? C.correccion : ''} …</span>
    else if (!enPregunta) barra = <>{C.lea} <b className="text-indigo-700">«{actual.texto}»</b></>
    else if (ev.forma === 'hablante') barra = <>{C.lea} <b className="text-indigo-700">«{ev.pregunta}»</b>. {C.respuestaEsperada(ev.esperada ?? '')}. {t.tomaDatos.sinRefuerzo}</>
    else barra = <>{correccion ? C.correccion : C.lea} <b className="text-indigo-700">«{ev.pregunta}»</b>{!correccion && <>. {prueba ? t.tomaDatos.sinRefuerzo : t.tomaDatos.refuerce}</>}</>
    const ordenar = !!ev.orden
    const tocaTarjeta = enPregunta && ev.forma === 'oyente' && ev.tocables.length > 0
    // Rótulo bajo cada imagen al repetir la secuencia: «Antes»/«Después» o su número
    const rotulo = (k: number) => {
      if (!rotular || !ev.secuencia) return null
      const pos = ev.secuencia.indexOf(k)
      return ev.secuencia.length === 2 ? (pos === 0 ? T.antes : T.despues) : `${pos + 1}.º`
    }
    // Huecos de la línea del tiempo (puente): los símbolos de las frases ya dichas
    const huecos: (number | undefined)[] = ev.linea ? Array.from({ length: ev.linea }) : []
    if (ev.linea)
      ev.trozos.forEach((tz, j) => {
        if (j <= trozo || enPregunta) for (const c of tz.coloca ?? []) huecos[c.hueco] = c.item
      })

    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        <div className="flex items-start gap-3 border-b border-slate-200 px-4 py-2 text-sm text-slate-700">
          <span className="whitespace-nowrap pt-0.5 text-xs text-slate-400">{T.etapas[etapa]} · {i + 1}/{ensayos.length}</span>
          <span className="min-w-0 flex-1">{barra}</span>
          {!enPregunta && !reproduciendo && (
            <button className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white" onClick={() => setTrozo((x) => x + 1)}>
              {C.siguiente}
            </button>
          )}
          {salir ? (
            <span className="flex items-center gap-2 text-xs">
              {C.salirAviso}
              <button className="rounded-lg bg-rose-600 px-2 py-1 font-semibold text-white" onClick={() => { setEnsayos(null); setSalir(false); setRep(null) }}>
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

        <div className="flex flex-1 flex-col items-center justify-center gap-6 p-4">
          {reproduciendo ? (
            // La secuencia: una imagen sola en el centro, o en blanco
            <div className="flex h-64 flex-col items-center justify-center gap-2">
              {visible !== null && (
                <>
                  <Tarjeta pantalla={ev.items[visible].pantalla} imagenes={imagenes} />
                  {rotulo(visible) && <span className="text-2xl font-semibold text-indigo-700">{rotulo(visible)}</span>}
                </>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-end justify-center gap-5">
              {ev.items.map((it, k) => {
                const tocable = ordenar ? enPregunta && !tocados.includes(k) && (!correccion || k === ev.orden![tocados.length]) : tocaTarjeta && (correccion ? k === ev.correcta : ev.tocables.includes(k))
                const n = tocados.indexOf(k)
                const borde =
                  marcada?.donde === 'tarjeta' && marcada.k === k
                    ? marcada.bien ? 'border-emerald-500 ring-4 ring-emerald-200' : 'border-rose-500 ring-4 ring-rose-200'
                    : n >= 0 ? 'border-indigo-500' : luz.includes(k) ? 'border-indigo-400 ring-8 ring-indigo-200' : 'border-slate-100'
                return (
                  <div key={k} className="flex flex-col items-center gap-1">
                    <button
                      aria-label={`${k + 1}`}
                      data-ok={process.env.NODE_ENV === 'development' && ((ordenar && enPregunta && ev.orden!.find((x) => !tocados.includes(x)) === k) || (tocaTarjeta && k === ev.correcta)) ? '' : undefined}
                      disabled={!tocable}
                      onClick={() => (ordenar ? tocarEnOrden(k) : responder(k, String(k + 1), 'tarjeta'))}
                      className={`relative rounded-3xl border-4 p-2 transition ${borde} ${tocaTarjeta && ev.tocables.includes(k) && !tocable && !ordenar ? 'opacity-40' : ''}`}
                    >
                      <Tarjeta pantalla={it.pantalla} imagenes={imagenes} />
                      {n >= 0 && <span className="absolute -right-3 -top-3 flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-lg font-bold text-white">{n + 1}</span>}
                    </button>
                    {rotulo(k) && <span className="text-xl font-semibold text-indigo-700">{rotulo(k)}</span>}
                  </div>
                )
              })}
            </div>
          )}

          {/* Línea del tiempo (puente) */}
          {ev.linea && !reproduciendo && (
            <div className="flex items-center gap-3">
              {huecos.map((item, h) => (
                <span key={h} className="flex h-20 w-20 items-center justify-center rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50 text-4xl text-slate-900" style={{ fontFamily: FUENTE_SIMBOLOS }}>
                  {item !== undefined ? (ev.items[item].pantalla as { sim?: string }).sim : ''}
                </span>
              ))}
              <span className="text-2xl text-indigo-300">→</span>
            </div>
          )}

          {enPregunta && ev.forma === 'oyente' && ev.opciones.length > 0 && (
            <div className="flex flex-wrap justify-center gap-3">
              {ev.opciones.map((o, k) => {
                const visibleOp = !correccion || k === ev.correcta
                return (
                  <button
                    key={o}
                    data-ok={process.env.NODE_ENV === 'development' && k === ev.correcta ? '' : undefined}
                    disabled={!visibleOp}
                    onClick={() => responder(k, o, 'opcion')}
                    className={`min-w-36 rounded-2xl border-2 px-6 py-4 text-xl font-semibold transition ${
                      marcada?.donde === 'opcion' && marcada.k === k ? (marcada.bien ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-rose-500 bg-rose-50 text-rose-800') : 'border-slate-300 bg-white text-slate-800'
                    } ${visibleOp ? '' : 'opacity-20'}`}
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
  const m = resultado?.mitades
  return (
    <div className="space-y-4">
      {resultado ? (
        <Panel className="space-y-2 p-5">
          <p className={`text-lg font-semibold ${resultado.superado === false ? 'text-amber-800' : 'text-emerald-800'}`}>
            {resultado.superado === null ? C.guardado : resultado.superado ? C.superado : C.noSuperado}
          </p>
          <p className="text-sm text-slate-600">{C.aciertos(resultado.aciertos, resultado.total)}</p>
          {m && <p className="text-sm text-slate-600">{T.mitades(m[0], m[1], m[2], m[3])}</p>}
          {m && m[0] / m[1] - m[2] / m[3] >= 0.2 && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{T.avisoDespues}</p>}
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
