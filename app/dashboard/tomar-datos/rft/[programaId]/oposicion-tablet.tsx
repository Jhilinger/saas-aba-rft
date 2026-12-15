'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../../ui'
import { useToast } from '../../../../providers/toast-provider'
import ContenidoEstimulo from '../../../contenido-estimulo'
import { parsearEstimuloPantalla } from '../../../estimulo-pantalla'
import { urlImagen, type ImagenesBanco } from './pantalla-tablet'
import { cambiarConocidoOposicion, guardarBloqueRft } from './actions'
import { derivada, esPuente, type PasoOposicion, type Relacion, type RolOposicion } from '../../../oposicion-generada'
import { sonarAcierto, type PreferenciasRefuerzo } from '../../../refuerzo-tablet'
import { useTextos } from '../../../textos/cliente'
import type { Json } from '@/database.types'

// Toma de datos de «Derivar Relaciones de Oposición» en la tableta (ver oposicion-generada.ts).
// Un bloque por paso del grupo: la tableta arma los ensayos según el tipo de paso.

export type EstimuloOpo = { id: string | null; nombre: string; concepto_imagen: string | null; pantalla: Json | null }
export type ClaseOpo = {
  claseId: string
  A: EstimuloOpo
  B: EstimuloOpo | null
  C: EstimuloOpo | null
  // El otro polo del conocido (imagen del banco; no es estímulo de la clase)
  opuestoA: EstimuloOpo
  relaciones: { ab: Relacion; bc: Relacion }
  // Preguntas de transformación del polo del conocido y del polo contrario
  preguntas: { polo: string[]; opuesto: string[] }
}

type Ensayo = {
  forma: 'oyente' | 'hablante'
  consigna: string
  muestra: EstimuloOpo | null
  // Hablante: la pareja que se ve («¿Son iguales o contrarios?») y lo que debe decir
  pareja?: EstimuloOpo
  esperada?: string
  opciones: EstimuloOpo[]
  correcta: EstimuloOpo
  claseId: string
  origenId: string | null
  destinoId: string | null
}

const ahora = () => Date.now()
function barajar<T>(lista: T[]): T[] {
  const c = [...lista]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}
// «n» rondas por las clases, barajadas y sin repetir clase seguida
function rondas<T>(clases: T[], n: number): T[] {
  let orden: T[] = []
  for (let k = 0; k < n; k++) {
    let r = barajar(clases)
    if (orden.length && r[0] === orden.at(-1) && r.length > 1) r = [r[1], r[0], ...r.slice(2)]
    orden = [...orden, ...r]
  }
  return orden
}

