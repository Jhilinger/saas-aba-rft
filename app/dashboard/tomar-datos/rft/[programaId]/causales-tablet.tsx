'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../../ui'
import { useToast } from '../../../../providers/toast-provider'
import ContenidoEstimulo from '../../../contenido-estimulo'
import { urlImagen, type ImagenesBanco } from './pantalla-tablet'
import { empezarDosCausas, guardarBloqueRft } from './actions'
import { faseEtapaCausal, pasoSetCausal, type EtapaCausal, type TipoSetCausal } from '../../../causales-generada'
import { COLORES, EFECTOS, ensayosCausales, type EnsayoCaus, type ItemCaus } from '../../../causales-ensayos'
import { sonarAcierto, type PreferenciasRefuerzo } from '../../../refuerzo-tablet'
import { useTextos } from '../../../textos/cliente'
import type { Json } from '@/database.types'

// Toma de datos de «Derivar Relaciones Causales» (ver causales-generada.ts). En «lo que hago
// yo», el alumno toca los botones y cada uno produce su efecto en la tableta; con símbolos, el
// terapeuta lee los trozos mientras se iluminan. Al pedir que consiga un efecto, tocar lo
// produce (también en los tests: es el efecto, igual si acierta o falla). En el puente, cada
// frase deja un cable visible entre la causa y su efecto.

type Registro = { correcto: boolean; forma: 'oyente' | 'hablante'; respuesta: string; consigna: string; latenciaMs: number; clave: string; congruente?: boolean }

const ahora = () => Date.now()
const FUENTE_SIMBOLOS = '"Noto Sans Symbols", "Noto Sans Symbols 2", serif'
const MS_PASO = 700
const MS_EFECTO = 1300

// Sonido breve de cada efecto (sin audio, no suena)
let contexto: AudioContext | null = null
function sonarEfecto(efecto: string) {
  const notas: Record<string, number[]> = { campana: [1320, 1760], musica: [523, 659, 784], pajaro: [2200, 2600, 2200] }
  try {
    contexto ??= new AudioContext()
    if (contexto.state === 'suspended') void contexto.resume()
    const t0 = contexto.currentTime
    ;(notas[efecto] ?? [660]).forEach((f, i) => {
      const o = contexto!.createOscillator()
      const v = contexto!.createGain()
      o.type = efecto === 'campana' ? 'triangle' : 'sine'
      o.frequency.value = f
      const inicio = t0 + i * 0.12
      v.gain.setValueAtTime(0.0001, inicio)
      v.gain.exponentialRampToValueAtTime(0.2, inicio + 0.02)
      v.gain.exponentialRampToValueAtTime(0.0001, inicio + (efecto === 'campana' ? 0.5 : 0.18))
      o.connect(v).connect(contexto!.destination)
      o.start(inicio)
      o.stop(inicio + 0.55)
    })
  } catch {
    // Sin audio
  }
}

