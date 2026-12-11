'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../../ui'
import { useToast } from '../../../../providers/toast-provider'
import ContenidoEstimulo from '../../../contenido-estimulo'
import type { EstimuloPantalla } from '../../../estimulo-pantalla'
import { urlImagen, type ImagenesBanco } from './pantalla-tablet'
import { empezarRedCuatro, guardarBloqueRft } from './actions'
import { faseEtapaEspacial, pasoSetEspacial, type EtapaEspacial, type TipoSetEspacial } from '../../../espaciales-generada'
import { ensayosEspaciales, type EnsayoEsp } from '../../../espaciales-ensayos'
import { sonarAcierto, type PreferenciasRefuerzo } from '../../../refuerzo-tablet'
import { useTextos } from '../../../textos/cliente'
import type { Json } from '@/database.types'

// Toma de datos de «Derivar Relaciones Espaciales» (ver espaciales-generada.ts). Si hay
// relación que decir, el terapeuta lee el trozo de arriba mientras la tableta ilumina el
// símbolo que nombra y pulsa «Siguiente»; en la pregunta, el alumno toca una escena, una
// respuesta, un símbolo o una casilla de la cuadrícula. En el puente, la cuadrícula se ve y
// cada símbolo aparece en su casilla al decir la frase (la ayuda de May et al., 2017).

type Registro = { correcto: boolean; forma: 'oyente' | 'hablante'; respuesta: string; consigna: string; latenciaMs: number; clave: string }

const ahora = () => Date.now()
const FUENTE_SIMBOLOS = '"Noto Sans Symbols", "Noto Sans Symbols 2", serif'

function Tarjeta({ pantalla, imagenes, pequena = false }: { pantalla: EstimuloPantalla; imagenes: ImagenesBanco; pequena?: boolean }) {
  if ('sim' in pantalla)
    return (
      <span
        className={`flex items-center justify-center rounded-2xl border-2 border-slate-300 bg-slate-50 text-slate-900 ${pequena ? 'h-24 w-24 text-5xl' : 'h-40 w-36 text-7xl'}`}
        style={{ fontFamily: FUENTE_SIMBOLOS }}
      >
        {pantalla.sim}
      </span>
    )
  return (
    <span className="flex h-60 w-72 items-center justify-center">
      <ContenidoEstimulo estimulo={pantalla} lado="15rem" urlImagen={(c) => urlImagen(imagenes, c, 'entrenamiento', 0)} />
    </span>
  )
}