// Ensayos de un bloque: 12 en la enseñanza y 6 en los tests (la clave: 4 por par)
function construirEnsayos(rol: RolOposicion, paso: PasoOposicion, clases: ClaseOpo[], c: { contrario: string; igual: string; hablante: string; iguales: string; contrarios: string }): Ensayo[] {
  const rel = (x: Relacion) => (x === 'contrario' ? c.contrario : c.igual)
  const en = (k: ClaseOpo, pos: string) => (pos === 'A' ? k.A : pos === 'B' ? k.B! : k.C!)
  const otrosA = (k: ClaseOpo) => clases.filter((x) => x !== k).map((x) => x.A)
  const n = paso.test ? 2 : 4

  if (paso.tipo === 'clave') {
    // Por par: «igual», «contrario» con cada polo de muestra y un ensayo de hablante
    const lista: Ensayo[] = clases.flatMap((k) => {
      const x = k.A
      const y = k.B!
      const distractor = barajar(otrosA(k))[0]
      const oy = (muestra: EstimuloOpo, consigna: string, correcta: EstimuloOpo, otra: EstimuloOpo): Ensayo => ({
        forma: 'oyente',
        consigna,
        muestra,
        opciones: barajar([correcta, otra, distractor]),
        correcta,
        claseId: k.claseId,
        origenId: muestra.id,
        destinoId: correcta.id,
      })
      const mismo = Math.random() < 0.5
      return [
        oy(x, c.igual, x, y),
        oy(x, c.contrario, y, x),
        oy(y, c.contrario, x, y),
        { forma: 'hablante', consigna: c.hablante, muestra: x, pareja: mismo ? x : y, esperada: mismo ? c.iguales : c.contrarios, opciones: [], correcta: mismo ? x : y, claseId: k.claseId, origenId: x.id, destinoId: (mismo ? x : y).id },
      ]
    })
    return barajar(lista)
  }

  if (paso.tipo === 'transformacion') {
    // Pregunta del polo del estímulo de destino (B o C), entre los B o C de las tres clases
    const destino = paso.destino
    const indice = rol === 'vínculo nuevo' ? 0 : rol === 'red nueva' ? 1 : 2
    return rondas(clases, n).map((k) => {
      const r = destino === 'B' ? k.relaciones.ab : derivada(k.relaciones.ab, k.relaciones.bc)
      const preguntas = r === 'contrario' ? k.preguntas.opuesto : k.preguntas.polo
      const correcta = en(k, destino)
      return {
        forma: 'oyente',
        consigna: preguntas[indice] ?? preguntas[0],
        muestra: null,
        opciones: barajar(clases.map((x) => en(x, destino))),
        correcta,
        claseId: k.claseId,
        origenId: k.A.id,
        destinoId: correcta.id,
      }
    })
  }

  if (paso.tipo === 'combinatorio') {
    // Muestra C; «contrario» e «igual» alternados; opciones: A, su contrario y otro conocido
    return rondas(clases, n).map((k, i) => {
      const clave: Relacion = i % 2 === 0 ? 'contrario' : 'igual'
      const d = derivada(k.relaciones.ab, k.relaciones.bc)
      const correcta = clave === d ? k.A : k.opuestoA
      return {
        forma: 'oyente',
        consigna: rel(clave),
        muestra: k.C!,
        opciones: barajar([k.A, k.opuestoA, barajar(otrosA(k))[0]]),
        correcta,
        claseId: k.claseId,
        origenId: k.C!.id,
        destinoId: correcta.id,
      }
    })
  }

  // Relación entre dos posiciones con su clave
  const { origen, destino } = paso
  return rondas(clases, n).map((k) => {
    const par = [origen, destino].sort().join('')
    const r = par === 'AB' ? k.relaciones.ab : k.relaciones.bc
    const correcta = en(k, destino)
    // Hacia el conocido: él, su otro polo (confusor) y otro conocido; si no, los de la misma posición
    const opciones = destino === 'A' ? [k.A, k.opuestoA, barajar(otrosA(k))[0]] : clases.map((x) => en(x, destino))
    return {
      forma: 'oyente',
      consigna: rel(r),
      muestra: en(k, origen),
      opciones: barajar(opciones),
      correcta,
      claseId: k.claseId,
      origenId: en(k, origen).id,
      destinoId: correcta.id,
    }
  })
}

// Comprobación al empezar un grupo nuevo de vínculo o de redes: por cada conocido, las
// preguntas de función que se harán en la transformación, de su polo y del contrario, entre
// el conocido, su contrario y otro conocido. Sin corregir ni reforzar (decidido 2026-12-10)
function construirComprobacion(rol: RolOposicion, clases: ClaseOpo[]): Ensayo[] {
  const indice = rol === 'vínculo nuevo' ? 0 : 1
  const lista = clases.flatMap((k) => {
    const otro = barajar(clases.filter((x) => x !== k))[0].A
    const ensayo = (pregunta: string, correcta: EstimuloOpo): Ensayo => ({
      forma: 'oyente',
      consigna: pregunta,
      muestra: null,
      opciones: barajar([k.A, k.opuestoA, otro]),
      correcta,
      claseId: k.claseId,
      origenId: null,
      destinoId: null,
    })
    return [ensayo(k.preguntas.opuesto[indice] ?? k.preguntas.opuesto[0], k.opuestoA), ensayo(k.preguntas.polo[indice] ?? k.preguntas.polo[0], k.A)]
  })
  return barajar(lista)
}