function Elemento({ item, activo, imagenes, pequeno }: { item: ItemCaus; activo: boolean; imagenes: ImagenesBanco; pequeno?: boolean }) {
  if (item.k === 'boton')
    return (
      <span
        className={`block rounded-full border-8 transition ${pequeno ? 'h-12 w-12 border-4' : 'h-28 w-28'} ${activo ? 'scale-90 border-white' : 'border-white'}`}
        style={{ background: COLORES[item.color], boxShadow: activo ? `0 0 0 6px ${COLORES[item.color]}55` : '0 6px 0 #0002' }}
      />
    )
  if (item.k === 'sim')
    return (
      <span
        className={`flex items-center justify-center rounded-2xl border-2 text-slate-900 transition ${pequeno ? 'h-12 w-12 text-3xl' : 'h-32 w-28 text-7xl'} ${activo ? 'border-amber-400 bg-amber-100 shadow-[0_0_30px_rgba(251,191,36,0.9)]' : 'border-slate-300 bg-slate-50'}`}
        style={{ fontFamily: FUENTE_SIMBOLOS }}
      >
        {item.sim}
      </span>
    )
  if (item.k === 'img')
    return (
      <span className="flex h-48 w-48 items-center justify-center">
        <ContenidoEstimulo estimulo={{ img: item.img }} lado="11rem" urlImagen={(c) => urlImagen(imagenes, c, 'entrenamiento', 0)} />
      </span>
    )
  const ef = EFECTOS[item.efecto]
  // En los cables del puente, el efecto quieto
  if (pequeno) return <span className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white text-3xl">{ef.e2 ?? ef.e}</span>
  const estilo: React.CSSProperties = { transition: 'all 500ms ease' }
  if (ef.modo === 'brilla') Object.assign(estilo, activo ? { filter: 'drop-shadow(0 0 18px #facc15)', opacity: 1 } : { filter: 'grayscale(1)', opacity: 0.45 })
  if (ef.modo === 'aparece' || ef.modo === 'cambia') Object.assign(estilo, activo ? { opacity: 1, transform: 'scale(1.15)' } : { opacity: ef.modo === 'aparece' ? 0.12 : 0.6, transform: 'scale(0.85)' })
  if (ef.modo === 'sube') Object.assign(estilo, { transform: activo ? 'translateY(-36px)' : 'translateY(10px)' })
  if (ef.modo === 'mueve') Object.assign(estilo, { transform: activo ? 'translateX(16px)' : 'translateX(-16px)' })
  if (ef.modo === 'vibra') Object.assign(estilo, { opacity: activo ? 1 : 0.55, transform: activo ? 'scale(1.15)' : 'scale(0.9)' })
  return (
    <span className={`flex items-center justify-center overflow-visible rounded-2xl border-2 border-dashed border-slate-200 bg-white ${pequeno ? 'h-12 w-12 text-3xl' : 'h-32 w-32 text-7xl'}`}>
      <span className={ef.modo === 'vibra' && activo ? 'animate-bounce' : ''} style={estilo}>
        {ef.modo === 'cambia' && activo ? ef.e2 : ef.e}
      </span>
    </span>
  )
}