export default function EspacialesTablet({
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
  puedeCuatro,
  cuatroHecha,
}: {
  programaAlumnoId: string
  alumnoId: string
  grupo: string | null
  etapa: EtapaEspacial | null
  tipo: TipoSetEspacial | null
  nombreSet: string
  titulo: string
  claseId: string | null
  sims: string[]
  imagenes: ImagenesBanco
  refuerzo: PreferenciasRefuerzo
  terminado: boolean
  puedeCuatro: boolean
  cuatroHecha: boolean
}) {
  const t = useTextos()
  const T = t.espaciales
  const C = t.comparacion
  const router = useRouter()
  const toast = useToast()
  const [ensayos, setEnsayos] = useState<EnsayoEsp[] | null>(null)
  const [i, setI] = useState(0)
  const [trozo, setTrozo] = useState(0)
  const [registros, setRegistros] = useState<Registro[]>([])
  const [marcada, setMarcada] = useState<{ k: number; bien: boolean; donde: 'opcion' | 'tarjeta' | 'casilla' } | null>(null)
  const [correccion, setCorreccion] = useState(false)
  const [estrellas, setEstrellas] = useState(0)
  const [resultado, setResultado] = useState<{ aciertos: number; total: number; superado: boolean | null } | null>(null)
  const [salir, setSalir] = useState(false)
  const [pendiente, startTransition] = useTransition()
  const inicioEnsayo = useRef(0)
  const inicioBloque = useRef(0)
  const paso = tipo ? pasoSetEspacial(tipo) : null
  const prueba = !!paso?.test
  const ev = ensayos?.[i]
  const enPregunta = !!ev && trozo >= ev.trozos.length

  useEffect(() => {
    if (enPregunta) inicioEnsayo.current = ahora()
  }, [enPregunta, i])

  if (terminado)
    return (
      <Panel className="space-y-3 p-5 text-sm">
        <p className="text-emerald-800">{T.terminado}{cuatroHecha ? ` ${T.cuatroHecha}` : ''}</p>
        {puedeCuatro && (
          <>
            <p className="text-slate-600">{T.cuatroOferta}</p>
            <Button
              disabled={pendiente}
              onClick={() =>
                startTransition(async () => {
                  const r = await empezarRedCuatro(programaAlumnoId)
                  if (r.error) toast(r.error, 'error')
                  else router.refresh()
                })
              }
            >
              {T.empezarCuatro}
            </Button>
          </>
        )}
      </Panel>
    )
  const fase = etapa ? faseEtapaEspacial(etapa) : null
  if (!grupo || !etapa || !tipo || !paso || !claseId || (fase !== 'clave' && sims.length < 4)) return <Panel className="p-5 text-sm text-slate-600">{C.sinGrupo}</Panel>

  const empezar = () => {
    setRegistros([])
    setI(0)
    setTrozo(0)
    inicioBloque.current = ahora()
    setEstrellas(0)
    setResultado(null)
    setEnsayos(ensayosEspaciales(etapa, tipo, sims, T))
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
          generado: { espaciales: `${etapa} ${tipo}`, clave: r.clave } as Json,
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

  const responder = (k: number, texto: string, donde: 'opcion' | 'tarjeta' | 'casilla') => {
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

  const colorMarca = (bien: boolean) => (bien ? 'border-emerald-500 ring-4 ring-emerald-200' : 'border-rose-500 ring-4 ring-rose-200')

  // ----- Pantalla de la tableta -----
  if (ensayos && ev) {
    const actual = ev.trozos[trozo]
    const luz = !enPregunta && actual ? actual.luz : enPregunta ? ev.luzPregunta : []
    let barra: React.ReactNode
    if (!enPregunta) barra = <>{C.lea} <b className="text-indigo-700">«{actual.texto}»</b></>
    else if (ev.forma === 'hablante') barra = <>{C.lea} <b className="text-indigo-700">«{ev.pregunta}»</b>. {C.respuestaEsperada(ev.esperada ?? '')}. {t.tomaDatos.sinRefuerzo}</>
    else barra = <>{correccion ? C.correccion : C.lea} <b className="text-indigo-700">«{ev.pregunta}»</b>{!correccion && <>. {prueba ? t.tomaDatos.sinRefuerzo : t.tomaDatos.refuerce}</>}</>
    const tocaTarjeta = enPregunta && ev.forma === 'oyente' && ev.tocables.length > 0
    const cuad = ev.cuadricula
    // Casillas ocupadas: las fijas y, en el puente, las de las frases ya dichas
    const ocupadas = new Map<number, number>()
    if (cuad) {
      for (const f of cuad.fijos) ocupadas.set(f.celda, f.item)
      ev.trozos.forEach((tz, j) => {
        if (j <= trozo || enPregunta) for (const c of tz.coloca ?? []) ocupadas.set(c.celda, c.item)
      })
    }
    const responderCasilla = enPregunta && ev.forma === 'oyente' && !!cuad?.responder
    const conSimbolos = ev.items.some((it) => 'sim' in it.pantalla)

    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        <div className="flex items-start gap-3 border-b border-slate-200 px-4 py-2 text-sm text-slate-700">
          <span className="whitespace-nowrap pt-0.5 text-xs text-slate-400">{T.etapas[etapa]} · {i + 1}/{ensayos.length}</span>
          <span className="min-w-0 flex-1">{barra}</span>
          {!enPregunta && (
            <button className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white" onClick={() => setTrozo((x) => x + 1)}>
              {C.siguiente}
            </button>
          )}
          {salir ? (
            <span className="flex items-center gap-2 text-xs">
              {C.salirAviso}
              <button className="rounded-lg bg-rose-600 px-2 py-1 font-semibold text-white" onClick={() => { setEnsayos(null); setSalir(false) }}>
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
          <div className="flex flex-wrap items-center justify-center gap-8">
            {/* Escenas o símbolos */}
            <div className="flex flex-wrap items-end justify-center gap-5">
              {ev.items.map((it, k) => {
                const tocable = tocaTarjeta && (correccion ? k === ev.correcta : ev.tocables.includes(k))
                const borde =
                  marcada?.donde === 'tarjeta' && marcada.k === k ? colorMarca(marcada.bien) : luz.includes(k) ? 'border-indigo-400 ring-8 ring-indigo-200' : 'border-slate-100'
                return (
                  <button
                    key={k}
                    aria-label={`${k + 1}`}
                    data-ok={process.env.NODE_ENV === 'development' && tocaTarjeta && k === ev.correcta ? '' : undefined}
                    disabled={!tocable}
                    onClick={() => responder(k, String(k + 1), 'tarjeta')}
                    className={`rounded-3xl border-4 p-2 transition ${borde} ${tocaTarjeta && ev.tocables.includes(k) && !tocable ? 'opacity-40' : ''}`}
                  >
                    <Tarjeta pantalla={it.pantalla} imagenes={imagenes} pequena={conSimbolos && ev.items.length > 3} />
                  </button>
                )
              })}
            </div>

            {/* Cuadrícula de 3 × 3 */}
            {cuad?.visible && (
              <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-100 p-2">
                {Array.from({ length: 9 }, (_, c) => {
                  const item = ocupadas.get(c)
                  // Al tocar la casilla correcta, el símbolo queda colocado en ella
                  const colocado = marcada?.donde === 'casilla' && marcada.k === c && marcada.bien ? ev.luzPregunta[0] : undefined
                  const s = item !== undefined ? (ev.items[item]?.pantalla as { sim?: string }).sim : colocado !== undefined ? (ev.items[colocado]?.pantalla as { sim?: string }).sim : null
                  const tocable = responderCasilla && item === undefined && (!correccion || c === ev.correcta)
                  const marca = marcada?.donde === 'casilla' && marcada.k === c ? colorMarca(marcada.bien) : 'border-slate-200'
                  return (
                    <button
                      key={c}
                      aria-label={`casilla ${c + 1}`}
                      data-ok={process.env.NODE_ENV === 'development' && responderCasilla && c === ev.correcta ? '' : undefined}
                      disabled={!tocable}
                      onClick={() => responder(c, `casilla ${c + 1}`, 'casilla')}
                      className={`flex h-20 w-20 items-center justify-center rounded-xl border-2 bg-white text-4xl text-slate-900 transition ${marca} ${
                        item !== undefined && luz.includes(item) ? 'ring-4 ring-indigo-200' : ''
                      } ${responderCasilla && correccion && c !== ev.correcta && item === undefined ? 'opacity-30' : ''}`}
                      style={{ fontFamily: FUENTE_SIMBOLOS }}
                    >
                      {s}
                    </button>
                  )
                })}
              </div>
            )}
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
                    onClick={() => responder(k, o, 'opcion')}
                    className={`min-w-36 rounded-2xl border-2 px-6 py-4 text-xl font-semibold transition ${
                      marcada?.donde === 'opcion' && marcada.k === k ? (marcada.bien ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-rose-500 bg-rose-50 text-rose-800') : 'border-slate-300 bg-white text-slate-800'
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