// Símbolo con la foto de su polo (escalones del puente): se puede dar la vuelta
const conPolo = (e: EstimuloOpo | null | undefined) => !!e && !!e.pantalla && !!e.concepto_imagen

function Imagen({ e, imagenes, lado, vuelta = false }: { e: EstimuloOpo; imagenes: ImagenesBanco; lado: string; vuelta?: boolean }) {
  const pantalla = parsearEstimuloPantalla(e.pantalla)
  const url = (c: string) => urlImagen(imagenes, c, 'entrenamiento', 0)
  // Vuelta de la tarjeta: el símbolo enseña la foto de su polo
  if (vuelta && conPolo(e)) {
    const foto = url(e.concepto_imagen!)
    // eslint-disable-next-line @next/next/no-img-element
    if (foto) return <img src={foto} alt="" className="opo-vuelta h-full w-full object-contain" />
  }
  if (pantalla) return <ContenidoEstimulo estimulo={pantalla} lado={lado} urlImagen={url} />
  const src = e.concepto_imagen ? url(e.concepto_imagen) : null
  // eslint-disable-next-line @next/next/no-img-element
  if (src) return <img src={src} alt="" className="h-full w-full object-contain" />
  return <span className="px-2 text-center text-lg font-semibold text-slate-600">{e.nombre}</span>
}

type Registro = { forma: 'oyente' | 'hablante'; claseId: string; origen: string | null; destino: string | null; correcto: boolean; latenciaMs: number; respuesta: string; consigna: string }