export default function CausalesTablet({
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
  puedeDos,
  dosHecha,
}: {
  programaAlumnoId: string
  alumnoId: string
  grupo: string | null
  etapa: EtapaCausal | null
  tipo: TipoSetCausal | null
  nombreSet: string
  titulo: string
  claseId: string | null
  sims: string[]
  imagenes: ImagenesBanco
  refuerzo: PreferenciasRefuerzo
  terminado: boolean
  puedeDos: boolean
  dosHecha: boolean
}) {
  const t = useTextos()
  const T = t.causales
  const C = t.comparacion
  const router = useRouter()
  const toast = useToast()
  const [ensayos, setEnsayos] = useState<EnsayoCaus[] | null>(null)
  const [i, setI] = useState(0)
  const [trozo, setTrozo] = useState(0)
  const [registros, setRegistros] = useState<Registro[]>([])
  const [marcada, setMarcada] = useState<{ k: number; bien: boolean; donde: 'opcion' | 'tarjeta' } | null>(null)
  const [correccion, setCorreccion] = useState(false)
  const [activos, setActivos] = useState<number[]>([])
  const [ocupado, setOcupado] = useState(false)
  const [estrellas, setEstrellas] = useState(0)
  const [resultado, setResultado] = useState<{ aciertos: number; total: number; superado: boolean | null; mitades: [number, number, number, number] | null } | null>(null)
  const [salir, setSalir] = useState(false)
  const [pendiente, startTransition] = useTransition()
  const inicioEnsayo = useRef(0)
  const inicioBloque = useRef(0)
  const temporizadores = useRef<ReturnType<typeof setTimeout>[]>([])
  const paso = tipo ? pasoSetCausal(tipo) : null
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
        <p className="text-emerald-800">{T.terminado}{dosHecha ? ` ${T.dosHecha}` : ''}</p>
        {puedeDos && (
          <>
            <p className="text-slate-600">{T.dosOferta}</p>
            <Button
              disabled={pendiente}
              onClick={() =>
                startTransition(async () => {
                  const r = await empezarDosCausas(programaAlumnoId)
                  if (r.error) toast(r.error, 'error')
                  else router.refresh()
                })
              }
            >
              {T.empezarDos}
            </Button>
          </>
        )}
      </Panel>
    )
  const fase = etapa ? faseEtapaCausal(etapa) : null
  if (!grupo || !etapa || !tipo || !paso || !claseId || (fase !== 'clave' && sims.length < 3)) return <Panel className="p-5 text-sm text-slate-600">{C.sinGrupo}</Panel>

  const despues = (ms: number, f: () => void) => {
    temporizadores.current.push(setTimeout(f, ms))
  }
  const limpiar = () => {
    temporizadores.current.forEach(clearTimeout)
    temporizadores.current = []
    setActivos([])
    setOcupado(false)
  }

  // Dispara una cadena (cada elemento se activa tras el anterior) y al acabar se apaga todo
  const disparar = (lista: EnsayoCaus, cadena: number[], luego?: () => void) => {
    setOcupado(true)
    cadena.forEach((k, j) =>
      despues(j * MS_PASO, () => {
        setActivos((a) => [...a, k])
        const it = lista.items[k]
        if (it.k === 'efecto') sonarEfecto(it.efecto)
      })
    )
    const dura = (cadena.length - 1) * MS_PASO + MS_EFECTO
    despues(dura, () => {
      setActivos([])
      setOcupado(false)
      luego?.()
    })
    return dura
  }

  const empezar = () => {
    limpiar()
    setRegistros([])
    setI(0)
    setTrozo(0)
    setCorreccion(false)
    setMarcada(null)
    inicioBloque.current = ahora()
    setEstrellas(0)
    setResultado(null)
    setEnsayos(ensayosCausales(etapa, tipo, sims, T))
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
        ev?.tocables.length || 2,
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
          generado: { causales: `${etapa} ${tipo}`, clave: r.clave, congruente: r.congruente ?? null } as Json,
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
      // Aciertos por mitades: causa primero y efecto primero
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
    congruente: ev!.congruente,
  })

  // Error en la enseñanza: se repite lo dicho o lo hecho y queda solo la respuesta correcta
  const corregir = () => {
    setMarcada(null)
    setCorreccion(true)
    setTrozo(0)
  }

  // En «Toca este», tocar el botón dispara su efecto y pasa al trozo siguiente
  const tocarTrozo = (k: number) => {
    const tz = ev?.trozos[trozo]
    if (!ev || !tz || tz.toca !== k || ocupado) return
    disparar(ev, [k, ...(tz.dispara ?? [])], () => setTrozo((x) => x + 1))
  }

  const responder = (k: number, texto: string, donde: 'opcion' | 'tarjeta') => {
    if (!ev || !enPregunta || marcada || ocupado) return
    const bien = donde === 'tarjeta' ? k === ev.correcta : k === ev.correctaOpcion
    if (correccion && !bien) return
    // Transformación: tocar produce el efecto de lo tocado
    const cadena = donde === 'tarjeta' ? ev.cadenas?.[k] : undefined
    const espera = cadena ? disparar(ev, cadena) + 300 : 0
    if (correccion) {
      setMarcada({ k, bien: true, donde })
      despues(espera + 900, () => avanzar())
      return
    }
    const r = registro(bien, texto)
    if (prueba) {
      setMarcada({ k, bien: true, donde })
      despues(espera + 450, () => avanzar(r))
      return
    }
    setMarcada({ k, bien, donde })
    if (bien) {
      premiar()
      despues(espera + 900, () => avanzar(r))
    } else {
      setRegistros((l) => [...l, r])
      despues(espera + 900, corregir)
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
    const luz = !enPregunta && actual ? actual.luz : enPregunta ? ev.luzPregunta : []
    let barra: React.ReactNode
    if (!enPregunta) barra = <>{correccion ? `${C.correccion} ` : ''}{C.lea} <b className="text-indigo-700">«{actual.texto}»</b></>
    else if (ev.forma === 'hablante') barra = <>{C.lea} <b className="text-indigo-700">«{ev.pregunta}»</b>. {C.respuestaEsperada(ev.esperada ?? '')}. {t.tomaDatos.sinRefuerzo}</>
    else barra = <>{correccion ? C.correccion : C.lea} <b className="text-indigo-700">«{ev.pregunta}»</b>{!correccion && <>. {prueba ? t.tomaDatos.sinRefuerzo : t.tomaDatos.refuerce}</>}</>
    const tocaTarjeta = enPregunta && ev.forma === 'oyente' && ev.tocables.length > 0
    // Cables del puente: los de las frases ya dichas
    const cables = ev.puente ? ev.trozos.filter((tz, j) => tz.cable && (j < trozo || enPregunta)).map((tz) => tz.cable!) : []
    const filas = [ev.items.map((it, k) => ({ it, k })).filter(({ it, k }) => k !== ev.muestra && it.k !== 'efecto' && !(ev.muestra !== undefined)), ev.items.map((it, k) => ({ it, k })).filter(({ it, k }) => k !== ev.muestra && (it.k === 'efecto' || ev.muestra !== undefined))]

    const tarjeta = ({ it, k }: { it: ItemCaus; k: number }) => {
      const esTrozo = !enPregunta && actual?.toca === k
      const tocable = esTrozo ? !ocupado : tocaTarjeta && !ocupado && (correccion ? k === ev.correcta : ev.tocables.includes(k))
      const borde =
        marcada?.donde === 'tarjeta' && marcada.k === k
          ? marcada.bien ? 'border-emerald-500 ring-4 ring-emerald-200' : 'border-rose-500 ring-4 ring-rose-200'
          : luz.includes(k) ? 'border-indigo-400 ring-8 ring-indigo-200' : 'border-transparent'
      const atenuada = tocaTarjeta && ev.tocables.includes(k) && !tocable && !marcada
      return (
        <button
          key={k}
          aria-label={`${k + 1}`}
          data-ok={process.env.NODE_ENV === 'development' && (esTrozo || (tocaTarjeta && k === ev.correcta)) ? '' : undefined}
          disabled={!tocable}
          onClick={() => (esTrozo ? tocarTrozo(k) : responder(k, String(k + 1), 'tarjeta'))}
          className={`rounded-3xl border-4 p-2 transition ${borde} ${atenuada ? 'opacity-40' : ''}`}
        >
          <Elemento item={it} activo={activos.includes(k)} imagenes={imagenes} />
        </button>
      )
    }

    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        <div className="flex items-start gap-3 border-b border-slate-200 px-4 py-2 text-sm text-slate-700">
          <span className="whitespace-nowrap pt-0.5 text-xs text-slate-400">{T.etapas[etapa]} · {i + 1}/{ensayos.length}</span>
          <span className="min-w-0 flex-1">{barra}</span>
          {!enPregunta && actual?.toca === undefined && (
            <button className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white" onClick={() => setTrozo((x) => x + 1)}>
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

        <div className="flex flex-1 flex-col items-center justify-center gap-8 p-4">
          {ev.muestra !== undefined && (
            <div className="rounded-3xl border-4 border-slate-200 p-2">
              <Elemento item={ev.items[ev.muestra]} activo={false} imagenes={imagenes} />
            </div>
          )}
          {filas.map((fila, f) => fila.length > 0 && <div key={f} className="flex flex-wrap items-center justify-center gap-6">{fila.map(tarjeta)}</div>)}

          {/* Puente: la máquina con un cable entre cada causa y su efecto */}
          {cables.length > 0 && (
            <div className="flex flex-wrap justify-center gap-4 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 p-3">
              {cables.map(([a, b], j) => (
                <span key={j} className="flex items-center gap-1">
                  <Elemento item={ev.items[a]} activo={false} imagenes={imagenes} pequeno />
                  <span className="h-1 w-10 rounded bg-indigo-400" />
                  <span className="text-indigo-400">▶</span>
                  <Elemento item={ev.items[b]} activo={false} imagenes={imagenes} pequeno />
                </span>
              ))}
            </div>
          )}

          {enPregunta && ev.forma === 'oyente' && ev.opciones.length > 0 && (
            <div className="flex flex-wrap justify-center gap-3">
              {ev.opciones.map((o, k) => {
                const visibleOp = !correccion || k === ev.correctaOpcion
                return (
                  <button
                    key={o}
                    data-ok={process.env.NODE_ENV === 'development' && k === ev.correctaOpcion ? '' : undefined}
                    disabled={!visibleOp || ocupado}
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
          {m && m[0] / m[1] - m[2] / m[3] >= 0.2 && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{T.avisoEfecto}</p>}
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
