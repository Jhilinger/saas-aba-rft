'use client'

import { tipoConsigna } from '../../../naming-programas'
import { useEffect, useMemo, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../../ui'
import { useToast } from '../../../../providers/toast-provider'
import ContenidoEstimulo from '../../../contenido-estimulo'
import { parsearEstimuloPantalla } from '../../../estimulo-pantalla'
import { urlImagen, type ImagenesBanco } from './pantalla-tablet'
import AmpliarVocabulario, { type CategoriaVocabulario } from './ampliar-vocabulario'
import ElegirObjeto from './elegir-objeto'
import { cambiarDemorasNaming, cambiarObjetoNaming, guardarBloqueRft } from './actions'
import { esPrueba, etapaRol, formasRol, OPCIONES_DEMORAS, pasoForma, type EstadoDemoras, type Forma, type OpcionesAmpliacion, type RolNaming } from '../../../naming-generado'
import { sonarAcierto, type PreferenciasRefuerzo } from '../../../refuerzo-tablet'
import { useTextos } from '../../../textos/cliente'
import type { Json } from '@/database.types'

// Naming en la tableta (Feder, Luciano y Ruiz, 2015): el terapeuta presenta cada objeto
// («Mira, esto es…»), sigue una pantalla de espera (una barra que se vacía en 3 s) y el objeto
// se pide más tarde entre tres imágenes. Hablante: «¿Qué es esto?» y el terapeuta marca.
// En los tests, tras el bloque de presentación, pruebas demoradas (por defecto a los 5 y
// a los 15 min; usuario, 2026-12-14): la tableta cuenta el tiempo mientras se hace otra cosa.
// Sin cajas: Luciano y colaboradores usaban material; aquí, un dispositivo (usuario, 2026-12-09).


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

type Registro = { forma: Forma; claseId: string; origen: string; destino: string; correcto: boolean; ayuda: string; latenciaMs: number; respuesta: string; generado: Json }

const ahora = () => Date.now()
// Pantalla de espera tras presentar un objeto
const ESPERA_MS = 3000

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
// Cada objeto «n» veces, por rondas barajadas y sin repetir seguido (m objetos)
function rondas(n: number, m = 3): number[] {
  let orden: number[] = []
  for (let k = 0; k < n; k++) {
    let ronda = barajar(indices(m))
    if (orden.length && ronda.length > 1 && ronda[0] === orden.at(-1)) ronda = [ronda[1], ronda[0], ...ronda.slice(2)]
    orden = [...orden, ...ronda]
  }
  return orden
}
const indices = (m: number) => Array.from({ length: m }, (_, k) => k)

// Con tres objetos (a, b, c): test = P a, P b, R a, P c, R b, R c y otra ronda de R;
// enseñar = P a, R a, P b, R b, R a, P c, R c, R b, R c y otra ronda de R. Los lotes de la
// ampliación pueden tener de 1 a 10: el mismo patrón con más objetos
function secuencia(rol: RolNaming, objetos: ObjetoTablet[], relleno: ObjetoTablet[]): Evento[] {
  const m = objetos.length
  const orden = barajar(indices(m))
  const presentados = new Set<number>()
  // Opciones: la correcta, una ya presentada (o de relleno) y una que aún no ha salido
  // El relleno nunca repite una palabra del set (la correcta saldría dos veces)
  const delSet = new Set(objetos.map((x) => x.palabra.toLowerCase()))
  const rellenoValido = relleno.filter((x) => !delSet.has(x.palabra.toLowerCase()))
  const opciones = (o: number): ObjetoTablet[] => {
    const yaVista = [...presentados].filter((x) => x !== o)
    const sinSalir = indices(m).filter((x) => x !== o && !presentados.has(x))
    const r = barajar(rellenoValido)
    const d1 = yaVista.length ? objetos[yaVista[Math.floor(Math.random() * yaVista.length)]] : r[0]
    // Sin objetos nuevos de la categoría para rellenar, otro objeto del set
    const otroDelSet = indices(m).map((x) => objetos[x]).find((x) => x && x !== objetos[o] && x !== d1)
    const d2 = sinSalir.length ? objetos[sinSalir[Math.floor(Math.random() * sinSalir.length)]] : (r.find((x) => x !== d1) ?? otroDelSet)
    return barajar([objetos[o], d1 ?? otroDelSet, d2].filter((x, i, l) => x && l.indexOf(x) === i) as ObjetoTablet[])
  }
  const P = (o: number): Evento => (presentados.add(o), { t: 'presentar', o })
  const R = (o: number, demora: boolean): Evento => ({ t: 'pedir', o, demora, opciones: opciones(o) })
  const Q = (o: number, demora: boolean): Evento => ({ t: 'preguntar', o, demora })
  const ev: Evento[] = []
  const push = (...xs: (() => Evento)[]) => xs.forEach((f) => ev.push(f()))
  // Test: presentar uno a uno y pedir el anterior; al final, otra ronda
  const probar = (pedir: (o: number) => Evento) => {
    orden.forEach((o, k) => push(() => P(o), ...(k > 0 ? [() => pedir(orden[k - 1])] : [])))
    push(() => pedir(orden[m - 1]))
    rondas(1, m).forEach((k) => push(() => pedir(orden[k])))
  }
  // Enseñar: presentar y pedir enseguida; después, el anterior; al final, otra ronda
  const ensenar = () => {
    orden.forEach((o, k) => push(() => P(o), () => R(o, false), ...(k > 0 ? [() => R(orden[k - 1], true)] : [])))
    push(() => R(orden[m - 1], true))
    rondas(1, m).forEach((k) => push(() => R(orden[k], true)))
  }
  const formas = formasRol(rol)
  if (rol === 'probar oyente') probar((o) => R(o, true))
  else if (rol === 'enseñar oyente') ensenar()
  else if (rol === 'probar naming') probar((o) => Q(o, true))
  else if (etapaRol(rol) === 'ampliacion' && esPrueba(rol)) {
    // Como el test de oyente y, si se prueba también el hablante, «¿Qué es esto?» dos veces
    probar((o) => R(o, true))
    if (formas.includes('hablante')) rondas(2, m).forEach((o) => push(() => Q(o, true)))
  } else if (etapaRol(rol) === 'ampliacion') {
    // Como enseñar oyente y, si se enseña también el hablante, «¿Qué es esto?» dos veces
    ensenar()
    if (formas.includes('hablante')) rondas(2, m).forEach((o) => push(() => Q(o, false)))
  } else {
    // Hablante: cada objeto tres veces, sin repetir seguido
    rondas(3, m).forEach((o) => push(() => Q(o, false)))
  }
  return ev
}

// Prueba demorada: cada objeto una vez por función. Primero «¿Qué es esto?»: si fuera
// después, el «Toca…» le habría dado el nombre justo antes
function secuenciaDemorada(rol: RolNaming, objetos: ObjetoTablet[], relleno: ObjetoTablet[]): Evento[] {
  const delSet = new Set(objetos.map((x) => x.palabra.toLowerCase()))
  const rellenoValido = relleno.filter((x) => !delSet.has(x.palabra.toLowerCase()))
  // Opciones: la correcta, otra del set y una nueva (o la tercera del set, si no hay)
  const m = objetos.length
  const opciones = (o: number): ObjetoTablet[] => {
    const otros = barajar(indices(m).filter((x) => x !== o)).map((x) => objetos[x])
    const nuevas = barajar(rellenoValido)
    // Otra del set y una nueva; si faltan, lo que haya
    const extra = [otros[0], nuevas[0], ...otros.slice(1), ...nuevas.slice(1)].filter(Boolean).slice(0, 2)
    return barajar([objetos[o], ...extra])
  }
  const formas = formasRol(rol)
  const ev: Evento[] = []
  if (formas.includes('hablante')) barajar(indices(m)).forEach((o) => ev.push({ t: 'preguntar', o, demora: true }))
  if (formas.includes('oyente')) {
    let orden = barajar(indices(m))
    if (ev.length && orden.length > 1 && orden[0] === ev.at(-1)!.o) orden = [orden[1], orden[0], ...orden.slice(2)]
    orden.forEach((o) => ev.push({ t: 'pedir', o, demora: true, opciones: opciones(o) }))
  }
  return ev
}

const mmss = (ms: number) => {
  const s = Math.ceil(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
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
  programaBaseId = null,
  pregunta = null,
  disena = false,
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
  sinObjetos,
  puedeAmpliar = false,
  ampliaciones = 0,
  agotado = false,
  demoras = [5, 15],
  prueba: estadoPrueba = null,
  vocabulario = null,
}: {
  // Ampliar vocabulario: categorías con su registro y opciones del último lote
  vocabulario?: { categorias: CategoriaVocabulario[]; opciones: OpcionesAmpliacion } | null
  // Demoras de las pruebas de este alumno y estado del test en curso
  demoras?: number[]
  prueba?: EstadoDemoras | null
  // Sin estímulos nuevos en la categoría para seguir ampliando
  agotado?: boolean
  // Categoría superada: se puede ampliar a un nuevo conjunto de estímulos
  puedeAmpliar?: boolean
  ampliaciones?: number
  // Mensaje si no hay set preparado (en Personas conocidas: faltan las personas)
  sinObjetos?: string
  programaAlumnoId: string
  // Para las consignas de Naming de Acciones, Características y Funciones
  programaBaseId?: string | null
  // Pregunta propia de la categoría para el hablante («¿Qué deporte es?»); si no, la del tipo
  pregunta?: string | null
  // Puede añadir al banco del centro desde el selector del set
  disena?: boolean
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
  const t = useTextos()
  const T = t.naming
  const router = useRouter()
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  // Selector para elegir el set: las clases que se cambian y, con una, su objeto
  const [cambiando, setCambiando] = useState<{ claseIds: string[]; palabra: string | null } | null>(null)
  const [eventos, setEventos] = useState<Evento[] | null>(null)
  const [i, setI] = useState(0)
  // Pantalla de espera tras presentar (la barra se vacía en ESPERA_MS)
  const [esperando, setEsperando] = useState(false)
  const [marcada, setMarcada] = useState<{ palabra: string; bien: boolean } | null>(null)
  const [correccion, setCorreccion] = useState(false)
  const [registros, setRegistros] = useState<Registro[]>([])
  const [estrellas, setEstrellas] = useState(0)
  // superado null: bloque de enseñanza, o test con pruebas demoradas pendientes («sigue»)
  const [resultado, setResultado] = useState<{ aciertos: number; total: number; superado: boolean | null; sigue: boolean } | null>(null)
  // Prueba demorada en curso (minutos y desde cuándo se cuentan)
  const [demoraActual, setDemoraActual] = useState<{ minutos: number; desde: string } | null>(null)
  // Reloj de la cuenta atrás hasta la prueba demorada
  const [reloj, setReloj] = useState(() => Date.now())
  const contando = estadoPrueba?.estado === 'esperando' && !eventos && !resultado
  useEffect(() => {
    if (!contando) return
    const id = setInterval(() => setReloj(Date.now()), 1000)
    return () => clearInterval(id)
  }, [contando])
  const [salir, setSalir] = useState(false)
  const inicioEnsayo = useRef(0)
  const inicioBloque = useRef(0)

  const prueba = rol ? esPrueba(rol) : false
  const conRefuerzo = !prueba
  const ev = eventos?.[i]

  // La latencia de cada ensayo empieza al mostrarlo
  useEffect(() => {
    inicioEnsayo.current = ahora()
  }, [i, eventos])

  const objetosValidos = useMemo(() => objetos.filter((o) => o.claseId && o.idA && o.idB), [objetos])

  if (terminado)
    return (
      <Panel className="space-y-3 p-5 text-sm">
        <p className="text-emerald-800">{T.terminado}</p>
        {ampliaciones > 0 && <p className="text-slate-600">{T.ampliaciones(ampliaciones)}</p>}
        {agotado && <p className="rounded-lg bg-amber-50 px-3 py-2 text-amber-800">{T.sinMasEstimulos}</p>}
        {puedeAmpliar && vocabulario && (
          <div className="border-t border-slate-100 pt-4">
            <AmpliarVocabulario programaAlumnoId={programaAlumnoId} categorias={vocabulario.categorias} opciones={vocabulario.opciones} />
          </div>
        )}
      </Panel>
    )
  if (!grupo || !rol || objetosValidos.length < (prueba || etapaRol(rol) !== 'ampliacion' ? 3 : 1)) return <Panel className="p-5 text-sm text-slate-600">{sinObjetos ?? T.sinObjetos}</Panel>

  const empezar = () => {
    inicioBloque.current = ahora()
    setRegistros([])
    setEstrellas(0)
    setResultado(null)
    setI(0)
    if (estadoPrueba?.estado === 'esperando') {
      setDemoraActual({ minutos: estadoPrueba.minutos, desde: estadoPrueba.desde })
      setEventos(secuenciaDemorada(rol, objetosValidos, relleno))
    } else {
      setDemoraActual(null)
      setEventos(secuencia(rol, objetosValidos, relleno))
    }
  }

  // Un bloque por función (la ampliación guarda dos: oyente y hablante)
  const terminar = (lista: Registro[]) => {
    startTransition(async () => {
      let superado = true
      let estadoTest: string | null = null
      for (const forma of formasRol(rol)) {
        const paso = pasoForma(rol, forma)
        const deForma = lista.filter((r) => r.forma === forma)
        if (!deForma.length) continue
        const res = await guardarBloqueRft(
          programaAlumnoId,
          alumnoId,
          grupo,
          paso.fase,
          paso.origen,
          paso.destino,
          forma === 'oyente' ? 3 : 0,
          deForma.map((r) => ({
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
          // Identifica el bloque (reintentos): uno distinto por función
          inicioBloque.current + (forma === 'hablante' ? 1 : 0),
          demoraActual?.minutos ?? null
        )
        if (res.error) {
          toast(res.error, 'error')
          return
        }
        superado = superado && !!res.dominadoAhora
        estadoTest = res.estadoPrueba ?? null
      }
      const aciertos = lista.filter((r) => r.correcto && r.ayuda === 'independiente').length
      // Test: superado o no al cerrarse; mientras falten pruebas demoradas, sigue abierto
      const sigue = prueba && (estadoTest === 'esperando' || estadoTest === 'sin empezar')
      setResultado({ aciertos, total: lista.length, superado: prueba && !sigue ? estadoTest === 'superado' || superado : null, sigue })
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

  const objeto = ev ? objetosValidos[ev.o] : null
  const registro = (correcto: boolean, ayuda: string, respuesta: string, extra: Record<string, unknown>): Registro => {
    // La función la da el ensayo: pedir = oyente (A→B); preguntar = hablante (B→A)
    const forma: Forma = ev?.t === 'pedir' ? 'oyente' : 'hablante'
    const paso = pasoForma(rol, forma)
    return {
      forma,
      claseId: objeto!.claseId!,
      origen: paso.origen === 'A' ? objeto!.idA! : objeto!.idB!,
      destino: paso.destino === 'A' ? objeto!.idA! : objeto!.idB!,
      correcto,
      ayuda,
      latenciaMs: ahora() - inicioEnsayo.current,
      respuesta,
      generado: {
        naming: rol,
        demorada: ev && ev.t !== 'presentar' ? ev.demora : false,
        // Prueba demorada: la demora prevista y la real (si se hizo más tarde, p. ej. otro día)
        ...(demoraActual ? { demoraMinutos: demoraActual.minutos, minutosReales: Math.round((ahora() - Date.parse(demoraActual.desde)) / 60000) } : {}),
        ...extra,
      } as Json,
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
      // Sin «No»: se vuelve a pedir con solo la correcta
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
    // Consignas del programa (acciones, colores, formas, estados, funciones) o las de objetos;
    // la pregunta del hablante, la de la categoría si la tiene
    const tipo = T.consignas[tipoConsigna(programaBaseId)] ?? T
    const C = pregunta && tipo === T ? { ...tipo, preguntar: T.preguntarCon(pregunta) } : tipo
    let barra: React.ReactNode
    if (ev.t === 'presentar') barra = esperando ? T.esperando : <>{C.presentar} <b className="text-indigo-700">{objeto.palabra}</b></>
    else if (ev.t === 'pedir')
      barra = correccion ? <>{C.correccion} <b className="text-indigo-700">{objeto.palabra}</b></> : <>{C.pedir} <b className="text-indigo-700">{objeto.palabra}</b>. {prueba ? t.tomaDatos.sinRefuerzo : t.tomaDatos.refuerce}</>
    else barra = <>{C.preguntar} <b className="text-indigo-700">{objeto.palabra}</b>. {prueba ? t.tomaDatos.sinRefuerzo : `${T.ayudaEcoica} ${t.tomaDatos.refuerce}`}</>

    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white">
        <div className="flex items-start gap-3 border-b border-slate-200 px-4 py-2 text-sm text-slate-700">
          <span className="whitespace-nowrap pt-0.5 text-xs text-slate-400">
            {T.roles[rol]}{demoraActual ? ` · ${T.demora.corto(demoraActual.minutos)}` : ''} · {Math.max(hechas, 1)}/{peticiones}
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
          {ev.t === 'presentar' && !esperando && (
            <>
              <div className="flex h-60 w-60 items-center justify-center rounded-3xl border-2 border-slate-200 bg-white p-3">
                <Imagen o={objeto} imagenes={imagenes} lado="13rem" />
              </div>
              <Button
                onClick={() => {
                  setEsperando(true)
                  setTimeout(() => {
                    setEsperando(false)
                    avanzar()
                  }, ESPERA_MS)
                }}
              >
                {T.siguientePaso}
              </Button>
            </>
          )}

          {ev.t === 'presentar' && esperando && (
            <div className="w-full max-w-md" role="progressbar" aria-label={T.esperando}>
              <div className="h-4 overflow-hidden rounded-full bg-slate-100">
                <div className="naming-espera h-full rounded-full bg-indigo-400" style={{ animationDuration: `${ESPERA_MS}ms` }} />
              </div>
            </div>
          )}

          {ev.t === 'pedir' && (
            <div className="flex flex-wrap items-center justify-center gap-5">
              {opciones.map((o, k) => (
                <button
                  key={`${o.palabra}-${k}`}
                  aria-label={o.palabra}
                  onClick={() => elegir(o)}
                  className={`flex h-48 w-48 items-center justify-center rounded-3xl border-2 bg-white p-3 transition ${
                    marcada?.palabra === o.palabra ? (marcada.bien ? 'border-emerald-500 ring-4 ring-emerald-200' : 'border-rose-500 ring-4 ring-rose-200') : 'border-slate-200'
                  }`}
                >
                  <Imagen o={o} imagenes={imagenes} lado="10rem" />
                </button>
              ))}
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
        <style>{`.naming-espera{width:100%;animation-name:naming-espera;animation-timing-function:linear;animation-fill-mode:forwards}@keyframes naming-espera{from{width:100%}to{width:0}}@media (prefers-reduced-motion:reduce){.naming-espera{animation-timing-function:steps(3)}}`}</style>
      </div>
    )
  }

  // ----- Antes de empezar y resultado -----
  return (
    <div className="space-y-4">
      {resultado && (
        <Panel className="space-y-2 p-5">
          <p className={`text-lg font-semibold ${resultado.superado === false ? 'text-amber-800' : 'text-emerald-800'}`}>
            {resultado.sigue ? T.demora.sigue : resultado.superado === null ? T.guardado : resultado.superado ? T.superado : T.noSuperado}
          </p>
          <p className="text-sm text-slate-600">{T.aciertos(resultado.aciertos, resultado.total)}</p>
          {resultado.sigue && <p className="text-sm text-slate-700">{T.demora.sigueAyuda}</p>}
          {resultado.superado !== null && <p className="text-sm text-slate-700">{T.tras[rol]?.[resultado.superado ? 0 : 1]}</p>}
          {conRefuerzo && refuerzo.fichas && estrellas > 0 && <p className="text-sm text-slate-600">{t.tomaDatos.canjear}</p>}
          <Button onClick={() => { setResultado(null); router.refresh() }}>{T.siguiente}</Button>
        </Panel>
      )}
      {!resultado && estadoPrueba?.estado === 'esperando' && (() => {
        const restante = Date.parse(estadoPrueba.desde) + estadoPrueba.minutos * 60000 - reloj
        return (
          <Panel className="space-y-4 p-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{titulo}</p>
              <p className="text-lg font-semibold text-slate-800">
                {T.roles[rol]} · {T.demora.titulo(estadoPrueba.numero, estadoPrueba.total, estadoPrueba.minutos)}
              </p>
            </div>
            {restante > 0 ? (
              <div className="space-y-1">
                <p className="text-4xl font-semibold tabular-nums text-indigo-700" aria-live="off">{mmss(restante)}</p>
                <p className="text-sm text-slate-600">{T.demora.mientras}</p>
              </div>
            ) : (
              <p className="text-sm font-medium text-emerald-800">{T.demora.lista}</p>
            )}
            <p className="text-xs text-slate-500">{T.demora.otroDia}</p>
            <Button onClick={empezar} disabled={pendiente || restante > 0}>
              {T.demora.empezar}
            </Button>
          </Panel>
        )
      })()}
      {!resultado && estadoPrueba?.estado !== 'esperando' && (
        <Panel className="space-y-4 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{titulo}</p>
            <p className="text-lg font-semibold text-slate-800">{T.roles[rol]}</p>
            <p className="mt-1 text-sm text-slate-600">{T.explicacion[rol]}</p>
          </div>
          {(rol === 'hablante' || etapaRol(rol) === 'ampliacion') && avisoImitar && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{T.avisoImitar}</p>}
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
                    <span className="flex flex-wrap justify-center gap-1.5">
                      <button
                        disabled={pendiente}
                        className="rounded-lg bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                        onClick={() => setCambiando({ claseIds: [o.claseId!], palabra: o.palabra })}
                      >
                        {t.elegirSet.cambiar}
                      </button>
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
                    </span>
                  )}
                </li>
              ))}
            </ul>
            {prueba && objetosValidos.length > 1 && (
              <button
                type="button"
                className="mt-2 text-sm font-semibold text-indigo-700 hover:underline"
                onClick={() => setCambiando({ claseIds: objetosValidos.map((o) => o.claseId!), palabra: null })}
              >
                {t.elegirSet.elegirTres}
              </button>
            )}
            {cambiando && <ElegirObjeto programaAlumnoId={programaAlumnoId} programaBaseId={programaBaseId} disena={disena} claseIds={cambiando.claseIds} palabra={cambiando.palabra} onCerrar={() => setCambiando(null)} />}
          </div>
          {prueba && (
            <div>
              <p className="text-sm font-medium text-slate-700">{T.demora.ajuste}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {OPCIONES_DEMORAS.map((o) => {
                  const activa = o.length === demoras.length && o.every((m, k) => m === demoras[k])
                  return (
                    <button
                      key={o.join('-')}
                      disabled={pendiente || activa}
                      aria-pressed={activa}
                      className={`rounded-full border px-3 py-1 text-sm ${activa ? 'border-indigo-500 bg-indigo-50 font-semibold text-indigo-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                      onClick={() =>
                        startTransition(async () => {
                          const res = await cambiarDemorasNaming(programaAlumnoId, o)
                          if (res.error) toast(res.error, 'error')
                          router.refresh()
                        })
                      }
                    >
                      {T.demora.opcion(o)}
                    </button>
                  )
                })}
              </div>
              <p className="mt-1 text-xs text-slate-500">{T.demora.ajusteAyuda}</p>
            </div>
          )}
          <Button onClick={empezar} disabled={pendiente}>
            {T.empezar}
          </Button>
        </Panel>
      )}
    </div>
  )
}