export default function OposicionTablet({
  programaAlumnoId,
  alumnoId,
  grupo,
  rol,
  paso,
  nombrePaso,
  titulo,
  clases,
  imagenes,
  refuerzo,
  terminado,
  comprobar = false,
}: {
  // Grupo nuevo sin datos: antes de enseñar, comprobar que conoce los estímulos
  comprobar?: boolean
  programaAlumnoId: string
  alumnoId: string
  grupo: string | null
  rol: RolOposicion | null
  paso: PasoOposicion | null
  nombrePaso: string
  titulo: string
  clases: ClaseOpo[]
  imagenes: ImagenesBanco
  refuerzo: PreferenciasRefuerzo
  terminado: boolean
}) {
  const t = useTextos()
  const T = t.oposicion
  const router = useRouter()
  const toast = useToast()
  const [ensayos, setEnsayos] = useState<Ensayo[] | null>(null)
  const [i, setI] = useState(0)
  const [registros, setRegistros] = useState<Registro[]>([])
  const [marcada, setMarcada] = useState<{ k: number; bien: boolean } | null>(null)
  const [correccion, setCorreccion] = useState(false)
  // Puente: los símbolos dados la vuelta tras la respuesta
  const [vuelta, setVuelta] = useState(false)
  const [estrellas, setEstrellas] = useState(0)
  const [resultado, setResultado] = useState<{ aciertos: number; total: number; superado: boolean | null } | null>(null)
  const [salir, setSalir] = useState(false)
  const [pendiente, startTransition] = useTransition()
  const inicioEnsayo = useRef(0)
  const inicioBloque = useRef(0)
  // Comprobación de los conocidos (no se guarda): en curso, superada y aviso tras cambiar pares
  const [comprobando, setComprobando] = useState(false)
  const [comprobado, setComprobado] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const prueba = !!paso?.test || comprobando
  const ev = ensayos?.[i]

  useEffect(() => {
    inicioEnsayo.current = ahora()
  }, [i, ensayos])

  if (terminado) return <Panel className="p-5 text-sm text-emerald-800">{T.terminado}</Panel>
  if (!grupo || !rol || !paso || clases.length < 3) return <Panel className="p-5 text-sm text-slate-600">{T.sinGrupo}</Panel>

  const empezar = () => {
    setAviso(null)
    if (comprobar && !comprobado) {
      setComprobando(true)
      setRegistros([])
      setI(0)
      setEnsayos(construirComprobacion(rol, clases))
      return
    }
    setComprobando(false)
    inicioBloque.current = ahora()
    setRegistros([])
    setEstrellas(0)
    setResultado(null)
    setI(0)
    setEnsayos(construirEnsayos(rol, paso, clases, { ...T.consignas, iguales: T.iguales, contrarios: T.contrarios }))
  }

  const terminar = (lista: Registro[]) => {
    if (comprobando) {
      // Los conocidos con algún fallo se cambian por otro par y se vuelve a comprobar
      const fallados = [...new Set(lista.filter((r) => !r.correcto).map((r) => r.claseId))]
      setEnsayos(null)
      setComprobando(false)
      if (!fallados.length) {
        setComprobado(true)
        setAviso(T.comprobadoBien)
        return
      }
      startTransition(async () => {
        const nuevos: string[] = []
        for (const id of fallados) {
          const r = await cambiarConocidoOposicion(programaAlumnoId, id)
          if (r.error) return toast(r.error, 'error')
          if (r.nuevo) nuevos.push(r.nuevo.toLowerCase())
        }
        setAviso(T.cambiados(nuevos))
        router.refresh()
      })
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
        3,
        lista.map((r) => ({
          claseId: r.claseId,
          estimuloOrigenId: r.origen,
          estimuloDestinoId: r.destino,
          correcto: r.correcto,
          ayuda: 'independiente',
          latenciaMs: r.latenciaMs,
          respuesta: r.respuesta,
          pregunta: r.consigna,
          forma: r.forma,
          generado: { oposicion: rol } as Json,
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
      setResultado({ aciertos: lista.filter((r) => r.correcto).length, total: lista.length, superado: prueba ? !!res.dominadoAhora : null })
      setEnsayos(null)
    })
  }

  const avanzar = (nuevo?: Registro) => {
    const lista = nuevo ? [...registros, nuevo] : registros
    if (nuevo) setRegistros(lista)
    setMarcada(null)
    setCorreccion(false)
    setVuelta(false)
    if (ensayos && i + 1 < ensayos.length) setI(i + 1)
    else terminar(lista)
  }

  const premiar = () => {
    if (prueba) return
    if (refuerzo.fichas) setEstrellas((e) => e + 1)
    if (refuerzo.sonido) sonarAcierto()
  }

  const registro = (correcto: boolean, respuesta: string): Registro => ({
    forma: ev!.forma,
    claseId: ev!.claseId,
    origen: ev!.origenId,
    destino: ev!.destinoId,
    correcto,
    latenciaMs: ahora() - inicioEnsayo.current,
    respuesta,
    consigna: ev!.consigna,
  })

  // Puente con símbolos: tras la respuesta correcta (o la corrección), los símbolos se dan
  // la vuelta y enseñan su foto un momento antes de seguir
  const darVuelta = !prueba && esPuente(rol) && !!ev && [ev.muestra, ...ev.opciones].some(conPolo)
  const seguir = (r?: Registro, espera = 900) => {
    if (!darVuelta) return setTimeout(() => avanzar(r), espera)
    setTimeout(() => setVuelta(true), 500)
    setTimeout(() => avanzar(r), 2800)
  }

  const elegir = (o: EstimuloOpo, k: number) => {
    if (!ev || marcada) return
    if (correccion) {
      setMarcada({ k, bien: true })
      seguir(undefined, 700)
      return
    }
    const bien = o === ev.correcta
    const r = registro(bien, o.nombre)
    if (prueba) {
      setMarcada({ k, bien: true })
      setTimeout(() => avanzar(r), 450)
      return
    }
    setMarcada({ k, bien })
    if (bien) {
      premiar()
      seguir(r)
    } else {
      // Sin «No»: se vuelve a pedir con solo la correcta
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
    const opciones = correccion ? [ev.correcta] : ev.opciones
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        <div className="flex items-start gap-3 border-b border-slate-200 px-4 py-2 text-sm text-slate-700">
          <span className="whitespace-nowrap pt-0.5 text-xs text-slate-400">
            {comprobando ? T.comprobando : T.roles[rol]} · {i + 1}/{ensayos.length}
          </span>
          <span className="min-w-0 flex-1">
            {correccion ? T.correccion : T.diga} <b className="text-indigo-700">«{ev.consigna}»</b>
            {ev.forma === 'hablante' && <> · {T.respuestaEsperada(ev.esperada ?? '')}</>}
            {!correccion && <>. {prueba ? t.tomaDatos.sinRefuerzo : t.tomaDatos.refuerce}</>}
            {vuelta && <> · <b>{T.vuelta}</b></>}
          </span>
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
          {ev.forma === 'hablante' ? (
            <>
              <div className="flex flex-wrap justify-center gap-5">
                {[ev.muestra!, ev.pareja!].map((e, k) => (
                  <div key={k} className="flex h-52 w-52 items-center justify-center rounded-3xl border-2 border-slate-200 bg-white p-3">
                    <Imagen e={e} imagenes={imagenes} lado="11rem" />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <button className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white" data-ok={process.env.NODE_ENV === 'development' ? '' : undefined} onClick={() => marcar(true)}>{T.loDice}</button>
                <button className="rounded-xl bg-rose-600 px-5 py-3 font-semibold text-white" onClick={() => marcar(false)}>{T.noLoDice}</button>
              </div>
            </>
          ) : (
            <>
              {ev.muestra && (
                <div className="flex h-52 w-52 items-center justify-center rounded-3xl border-4 border-indigo-200 bg-white p-3">
                  <Imagen e={ev.muestra} imagenes={imagenes} lado="11rem" vuelta={vuelta} />
                </div>
              )}
              <div className="flex flex-wrap items-center justify-center gap-5">
                {opciones.map((o, k) => (
                  <button
                    key={`${o.nombre}-${k}`}
                    aria-label={o.nombre}
                    // Solo en desarrollo: marca la correcta para las pruebas automáticas
                    data-ok={process.env.NODE_ENV === 'development' && o === ev.correcta ? '' : undefined}
                    onClick={() => elegir(o, k)}
                    className={`flex h-44 w-44 items-center justify-center rounded-3xl border-2 bg-white p-3 transition ${
                      marcada?.k === k ? (marcada.bien ? 'border-emerald-500 ring-4 ring-emerald-200' : 'border-rose-500 ring-4 ring-rose-200') : 'border-slate-200'
                    }`}
                  >
                    <Imagen e={o} imagenes={imagenes} lado="9rem" vuelta={vuelta} />
                  </button>
                ))}
              </div>
            </>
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
        <style>{`.opo-vuelta{animation:opo-vuelta .45s ease-out}@keyframes opo-vuelta{from{transform:rotateY(90deg)}to{transform:rotateY(0)}}@media (prefers-reduced-motion:reduce){.opo-vuelta{animation:none}}`}</style>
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
          <Button onClick={() => { setResultado(null); router.refresh() }}>{T.siguiente}</Button>
        </Panel>
      ) : (
        <Panel className="space-y-4 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{titulo}</p>
            <p className="text-lg font-semibold text-slate-800">
              {T.roles[rol] === nombrePaso ? nombrePaso : `${T.roles[rol]} · ${nombrePaso}`}
            </p>
            <p className="mt-1 text-sm text-slate-600">{T.explicacion[rol]}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700">{T.estimulos}</p>
            <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {clases.map((k) => (
                <li key={k.claseId} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 p-3">
                  {[k.A, k.B, k.C].filter((e): e is EstimuloOpo => !!e).map((e, j) => (
                    <span key={j} className="flex h-16 w-16 items-center justify-center rounded-lg bg-slate-50" title={e.nombre}>
                      <Imagen e={e} imagenes={imagenes} lado="3.5rem" />
                    </span>
                  ))}
                </li>
              ))}
            </ul>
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
