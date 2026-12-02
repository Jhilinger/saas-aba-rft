'use client'

import { createContext, useContext, useEffect, useRef, useState } from 'react'
import BotonLargo from '../../../boton-largo'
import { PAUSA_ENTRE_ENSAYOS } from '../../../etapas-ensayo'
import { decirElogio, decirFraseRft, leerElogios, precargarElogios } from '../../../voz'
import AjustesVoz from '../../../ajustes-voz'
import AjustesRefuerzo from '../../../ajustes-refuerzo'
import { NOMBRE_FASE_SECUENCIA, type FaseSecuencia } from '../../../secuencia-rft'
import { ANCHO_ESCENA } from '../../../escena'
import ContenidoEstimulo from '../../../contenido-estimulo'
import { parsearEstimuloPantalla } from '../../../estimulo-pantalla'
import { presentacionNivel, siguienteNivel } from '../../../sin-error'
import { leerRefuerzo, sonarAcierto, tocaReforzar, type PreferenciasRefuerzo } from '../../../refuerzo-tablet'
import SelectorAyuda, { ayudasDelPrograma, etiquetaAyuda } from '../../../selector-ayuda'

// Pantalla del alumno para un bloque RFT en la tableta: la muestra arriba y
// las comparaciones en tarjetas. El toque del alumno registra el ensayo. Las
// ayudas automáticas (de mayor a menor o de menor a mayor) las aplica la
// pantalla según la configuración del programa; el terapeuta da el refuerzo y
// las demás ayudas y las anota con controles que hay que mantener pulsados. Si
// las comparaciones son palabras que el alumno dice (ej. test B→A), la
// pantalla solo muestra la muestra y el terapeuta puntúa.

// pantalla: columna jsonb (texto, figura SVG, n imágenes…); se valida al pintar
// fija: la muestra se ve en todas las fases, también en la transformación
export type EstimuloTablet = { id: string; nombre: string; concepto_imagen: string | null; pantalla: unknown; fija?: boolean }
export type ComparativoTablet = { claseId: string; estimulo: EstimuloTablet; esCorrecto: boolean }
// concepto → ejemplar → URL pública
export type ImagenesBanco = Record<string, Record<string, string>>
// Aprendizaje sin error: opacidad (y tamaño) de los distractores y segundos
// hasta que se resalta la correcta (null = sin ayuda en pantalla)
export type ApoyoTablet = { nombre: string; opacidad: number; tamano: boolean; demora: number | null }


// Nombre entre comillas («"Agua"»): palabra que se dice, no se ve
export function esOido(e: { nombre: string; concepto_imagen: string | null; pantalla: unknown }) {
  return !esVisible(e) && /^["“«].*["”»]$/.test(e.nombre.trim())
}

// Se ve en la pantalla: foto del banco o presentación propia (texto, figura…)
export function esVisible(e: { concepto_imagen: string | null; pantalla: unknown }) {
  return !!e.concepto_imagen || parsearEstimuloPantalla(e.pantalla) !== null
}

// Muestra que es una escena de personajes: se ve en todas las fases (también en la
// transformación, porque la pregunta es sobre ella) y es más ancha que una tarjeta
function esMuestraEscena(e: { pantalla: unknown }) {
  const p = parsearEstimuloPantalla(e.pantalla)
  return !!p && 'escena' in p
}
const esMuestraFija = (e: { pantalla: unknown; fija?: boolean }) => !!e.fija || esMuestraEscena(e)
// Muestra más ancha que una tarjeta: la escena y la pareja de imágenes
function esMuestraAncha(e: { pantalla: unknown }) {
  const p = parsearEstimuloPantalla(e.pantalla)
  return !!p && ('escena' in p || 'par' in p)
}

export function textoOido(nombre: string) {
  return nombre.trim().replace(/^["“«]|["”»]$/g, '')
}

// Ejemplar de la imagen: en las sondas de generalización, el reservado (3);
// en el resto, alterna los de entrenamiento (1 y 2)
// Foto del banco para un estímulo: siempre la 1 (la que se ve en la ficha de
// la clase), para que el grupo se trabaje solo con sus estímulos; en las sondas
// de generalización, la 3. La variación de ejemplares se diseña con los grupos.
// Excepción por programa (alternar): la 1 y la 2 se alternan por ensayo, como
// múltiples ejemplares del mismo nombre («Vincular Mutuamente … con sus Nombres»)
export function urlImagen(imagenes: ImagenesBanco, concepto: string | null, fase: string, ensayo = 0, alternar = false) {
  if (!concepto) return null
  const ejemplares = imagenes[concepto]
  if (!ejemplares) return null
  if (fase === 'generalizacion') return ejemplares['3'] ?? ejemplares['1'] ?? null
  if (alternar && ensayo % 2 === 1) return ejemplares['2'] ?? ejemplares['1'] ?? null
  return ejemplares['1'] ?? null
}

// Si el programa alterna las fotos 1 y 2 de cada concepto
const AlternarEjemplares = createContext(false)


function lado(n: number, maxVh: number, margenRem = 4) {
  return `min(calc((100vw - ${margenRem}rem) / ${n} - 2.5vmin), ${maxVh}vh)`
}

// Apoyo visual de los programas verbales: todas las fichas iguales (ninguna
// propiedad física da la respuesta) con el nombre debajo, como las monedas
// idénticas de Barnes-Holmes et al. (2004)
function Ficha({ nombre, lado: l }: { nombre: string; lado: string }) {
  return (
    <span className="flex flex-col items-center gap-[1.2vmin]">
      <svg viewBox="0 0 100 100" style={{ width: `calc(${l} * 0.55)`, height: `calc(${l} * 0.55)` }} aria-hidden>
        <circle cx="50" cy="50" r="46" fill="#e0e7ff" stroke="#6366f1" strokeWidth="4" />
        <circle cx="50" cy="50" r="30" fill="none" stroke="#a5b4fc" strokeWidth="4" />
      </svg>
      <span className="px-[1vmin] text-center font-semibold leading-tight text-slate-800" style={{ fontSize: `calc(${l} * 0.12)` }}>
        {nombre}
      </span>
    </span>
  )
}

// Apoyo de los programas espaciales: los elementos de la frase en su sitio
// (filas de arriba abajo; columnas de izquierda a derecha), como la cuadrícula de
// 2 × 2 de May et al. (2017) para volver a lo no arbitrario
function Cuadricula({ filas }: { filas: string[][] }) {
  const columnas = Math.max(...filas.map((f) => f.length))
  return (
    <div className="grid gap-[1.2vmin] rounded-[2vmin] border-2 border-amber-300 bg-amber-50 p-[1.5vmin]" style={{ gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))` }}>
      {filas.flatMap((f, i) =>
        Array.from({ length: columnas }, (_, j) => (
          <span
            key={`${i}-${j}`}
            className={`flex min-h-[9vmin] min-w-[16vmin] items-center justify-center rounded-[1.2vmin] px-[1.5vmin] text-center font-semibold leading-tight ${f[j] ? 'border-2 border-slate-300 bg-white text-slate-800' : ''}`}
            style={{ fontSize: '3.4vmin' }}
          >
            {f[j] ?? ''}
          </span>
        ))
      )}
    </div>
  )
}

function Tarjeta({
  estimulo,
  url,
  lado: l,
  urlConcepto,
}: {
  estimulo: EstimuloTablet
  url: string | null
  lado: string
  urlConcepto: (concepto: string) => string | null
}) {
  const pantalla = parsearEstimuloPantalla(estimulo.pantalla)
  // Pareja (ensayo de hablante «¿Son lo mismo o son diferentes?»): las dos a tamaño de opción,
  // en una tarjeta el doble de ancha
  if (pantalla && 'par' in pantalla)
    return (
      <span className="flex items-center justify-center" style={{ gap: `calc(${l} * 0.08)` }}>
        {pantalla.par.map((e, i) => (
          <span key={i} className="flex items-center justify-center" style={{ width: `calc(${l} * 0.86)`, height: `calc(${l} * 0.86)` }}>
            <ContenidoEstimulo estimulo={e} lado={`calc(${l} * 0.86)`} urlImagen={urlConcepto} />
          </span>
        ))}
      </span>
    )
  if (pantalla) return <ContenidoEstimulo estimulo={pantalla} lado={l} urlImagen={urlConcepto} />
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" draggable={false} className="h-[88%] w-[88%] object-contain" />
  }
  return (
    <span className="px-3 text-center font-serif font-bold leading-tight text-slate-800" style={{ fontSize: `calc(${l} * 0.16)` }}>
      {textoOido(estimulo.nombre)}
    </span>
  )
}

// delTerapeuta: lo ha marcado el terapeuta (✓/✗, p. ej. como hablante); entonces la
// pantalla espera a «Siguiente ensayo» para dar tiempo a reforzar
type Eleccion = { correcto: boolean; respuesta: string | null; conAyudaPantalla: boolean; delTerapeuta?: boolean }

// Respuesta de un ensayo completo. Con ayudas de menor a mayor, un acierto con
// ayuda se registra como error con el nivel alcanzado, junto al resultado del
// ensayo de transferencia
export type RespuestaTablet = Eleccion & {
  nivelAyuda?: number
  transferencia?: { correcto: boolean; respuesta: string | null; latenciaMs: number }
}

// Orden pseudoaleatorio reproducible (qué distractor se quita en cada ensayo)
function hash(valor: string) {
  let h = 2166136261
  for (const caracter of valor) h = Math.imul(h ^ caracter.charCodeAt(0), 16777619)
  return h >>> 0
}

const esperar = (ms: number) => new Promise((resolver) => setTimeout(resolver, ms))
// Pantalla en blanco antes de la muestra tras un acierto con elogio en entrenamiento
const PAUSA_TRAS_ELOGIO = 600
// Presentación secuencial (orden en que aparecen): cada imagen a la vista y la
// pantalla en blanco entre una y otra
const SECUENCIA_VISIBLE = 1500
const SECUENCIA_ENTRE = 1000
// En la corrección del error, con el rótulo debajo, cada imagen se ve más tiempo
const SECUENCIA_VISIBLE_ROTULADA = 2500

// Una presentación del ensayo (se monta de nuevo en cada una): pausa, la
// muestra y en seguida las comparaciones, o al tocar la muestra si hay
// respuesta de observación. Los toques antes de que salgan las opciones no
// cuentan. nivel: ayuda de menor a mayor que se está aplicando (0 = ninguna).
function Presentacion({
  origen,
  comparativos,
  fase,
  ensayo,
  imagenes,
  apoyo,
  observacion,
  nivel,
  consigna,
  sinMuestra: sinMuestraForzada = false,
  seleccionOida = false,
  conTexto = false,
  pausa = PAUSA_ENTRE_ENSAYOS,
  sinVozAutomatica = false,
  sinAudio = false,
  secuencia,
  etiquetasSecuencia,
  hablante = false,
  apoyoVisual = false,
  cuadricula = null,
  ordenEsperado,
  onElegir,
  onOpciones,
}: {
  origen: EstimuloTablet
  comparativos: ComparativoTablet[]
  fase: string
  ensayo: number
  imagenes: ImagenesBanco
  apoyo: ApoyoTablet | null
  observacion: boolean
  nivel: number
  // Clave relacional que se dice al aparecer la muestra (si no hay, se dice la muestra oída)
  consigna: string | null
  // Ensayo sin muestra (ej. «¿Cuál es más grande?» en los conceptos generados)
  sinMuestra?: boolean
  // Opciones que son palabras oídas: en vez de puntuar el terapeuta, la
  // tableta las dice una a una y el alumno toca la suya
  seleccionOida?: boolean
  // Clave y opciones oídas también en texto (alumno lector)
  conTexto?: boolean
  // Pausa en blanco antes de la muestra (más corta tras un acierto con elogio)
  pausa?: number
  // Sin voz grabada: la clave no se lee sola al aparecer
  sinVozAutomatica?: boolean
  // Sin audio: nada se lee, ni a petición
  sinAudio?: boolean
  // Imágenes que se presentan de una en una en el centro antes de las opciones
  secuencia?: EstimuloTablet[]
  // Corrección del error: cada imagen de la secuencia con su rótulo («antes», «después»)
  etiquetasSecuencia?: string[]
  // Respuesta de hablante: sin opciones; el alumno responde y el terapeuta puntúa
  hablante?: boolean
  // Fichas iguales con el nombre debajo en vez de botones de texto (programas verbales)
  apoyoVisual?: boolean
  // Cuadrícula de apoyo (espaciales): con el apoyo visual, en lugar de las fichas
  cuadricula?: string[][] | null
  // Respuesta de ordenar: tocar las opciones en este orden (nombres)
  ordenEsperado?: string[]
  onElegir: (e: Eleccion) => void
  // Salen las opciones: desde aquí se mide la latencia
  onOpciones: () => void
}) {
  const muestraOida = esOido(origen)
  // Apoyo visual: la cuadrícula si la clase la trae (espaciales); si no, fichas iguales
  const fichas = apoyoVisual && !cuadricula
  const oidasComoOpciones = !hablante && seleccionOida && !muestraOida && comparativos.length > 1 && comparativos.every((c) => esOido(c.estimulo))
  const respuestaOral = hablante || (!oidasComoOpciones && comparativos.some((c) => esOido(c.estimulo)))
  // Respuesta esperada (hablante): oculta, se ve manteniendo pulsado
  const [verEsperada, setVerEsperada] = useState(false)
  const esperada = ordenEsperado ? ordenEsperado.join(' → ') : comparativos.find((c) => c.esCorrecto)?.estimulo.nombre
  // Ordenar: lo que el alumno ha tocado, en orden; al tocar el último se registra
  const [tocadas, setTocadas] = useState<string[]>([])
  const tocarEnOrden = (nombre: string) => {
    if (!ordenEsperado || tocadas.includes(nombre)) return
    const lista = [...tocadas, nombre]
    setTocadas(lista)
    if (lista.length === ordenEsperado.length) {
      const bien = lista.every((n, i) => n.trim().toLowerCase() === ordenEsperado[i].trim().toLowerCase())
      onElegir({ correcto: bien, respuesta: lista.join(' → '), conAyudaPantalla: false })
    }
  }
  // Test de transformación de funciones: sin muestra (se retiran los A); solo
  // las opciones y la pregunta
  const escena = esMuestraEscena(origen)
  const sinMuestra = !esMuestraFija(origen) && (sinMuestraForzada || (fase === 'transformacion_funciones' && !respuestaOral))
  const [conMuestra, setConMuestra] = useState(false)
  const [observada, setObservada] = useState(false)
  const conOpciones = conMuestra && (respuestaOral || sinMuestra || !observacion || observada)
  // Palabras oídas como opciones: se dicen una a una (iluminando su tarjeta)
  // tras la clave; se puede responder cuando han sonado todas
  const [sonando, setSonando] = useState<number | null>(null)
  const [oidasListas, setOidasListas] = useState(false)
  // Cada lectura de las opciones invalida la anterior (ensayo nuevo o «repetir»)
  const lecturaOidas = useRef(0)
  // Fin de la clave en curso: las opciones esperan a que termine
  const finClave = useRef<Promise<void>>(Promise.resolve())
  const decirOpciones = async () => {
    if (sinAudio) return
    const lectura = ++lecturaOidas.current
    const sigue = () => lectura === lecturaOidas.current
    await finClave.current
    await esperar(400)
    for (let i = 0; i < comparativos.length && sigue(); i++) {
      setSonando(i)
      await decirFraseRft(textoOido(comparativos[i].estimulo.nombre).toLowerCase())
      await esperar(500)
    }
    if (!sigue()) return
    setSonando(null)
    setOidasListas(true)
  }
  // Presentación en texto (programas verbales con el texto activado): la frase
  // grande y las opciones como botones de texto, que se pueden tocar en cuanto
  // aparecen. No suena nada solo: lo lee el alumno o el terapeuta; «🔊 Escuchar»
  // lee la frase y las opciones a petición
  const modoTexto = oidasComoOpciones && conTexto
  const listo = conOpciones && (!oidasComoOpciones || modoTexto || sinVozAutomatica || sinAudio || oidasListas)
  // La tarjeta de la clave se ilumina mientras suena, como las opciones
  const [claveSonando, setClaveSonando] = useState(false)
  const lecturaClave = useRef(0)
  const textoClave = consigna ?? (muestraOida ? textoOido(origen.nombre) : null)
  // Muestra que se ve y consigna escrita: la consigna la dice el terapeuta (se consulta con el
  // botón «Instrucciones» de arriba) y las opciones van bajo una línea
  const textoArriba = conTexto && !!textoClave && !sinMuestra && !muestraOida && !respuestaOral
  const hablar = () => {
    const texto = textoClave
    if (!texto || sinAudio) return
    const lectura = ++lecturaClave.current
    // Fuera del render del efecto que la llama
    void Promise.resolve().then(() => lectura === lecturaClave.current && setClaveSonando(true))
    finClave.current = decirFraseRft(texto).then(() => {
      if (lectura === lecturaClave.current) setClaveSonando(false)
    })
  }

  // Repetir: toda la secuencia, la clave y después las opciones oídas
  const repetirSecuencia = () => {
    if (!conOpciones) return
    hablar()
    void decirOpciones()
  }

  // Presentación secuencial: null = no hay o ya terminó; -1 = pantalla en blanco
  const [paso, setPaso] = useState<number | null>(secuencia?.length ? -1 : null)
  useEffect(() => {
    if (secuencia?.length) {
      const tiempos: number[] = []
      let t = pausa
      secuencia.forEach((_, i) => {
        tiempos.push(window.setTimeout(() => setPaso(i), t))
        t += etiquetasSecuencia ? SECUENCIA_VISIBLE_ROTULADA : SECUENCIA_VISIBLE
        tiempos.push(window.setTimeout(() => setPaso(-1), t))
        t += SECUENCIA_ENTRE
      })
      tiempos.push(
        window.setTimeout(() => {
          setPaso(null)
          setConMuestra(true)
        }, t)
      )
      return () => tiempos.forEach((x) => clearTimeout(x))
    }
    const t = setTimeout(() => setConMuestra(true), pausa)
    return () => clearTimeout(t)
    // Solo al montarse el ensayo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (conMuestra && !sinVozAutomatica && !modoTexto) hablar()
    // Solo al aparecer la muestra
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conMuestra])
  // Después del efecto anterior (mismo orden en el código), para que la
  // clave ya haya empezado y las palabras esperen a que termine
  useEffect(() => {
    if (conOpciones && oidasComoOpciones && !modoTexto && !sinVozAutomatica) void decirOpciones()
    return () => {
      lecturaOidas.current++
    }
    // Solo al salir las opciones
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conOpciones])
  useEffect(() => {
    if (listo) onOpciones()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listo])
  // Ayuda de menor a mayor: en cada nivel se repite la muestra
  useEffect(() => {
    if (nivel > 0) hablar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nivel])

  // Ayuda con demora (mayor a menor): la correcta se resalta pasada la demora
  const demora = apoyo?.demora ?? null
  const [resaltadaPorDemora, setResaltadaPorDemora] = useState(false)
  useEffect(() => {
    if (!listo || demora === null) return
    const t = setTimeout(() => setResaltadaPorDemora(true), demora * 1000)
    return () => clearTimeout(t)
  }, [listo, demora])

  const distractores = comparativos
    .filter((c) => !c.esCorrecto)
    .sort((a, b) => hash(`${ensayo}-${a.claseId}`) - hash(`${ensayo}-${b.claseId}`))
  const presentacion = presentacionNivel(nivel, distractores.length)
  const visibles = new Set(distractores.slice(0, presentacion.distractoresVisibles).map((c) => c.claseId))
  const resaltada = resaltadaPorDemora || presentacion.resaltar
  const estiloDistractor = (c: ComparativoTablet) => {
    if (c.esCorrecto) return undefined
    const opacidad = Math.min(apoyo?.opacidad ?? 1, presentacion.opacidad)
    if (opacidad >= 1) return undefined
    return { opacity: opacidad, transform: apoyo?.tamano ? `scale(${0.4 + 0.6 * opacidad})` : undefined }
  }

  // La muestra se presenta exactamente igual que las comparaciones: mismo
  // tamaño y misma tarjeta (solo cambia el sitio, arriba)
  const ladoOpcion = lado(Math.max(comparativos.length, 2), 34)
  // La escena es más ancha y deja menos sitio a la frase: algo más baja
  // La escena es más ancha y deja menos sitio a la frase; con la frase escrita, la muestra también va algo más baja
  const ladoMuestra = escena || (oidasComoOpciones && conTexto) ? lado(2, 28) : ladoOpcion
  const ladoAudio = ladoOpcion
  const alternar = useContext(AlternarEjemplares)
  const urlMuestra = urlImagen(imagenes, origen.concepto_imagen, fase, ensayo, alternar)
  const urlConcepto = (concepto: string) => urlImagen(imagenes, concepto, fase, ensayo, alternar)
  const tocarMuestra = () => {
    if (!conMuestra) return
    hablar()
    setObservada(true)
  }
  // Ámbar y latiendo cuando se repite la muestra como ayuda
  const marcoMuestra = nivel > 0 ? 'animate-pulse border-amber-400' : 'border-slate-200'

  if (paso !== null && secuencia) {
    const ladoSecuencia = lado(2, 40)
    const actual = paso >= 0 ? secuencia[paso] : null
    const etiqueta = paso !== null && paso >= 0 ? etiquetasSecuencia?.[paso] : undefined
    return (
      <>
        <div className="flex flex-1 flex-col items-center justify-center gap-[2vmin] px-4 pb-2">
          {actual && (
            <div style={{ width: ladoSecuencia, height: ladoSecuencia }} className="flex items-center justify-center rounded-[2.5vmin] border-2 border-slate-200 bg-white shadow-sm">
              <Tarjeta estimulo={actual} url={urlImagen(imagenes, actual.concepto_imagen, fase, ensayo, alternar)} lado={ladoSecuencia} urlConcepto={urlConcepto} />
            </div>
          )}
          {actual && etiqueta && (
            <p className="rounded-full bg-amber-100 px-[3vmin] py-[1vmin] font-bold text-amber-800" style={{ fontSize: '5vmin' }}>
              {etiqueta}
            </p>
          )}
        </div>
        <div className="min-h-12 px-3 pb-2" />
      </>
    )
  }

  if (modoTexto) {
    return (
      <>
        {/* La frase en la mitad de arriba y las opciones en la de abajo, bien separadas
            (como la muestra y las comparaciones con imágenes); la frase, sobre fondo gris y
            sin sombra, se distingue de las opciones, que son botones */}
        <div className={`flex flex-1 flex-col overflow-y-auto px-4 pb-2 ${conMuestra ? '' : 'invisible'}`}>
          <div className="flex flex-1 flex-col items-center justify-center gap-[2.5vmin] py-[3vmin]">
          {apoyoVisual && cuadricula && <Cuadricula filas={cuadricula} />}
          {/* La muestra que se ve (escena, imagen o figura), encima de la frase */}
          {(escena || (!sinMuestra && esVisible(origen))) && (
            <span style={{ width: escena ? `calc(${ladoMuestra} * ${ANCHO_ESCENA})` : ladoMuestra, height: ladoMuestra }} className="flex items-center justify-center rounded-[2.5vmin] border-2 border-slate-200 bg-white shadow-sm">
              <Tarjeta estimulo={origen} url={urlMuestra} lado={ladoMuestra} urlConcepto={urlConcepto} />
            </span>
          )}
          <div
            className={`w-full max-w-[92vw] rounded-[2.5vmin] border-2 bg-slate-50 px-[4vmin] py-[3vmin] ${
              nivel > 0 ? 'animate-pulse border-amber-400' : claveSonando ? 'border-indigo-400 ring-[1vmin] ring-indigo-200' : 'border-slate-200'
            }`}
          >
            <p className="text-center font-medium leading-snug text-slate-800" style={{ fontSize: '5vmin' }}>
              {textoClave ?? textoOido(origen.nombre)}
            </p>
          </div>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center gap-[3vmin] py-[3vmin]">
          {/* Las opciones, una debajo de otra como en un test (con fichas, en fila) */}
          <div className={`w-full ${fichas ? 'flex max-w-[92vw] flex-wrap justify-center gap-[2.5vmin]' : 'flex max-w-[min(92vw,900px)] flex-col gap-[1.8vmin]'} ${conOpciones ? '' : 'invisible'}`}>
            {comparativos.map((c, i) => {
              const oculta = !c.esCorrecto && !visibles.has(c.claseId)
              return (
                <button
                  key={c.claseId}
                  type="button"
                  disabled={oculta}
                  onClick={() =>
                    listo &&
                    (ordenEsperado
                      ? tocarEnOrden(textoOido(c.estimulo.nombre))
                      : onElegir({ correcto: c.esCorrecto, respuesta: textoOido(c.estimulo.nombre), conAyudaPantalla: resaltadaPorDemora }))
                  }
                  style={fichas ? { width: ladoOpcion, height: ladoOpcion, ...estiloDistractor(c) } : { fontSize: '4.2vmin', ...estiloDistractor(c) }}
                  className={`${fichas ? 'flex items-center justify-center' : 'flex w-full items-center gap-[2.5vmin] px-[3vmin] py-[2vmin] text-left'} rounded-[2.5vmin] border-2 bg-white font-semibold leading-tight text-slate-800 shadow-sm transition-transform active:scale-[0.98] ${
                    oculta ? 'invisible' : ''
                  } ${
                    resaltada && c.esCorrecto
                      ? 'animate-pulse border-amber-400 ring-[1vmin] ring-amber-300'
                      : sonando === i
                        ? 'border-indigo-400 ring-[1vmin] ring-indigo-200'
                        : 'border-slate-200'
                  }`}
                >
                  {ordenEsperado && tocadas.includes(textoOido(c.estimulo.nombre)) && (
                    <span className="mr-[1.5vmin] inline-flex h-[6vmin] w-[6vmin] items-center justify-center rounded-full bg-indigo-600 align-middle text-[3.5vmin] font-bold text-white">
                      {tocadas.indexOf(textoOido(c.estimulo.nombre)) + 1}
                    </span>
                  )}
                  {fichas ? (
                    <Ficha nombre={textoOido(c.estimulo.nombre)} lado={ladoOpcion} />
                  ) : (
                    <>
                      <span className="shrink-0 font-bold text-slate-400">{String.fromCharCode(97 + i)})</span>
                      <span>{textoOido(c.estimulo.nombre)}</span>
                    </>
                  )}
                </button>
              )
            })}
          </div>
          {/* Sin audio, el hueco se reserva igual: la pantalla del elogio tiene la misma
              disposición y así la opción correcta no se mueve al marcarse en verde */}
          {sinAudio ? (
            <span className="invisible rounded-full border border-transparent px-[3vmin] py-[1vmin] text-[2.6vmin]">🔊 Escuchar</span>
          ) : (
            <button
              type="button"
              onClick={repetirSecuencia}
              className={`rounded-full border border-slate-200 px-[3vmin] py-[1vmin] text-[2.6vmin] text-slate-500 ${conOpciones ? '' : 'invisible'}`}
            >
              🔊 Escuchar
            </button>
          )}
          </div>
        </div>
        <div className="flex min-h-12 justify-end gap-2 px-3 pb-2" />
      </>
    )
  }

  return (
    <>
      <div className={`flex flex-1 flex-col items-center justify-center gap-[5vmin] overflow-hidden px-4 pb-2 ${conMuestra ? '' : 'invisible'}`}>
        <div className="flex flex-col items-center justify-center gap-[2vmin]">
          {(sinMuestra || muestraOida) && sinAudio ? null : sinMuestra || muestraOida ? (
            // Clave (o muestra oída): la misma tarjeta 🔊 que las opciones oídas
            <button
              type="button"
              onClick={oidasComoOpciones ? repetirSecuencia : sinMuestra ? hablar : tocarMuestra}
              style={{ width: ladoAudio, height: ladoAudio }}
              className={`flex items-center justify-center rounded-[2.5vmin] border-2 bg-white shadow-sm transition-transform active:scale-[0.98] ${
                nivel > 0 ? 'animate-pulse border-amber-400' : claveSonando ? 'border-indigo-400 ring-[1vmin] ring-indigo-200' : 'border-slate-200'
              }`}
              aria-label="Escuchar de nuevo"
            >
              <span className="leading-none" style={{ fontSize: `calc(${ladoAudio} * 0.38)` }}>
                🔊
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={tocarMuestra}
              style={{ width: esMuestraAncha(origen) ? `calc(${ladoMuestra} * ${ANCHO_ESCENA})` : ladoMuestra, height: ladoMuestra }}
              className={`flex items-center justify-center rounded-[2.5vmin] border-2 bg-white shadow-sm ${marcoMuestra}`}
            >
              <Tarjeta estimulo={origen} url={urlMuestra} lado={ladoMuestra} urlConcepto={urlConcepto} />
            </button>
          )}
          {/* Alumno lector: la clave también escrita, a la vista todo el ensayo */}
          {conTexto && textoClave && !textoArriba && (
            <p className="max-w-[80vw] text-center font-medium leading-snug text-slate-800" style={{ fontSize: hablante ? '5vmin' : '3.6vmin' }}>
              {textoClave}
            </p>
          )}
          {/* Hablante con apoyo visual: las fichas a la vista para señalarlas y nombrarlas */}
          {hablante && fichas && (
            <div className="flex flex-wrap justify-center gap-[2.5vmin] pt-[2vmin]">
              {comparativos.map((c) => (
                <span key={c.claseId} style={{ width: ladoOpcion, height: ladoOpcion }} className="flex items-center justify-center rounded-[2.5vmin] border-2 border-slate-200 bg-white">
                  <Ficha nombre={textoOido(c.estimulo.nombre)} lado={ladoOpcion} />
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Las opciones ocupan su sitio desde el principio para que nada se mueva */}
        {!respuestaOral && (
          <div className={`flex flex-col items-center gap-[2.5vmin] ${conOpciones ? '' : 'invisible'}`}>
            {textoArriba && <div className="w-[min(92vw,900px)] border-t-2 border-dashed border-slate-200" aria-hidden />}
            <div className="flex flex-wrap justify-center gap-[2.5vmin]">
              {comparativos.map((c, i) => {
                const oculta = !c.esCorrecto && !visibles.has(c.claseId)
                return (
                  <button
                    key={c.claseId}
                    type="button"
                    disabled={oculta}
                    onClick={() =>
                      listo &&
                      (ordenEsperado
                        ? tocarEnOrden(textoOido(c.estimulo.nombre))
                        : onElegir({ correcto: c.esCorrecto, respuesta: textoOido(c.estimulo.nombre), conAyudaPantalla: resaltadaPorDemora }))
                    }
                    style={{ width: ladoOpcion, height: ladoOpcion, ...estiloDistractor(c) }}
                    className={`relative flex items-center justify-center rounded-[2.5vmin] border-2 bg-white shadow-sm transition-transform active:scale-[0.98] ${
                      oculta ? 'invisible' : ''
                    } ${
                      resaltada && c.esCorrecto
                        ? 'animate-pulse border-amber-400 ring-[1vmin] ring-amber-300'
                        : sonando === i
                          ? 'border-indigo-400 ring-[1vmin] ring-indigo-200'
                          : 'border-slate-200'
                    }`}
                  >
                    {ordenEsperado && tocadas.includes(textoOido(c.estimulo.nombre)) && (
                      <span className="absolute left-[1vmin] top-[1vmin] inline-flex h-[6vmin] w-[6vmin] items-center justify-center rounded-full bg-indigo-600 text-[3.5vmin] font-bold text-white">
                        {tocadas.indexOf(textoOido(c.estimulo.nombre)) + 1}
                      </span>
                    )}
                    {oidasComoOpciones ? (
                      <span className="flex flex-col items-center gap-[1vmin]">
                        <span className="leading-none" style={{ fontSize: `calc(${ladoOpcion} * ${conTexto ? 0.28 : 0.38})` }}>
                          🔊
                        </span>
                        {conTexto && (
                          <span className="px-[1vmin] text-center font-medium leading-tight text-slate-800" style={{ fontSize: `calc(${ladoOpcion} * 0.11)` }}>
                            {textoOido(c.estimulo.nombre)}
                          </span>
                        )}
                      </span>
                    ) : (
                      <Tarjeta
                        estimulo={c.estimulo}
                        url={urlImagen(imagenes, c.estimulo.concepto_imagen, fase, ensayo, alternar)}
                        lado={ladoOpcion}
                        urlConcepto={urlConcepto}
                      />
                    )}
                  </button>
                )
              })}
            </div>
            {oidasComoOpciones && (
              <button
                type="button"
                onClick={repetirSecuencia}
                className={`rounded-full border border-slate-200 px-[3vmin] py-[1vmin] text-[2.2vmin] text-slate-500 ${listo ? '' : 'invisible'}`}
              >
                🔁 Repetir
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex min-h-12 justify-end gap-2 px-3 pb-2">
        {respuestaOral && conMuestra && (
          <>
            {hablante && esperada && (
              <button
                type="button"
                onPointerDown={() => setVerEsperada(true)}
                onPointerUp={() => setVerEsperada(false)}
                onPointerLeave={() => setVerEsperada(false)}
                onPointerCancel={() => setVerEsperada(false)}
                onContextMenu={(e) => e.preventDefault()}
                className="mr-auto rounded-lg border border-slate-200 bg-white px-3 py-1 text-sm text-slate-500 [touch-action:none]"
              >
                {verEsperada ? <span className="font-semibold text-slate-800">{textoOido(esperada)}</span> : '👁 Respuesta (mantener pulsado)'}
              </button>
            )}
            {/* Los marca el terapeuta: un toque basta */}
            <button
              type="button"
              onClick={() => onElegir({ correcto: true, respuesta: null, conAyudaPantalla: false, delTerapeuta: true })}
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700 active:bg-emerald-100"
            >
              ✓ Correcto
            </button>
            <button
              type="button"
              onClick={() => onElegir({ correcto: false, respuesta: null, conAyudaPantalla: false, delTerapeuta: true })}
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 active:bg-rose-100"
            >
              ✗ Incorrecto
            </button>
          </>
        )}
      </div>
    </>
  )
}

// Tras un acierto en entrenamiento, la muestra y la opción elegida siguen a la
// vista (resaltada en verde) mientras suena el elogio, para que el refuerzo
// llegue contiguo a la relación; las demás opciones desaparecen sin mover nada
function Retroalimentacion({
  origen,
  comparativos,
  fase,
  ensayo,
  imagenes,
  consigna,
  sinMuestra: sinMuestraForzada,
  conTexto,
}: {
  origen: EstimuloTablet
  comparativos: ComparativoTablet[]
  fase: string
  ensayo: number
  imagenes: ImagenesBanco
  consigna: string | null
  sinMuestra: boolean
  conTexto: boolean
}) {
  const muestraOida = esOido(origen)
  const oidas = comparativos.length > 1 && comparativos.every((c) => esOido(c.estimulo))
  const respuestaOral = !oidas && comparativos.some((c) => esOido(c.estimulo))
  const escena = esMuestraEscena(origen)
  const sinMuestra = !esMuestraFija(origen) && (sinMuestraForzada || (fase === 'transformacion_funciones' && !respuestaOral))
  const ladoOpcion = lado(Math.max(comparativos.length, 2), 34)
  // La escena, del mismo tamaño que en la presentación, para que nada se mueva
  const ladoEscena = lado(2, 28)
  const alternar = useContext(AlternarEjemplares)
  const urlConcepto = (concepto: string) => urlImagen(imagenes, concepto, fase, ensayo, alternar)
  const textoClave = consigna ?? (muestraOida ? textoOido(origen.nombre) : null)
  const textoArriba = conTexto && !!textoClave && !sinMuestra && !muestraOida && !respuestaOral
  if (oidas && conTexto) {
    return (
      <>
        <div className="flex flex-1 flex-col overflow-y-auto px-4 pb-2">
          <div className="flex flex-1 flex-col items-center justify-center gap-[2.5vmin] py-[3vmin]">
          {(escena || (!sinMuestra && esVisible(origen))) && (
            <span style={{ width: escena ? `calc(${ladoEscena} * ${ANCHO_ESCENA})` : ladoEscena, height: ladoEscena }} className="flex items-center justify-center rounded-[2.5vmin] border-2 border-slate-200 bg-white shadow-sm">
              <Tarjeta estimulo={origen} url={urlImagen(imagenes, origen.concepto_imagen, fase, ensayo, alternar)} lado={ladoEscena} urlConcepto={urlConcepto} />
            </span>
          )}
          <div className="w-full max-w-[92vw] rounded-[2.5vmin] border-2 border-slate-200 bg-slate-50 px-[4vmin] py-[3vmin]">
            <p className="text-center font-medium leading-snug text-slate-800" style={{ fontSize: '5vmin' }}>
              {textoClave ?? textoOido(origen.nombre)}
            </p>
          </div>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center gap-[3vmin] py-[3vmin]">
          <div className="flex w-full max-w-[min(92vw,900px)] flex-col gap-[1.8vmin]">
            {comparativos.map((c, i) => (
              <div
                key={c.claseId}
                style={{ fontSize: '4.2vmin' }}
                className={`flex w-full items-center gap-[2.5vmin] rounded-[2.5vmin] border-2 bg-white px-[3vmin] py-[2vmin] text-left font-semibold leading-tight text-slate-800 shadow-sm ${
                  c.esCorrecto ? 'border-emerald-500 ring-[1vmin] ring-emerald-300' : 'invisible'
                }`}
              >
                <span className="shrink-0 font-bold text-slate-400">{String.fromCharCode(97 + i)})</span>
                <span>{textoOido(c.estimulo.nombre)}</span>
              </div>
            ))}
          </div>
          <span className="invisible rounded-full border border-transparent px-[3vmin] py-[1vmin] text-[2.6vmin]">🔊 Escuchar</span>
          </div>
        </div>
        <div className="min-h-12 px-3 pb-2" />
      </>
    )
  }
  return (
    <>
      <div className="flex flex-1 flex-col items-center justify-center gap-[5vmin] overflow-hidden px-4 pb-2">
        <div className="flex flex-col items-center justify-center gap-[2vmin]">
          <div
            style={{
              width: escena ? `calc(${ladoEscena} * ${ANCHO_ESCENA})` : esMuestraAncha(origen) ? `calc(${ladoOpcion} * ${ANCHO_ESCENA})` : ladoOpcion,
              height: escena ? ladoEscena : ladoOpcion,
            }}
            className="flex items-center justify-center rounded-[2.5vmin] border-2 border-slate-200 bg-white shadow-sm"
          >
            {sinMuestra || muestraOida ? (
              <span className="leading-none" style={{ fontSize: `calc(${ladoOpcion} * 0.38)` }}>
                🔊
              </span>
            ) : (
              <Tarjeta estimulo={origen} url={urlImagen(imagenes, origen.concepto_imagen, fase, ensayo, alternar)} lado={escena ? ladoEscena : ladoOpcion} urlConcepto={urlConcepto} />
            )}
          </div>
          {conTexto && textoClave && !textoArriba && (
            <p className="max-w-[80vw] text-center font-medium leading-snug text-slate-800" style={{ fontSize: '3.6vmin' }}>
              {textoClave}
            </p>
          )}
        </div>
        {!respuestaOral && (
          <div className="flex flex-col items-center gap-[2.5vmin]">
          {textoArriba && <div className="w-[min(92vw,900px)] border-t-2 border-dashed border-slate-200" aria-hidden />}
          <div className="flex flex-wrap justify-center gap-[2.5vmin]">
            {comparativos.map((c) => (
              <div
                key={c.claseId}
                style={{ width: ladoOpcion, height: ladoOpcion }}
                className={`flex items-center justify-center rounded-[2.5vmin] border-2 bg-white shadow-sm ${
                  c.esCorrecto ? 'border-emerald-500 ring-[1vmin] ring-emerald-300' : 'invisible'
                }`}
              >
                {oidas ? (
                  <span className="flex flex-col items-center gap-[1vmin]">
                    <span className="leading-none" style={{ fontSize: `calc(${ladoOpcion} * ${conTexto ? 0.28 : 0.38})` }}>
                      🔊
                    </span>
                    {conTexto && (
                      <span className="px-[1vmin] text-center font-medium leading-tight text-slate-800" style={{ fontSize: `calc(${ladoOpcion} * 0.11)` }}>
                        {textoOido(c.estimulo.nombre)}
                      </span>
                    )}
                  </span>
                ) : (
                  <Tarjeta
                    estimulo={c.estimulo}
                    url={urlImagen(imagenes, c.estimulo.concepto_imagen, fase, ensayo, alternar)}
                    lado={ladoOpcion}
                    urlConcepto={urlConcepto}
                  />
                )}
              </div>
            ))}
          </div>
          </div>
        )}
      </div>
      <div className="min-h-12 px-3 pb-2" />
    </>
  )
}

// Un ensayo (se monta de nuevo en cada uno). Con ayudas de menor a mayor,
// cada error sube un nivel de ayuda sobre la misma presentación; un acierto con
// ayuda da paso al ensayo de transferencia (el mismo, sin ayuda), que no escala.
// Con corrección del error (entrenamiento sin ayudas de menor a mayor): tras un
// error se modela la respuesta (la secuencia otra vez con sus rótulos y solo la
// correcta, resaltada) y se repite el ensayo sin ayuda. El ensayo cuenta como
// error; la repetición se guarda como ensayo de transferencia (Barry, Neufeld y
// Stewart, 2024; Rodgers e Iwata, 1991).
function EnsayoTablet({
  origen,
  comparativos,
  fase,
  ensayo,
  imagenes,
  apoyo,
  observacion,
  menorAMayor,
  consigna,
  sinMuestra,
  seleccionOida,
  conTexto,
  pausa,
  sinVozAutomatica,
  sinAudio,
  secuencia,
  correccion,
  etiquetasSecuencia,
  hablante,
  apoyoVisual,
  cuadricula,
  ordenEsperado,
  onResponder,
  onMuestra,
  onPrimeraRespuesta,
}: {
  origen: EstimuloTablet
  comparativos: ComparativoTablet[]
  fase: string
  ensayo: number
  imagenes: ImagenesBanco
  apoyo: ApoyoTablet | null
  observacion: boolean
  menorAMayor: boolean
  consigna: string | null
  sinMuestra: boolean
  seleccionOida: boolean
  conTexto: boolean
  pausa: number
  sinVozAutomatica: boolean
  sinAudio: boolean
  secuencia?: EstimuloTablet[]
  correccion: boolean
  etiquetasSecuencia?: string[]
  hablante: boolean
  apoyoVisual: boolean
  cuadricula: string[][] | null
  ordenEsperado?: string[]
  onResponder: (r: RespuestaTablet) => void
  onMuestra: () => void
  onPrimeraRespuesta: () => void
}) {
  const [nivel, setNivel] = useState(0)
  const [transferencia, setTransferencia] = useState(false)
  const [modelo, setModelo] = useState(false)
  const primera = useRef<string | null>(null)
  const inicioTransferencia = useRef(0)
  const nDistractores = comparativos.filter((c) => !c.esCorrecto).length

  const elegir = (e: Eleccion) => {
    if (transferencia) {
      onResponder({
        correcto: false,
        respuesta: primera.current,
        conAyudaPantalla: false,
        nivelAyuda: menorAMayor ? nivel : undefined,
        transferencia: { correcto: e.correcto, respuesta: e.respuesta, latenciaMs: Date.now() - inicioTransferencia.current },
      })
      return
    }
    // Modelo de la corrección: solo está la correcta; al tocarla, se repite el ensayo
    if (modelo) {
      if (!e.correcto) return
      setModelo(false)
      setTransferencia(true)
      return
    }
    if (nivel === 0) onPrimeraRespuesta()
    // Sin modelo cuando puntúa el terapeuta (la respuesta es oral: no hay opciones que dejar)
    if (!menorAMayor && !e.correcto && correccion && !e.delTerapeuta) {
      primera.current = e.respuesta
      setModelo(true)
      return
    }
    if (!menorAMayor || (e.correcto && nivel === 0)) {
      onResponder(e)
      return
    }
    if (e.correcto) {
      setTransferencia(true)
      return
    }
    if (nivel === 0) primera.current = e.respuesta
    setNivel(siguienteNivel(nivel, nDistractores))
  }

  return (
    <Presentacion
      key={transferencia ? 'transferencia' : modelo ? 'modelo' : 'ensayo'}
      origen={origen}
      comparativos={comparativos}
      fase={fase}
      ensayo={ensayo}
      imagenes={imagenes}
      apoyo={transferencia ? null : apoyo}
      observacion={observacion}
      nivel={transferencia ? 0 : modelo ? 5 : nivel}
      consigna={consigna}
      sinMuestra={sinMuestra}
      seleccionOida={seleccionOida}
      conTexto={conTexto}
      pausa={transferencia ? PAUSA_ENTRE_ENSAYOS : pausa}
      sinVozAutomatica={sinVozAutomatica}
      sinAudio={sinAudio}
      secuencia={modelo || (correccion && transferencia) ? secuencia : transferencia || nivel > 0 ? undefined : secuencia}
      etiquetasSecuencia={modelo ? etiquetasSecuencia : undefined}
      hablante={hablante}
      apoyoVisual={apoyoVisual}
      cuadricula={cuadricula}
      ordenEsperado={ordenEsperado}
      onElegir={elegir}
      onOpciones={
        modelo
          ? () => {}
          : transferencia
          ? () => {
              inicioTransferencia.current = Date.now()
            }
          : onMuestra
      }
    />
  )
}

export default function PantallaTablet({
  origen,
  comparativos,
  fase,
  ensayo,
  total,
  imagenes,
  apoyo = null,
  observacion = false,
  menorAMayor = false,
  consigna = null,
  sinMuestra = false,
  seleccionOida = false,
  conTexto = false,
  infantil = false,
  alternarEjemplares = false,
  sinVozAutomatica = false,
  sinAudio = false,
  secuencia,
  correccion = false,
  ayudasPosibles = null,
  etiquetasSecuencia,
  hablante = false,
  apoyoVisual = false,
  cuadricula = null,
  ordenEsperado,
  instrucciones,
  notaTerapeuta,
  etiquetaFase,
  onResponder,
  onMuestra,
  onPrimeraRespuesta,
  onSalir,
}: {
  origen: EstimuloTablet
  comparativos: ComparativoTablet[]
  fase: string
  ensayo: number
  total: number
  imagenes: ImagenesBanco
  apoyo?: ApoyoTablet | null
  // Respuesta de observación y ayudas de menor a mayor dentro del ensayo
  observacion?: boolean
  menorAMayor?: boolean
  consigna?: string | null
  sinMuestra?: boolean
  // Tests con respuesta oral por selección entre palabras oídas
  seleccionOida?: boolean
  // Clave y opciones oídas también en texto (alumno lector)
  conTexto?: boolean
  // App infantil (familias y escuelas): sin los controles del terapeuta; solo
  // una salida que hay que mantener pulsada
  infantil?: boolean
  // Alternar las fotos 1 y 2 de cada concepto entre ensayos (opción del programa)
  alternarEjemplares?: boolean
  // Clase sin voz grabada (generada): no se lee sola; «🔊 Escuchar» la lee con la voz del dispositivo
  sinVozAutomatica?: boolean
  // Programa sin audio: nada se lee (ni a petición); solo suena el elogio
  sinAudio?: boolean
  // Imágenes que se presentan de una en una antes de las opciones (orden en que aparecen)
  secuencia?: EstimuloTablet[]
  // Corrección del error en entrenamiento (modelo y repetición sin ayuda)
  correccion?: boolean
  // «Ayudas sugeridas» del programa (se marcan y explican en el menú de ayuda)
  ayudasPosibles?: string | null
  // Rótulos de la secuencia al corregir («antes», «después»)
  etiquetasSecuencia?: string[]
  // Respuesta de hablante: sin opciones; el terapeuta puntúa (respuesta esperada oculta)
  // Lo que tiene que hacer y decir el terapeuta (botón «Instrucciones»); sin él, se forma con la consigna
  // Nota discreta para el terapeuta en la barra de arriba (p. ej. la pregunta que toca)
  // Nombre del paso en la barra de arriba (si no, el de la fase)
  etiquetaFase?: string
  notaTerapeuta?: string
  instrucciones?: string
  hablante?: boolean
  // Fichas iguales con el nombre debajo (apoyo visual de los programas verbales)
  apoyoVisual?: boolean
  // Cuadrícula de apoyo de los programas espaciales
  cuadricula?: string[][] | null
  // Respuesta de ordenar: tocar las opciones en este orden
  ordenEsperado?: string[]
  onResponder: (correcto: boolean, ayuda: string, respuesta: string | null, extra: Pick<RespuestaTablet, 'nivelAyuda' | 'transferencia'>) => void
  // Salen las opciones: desde aquí se mide la latencia
  onMuestra: () => void
  // Primera respuesta del alumno (fija la latencia aunque luego haya ayudas)
  onPrimeraRespuesta: () => void
  onSalir: () => void
}) {
  const [ayuda, setAyuda] = useState<string | null>(null)
  const [menuAyuda, setMenuAyuda] = useState(false)
  const [menuVoz, setMenuVoz] = useState(false)
  // Consigna escrita y muestra e opciones que se ven: la dice el terapeuta; botón para consultarla
  // Abierto en un ensayo concreto: al pasar al siguiente se cierra solo
  const consignaEnBoton = !!instrucciones || (conTexto && !!consigna && esVisible(origen) && !hablante && comparativos.some((c) => esVisible(c.estimulo)))
  // La instrucción para el terapeuta, siempre a la vista en la barra superior (lo que
  // tiene que señalar y decir; en los tests, que no ayude ni refuerce)
  const instruccionArriba = consignaEnBoton
    ? `${instrucciones ?? `Señale la muestra y diga «${consigna}».`}${fase !== 'entrenamiento' ? ' No dé ayudas ni refuerce su respuesta.' : ''}`
    : null
  // Elogio hablado («¡Muy bien!») al acertar en entrenamiento; en la app
  // infantil lo dice la propia sesión
  const [elogios, setElogios] = useState(leerElogios)
  useEffect(() => {
    precargarElogios()
  }, [])

  // Acierto en entrenamiento: se congela el ensayo (muestra y opción correcta)
  // mientras suena el elogio; el ensayo siguiente empieza al terminar. La
  // respuesta se registra en el momento del toque (la latencia no cambia)
  const [retro, setRetro] = useState<{ origen: EstimuloTablet; comparativos: ComparativoTablet[]; consigna: string | null; ensayo: number } | null>(null)

  // Pausa antes de la muestra siguiente: más corta tras un acierto en
  // entrenamiento, porque el elogio ya separa los ensayos (intervalos cortos
  // tras el reforzador aceleran la adquisición; Koegel, Dunlap y Dyer, 1980).
  // Tras un error y en los tests, la de siempre (igual aciertes o falles)
  const [pausaSiguiente, setPausaSiguiente] = useState(PAUSA_ENTRE_ENSAYOS)
  // Tras puntuar el terapeuta: resultado a la vista hasta que pulse «Siguiente ensayo»
  const [esperandoSiguiente, setEsperandoSiguiente] = useState<{ correcto: boolean } | null>(null)

  // Economía de fichas (solo terapeuta y entrenamiento): una estrella por acierto,
  // la última encendida destella, y al acabar el bloque una pantalla de premio
  // mientras el terapeuta da el reforzador de respaldo
  const [refuerzo, setRefuerzo] = useState<PreferenciasRefuerzo>(leerRefuerzo)
  const conFichas = !infantil && refuerzo.fichas && fase === 'entrenamiento'
  // Aciertos seguidos sin elogio (refuerzo intermitente)
  const sinRefuerzo = useRef({ n: 0 })
  const [aciertos, setAciertos] = useState(0)
  const [destello, setDestello] = useState<number | null>(null)
  const [premio, setPremio] = useState<number | null>(null)
  // Registro pendiente mientras se ve el premio: se hace al pulsar «Continuar»
  const alContinuar = useRef<(() => void) | null>(null)

  const responder = ({ correcto, respuesta, conAyudaPantalla, nivelAyuda, transferencia, delTerapeuta }: RespuestaTablet) => {
    // Si puntúa el terapeuta un error en la enseñanza, el ensayo siguiente espera a
    // «Siguiente ensayo» (tiempo para corregir); si no, sigue solo
    if (delTerapeuta && !correcto && fase === 'entrenamiento' && ensayo < total - 1) setEsperandoSiguiente({ correcto })
    setPausaSiguiente(!infantil && correcto && fase === 'entrenamiento' ? PAUSA_TRAS_ELOGIO : PAUSA_ENTRE_ENSAYOS)
    // La ayuda anotada solo cuenta en un acierto (un error se registra sin ayuda);
    // un acierto después de resaltarse la correcta es un acierto con ayuda visual
    const registrar = () =>
      onResponder(correcto, !correcto ? 'independiente' : (ayuda ?? (conAyudaPantalla ? 'visual' : 'independiente')), respuesta, {
        nivelAyuda,
        transferencia,
      })
    setAyuda(null)
    const ultimo = ensayo >= total - 1
    const aciertosTotales = aciertos + (correcto && fase === 'entrenamiento' ? 1 : 0)
    // En el último ensayo, con fichas, la pantalla de premio antes de pasar a los resultados
    const cerrar = () => {
      if (conFichas && ultimo) {
        // Las estrellas se quedan a la vista hasta que el terapeuta pulse «Continuar»,
        // para dar el reforzador de respaldo enseñándoselas
        alContinuar.current = registrar
        setPremio(aciertosTotales)
      } else registrar()
    }
    if (!infantil && correcto && fase === 'entrenamiento') {
      if (conFichas) {
        setAciertos(aciertosTotales)
        setDestello(aciertosTotales - 1)
        setTimeout(() => setDestello(null), 700)
      }
      // Intermitente: elogio y sonido solo en algunos aciertos (las estrellas, en todos)
      const reforzar = tocaReforzar(refuerzo.intermitente, sinRefuerzo.current)
      if (refuerzo.sonido && reforzar) sonarAcierto()
      // Como hablante (puntúa el terapeuta) no se enseña la opción correcta: solo el elogio
      if (!delTerapeuta) setRetro({ origen, comparativos, consigna, ensayo })
      const fin = elogios && reforzar ? Promise.all([decirElogio(), esperar(900)]) : esperar(900)
      // En el último ensayo del bloque, el registro (que cierra la tableta y
      // pasa a los resultados) espera a que termine el elogio. La latencia ya
      // quedó fijada en el primer toque
      void fin.then(() => {
        if (ultimo) cerrar()
        else setRetro(null)
      })
      if (ultimo) return
    }
    if (ultimo) cerrar()
    else registrar()
  }

  return (
    <AlternarEjemplares.Provider value={alternarEjemplares}>
    <div className="fixed inset-0 z-50 flex select-none flex-col bg-white">
      {infantil ? (
        <div className="flex justify-end px-3 pt-2">
          <BotonLargo onActivar={onSalir} className="border border-slate-200 !bg-transparent text-slate-300">
            ✕
          </BotonLargo>
        </div>
      ) : (
      <div className="flex items-start justify-between gap-2 px-3 pt-2">
        <p className="min-w-0 flex-1 text-[11px] text-slate-300">
          {etiquetaFase ?? NOMBRE_FASE_SECUENCIA[fase as FaseSecuencia] ?? (fase === 'generalizacion' ? 'Sonda de generalización' : fase === 'mantenimiento' ? 'Sonda de mantenimiento' : fase === 'linea_base' ? 'Sonda de línea base' : fase)} ·{' '}
          {ensayo + 1}/{total}
          {instruccionArriba ? (
            <span className="ml-2 text-[15px] text-slate-600">{instruccionArriba}</span>
          ) : (
            notaTerapeuta && <span className="ml-2 text-[13px] text-slate-500">{notaTerapeuta}</span>
          )}
          {apoyo && <span className="ml-2">· {apoyo.nombre}</span>}
          {ayuda && <span className="ml-2 font-semibold text-amber-500">ayuda: {etiquetaAyuda(ayuda)}</span>}
        </p>
        <span className="relative flex gap-2">
          <BotonLargo onActivar={() => setMenuAyuda(true)} className="border border-slate-200 !bg-transparent">
            Ayuda
          </BotonLargo>
          <BotonLargo onActivar={() => setMenuVoz(true)} className="border border-slate-200 !bg-transparent">
            {infantil ? 'Voz' : 'Voz y refuerzo'}
          </BotonLargo>
          <BotonLargo onActivar={onSalir} className="border border-slate-200 !bg-transparent">
            Salir
          </BotonLargo>
        </span>
      </div>
      )}

      {retro ? (
        <Retroalimentacion
          origen={retro.origen}
          comparativos={retro.comparativos}
          fase={fase}
          ensayo={retro.ensayo}
          imagenes={imagenes}
          consigna={retro.consigna}
          sinMuestra={sinMuestra}
          conTexto={conTexto}
        />
      ) : esperandoSiguiente ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-[3vmin] px-4">
          <p className={`font-semibold ${esperandoSiguiente.correcto ? 'text-emerald-600' : 'text-rose-600'}`} style={{ fontSize: '3vmin' }}>
            {esperandoSiguiente.correcto ? '✓ Registrado como correcto' : '✗ Registrado como incorrecto'}
          </p>
          <BotonLargo onActivar={() => setEsperandoSiguiente(null)} className="border border-slate-200">
            Siguiente ensayo (mantener pulsado)
          </BotonLargo>
        </div>
      ) : (
      <EnsayoTablet
        key={ensayo}
        origen={origen}
        comparativos={comparativos}
        fase={fase}
        ensayo={ensayo}
        imagenes={imagenes}
        apoyo={apoyo}
        observacion={observacion}
        menorAMayor={menorAMayor && !hablante && !ordenEsperado}
        consigna={consigna}
        sinMuestra={sinMuestra}
        seleccionOida={seleccionOida}
        conTexto={conTexto}
        pausa={pausaSiguiente}
        sinVozAutomatica={sinVozAutomatica}
        sinAudio={sinAudio}
        secuencia={secuencia}
        correccion={correccion && fase === 'entrenamiento' && !menorAMayor && !hablante && !ordenEsperado}
        etiquetasSecuencia={etiquetasSecuencia}
        hablante={hablante}
        apoyoVisual={apoyoVisual}
        cuadricula={cuadricula}
        ordenEsperado={ordenEsperado}
        onResponder={responder}
        onMuestra={onMuestra}
        onPrimeraRespuesta={onPrimeraRespuesta}
      />
      )}

      {/* Estrellas abajo, centradas en su propia fila: no compiten con los controles del
          terapeuta y la fila es la misma en el ensayo y en el elogio, así que nada se mueve */}
      {conFichas && (
        <div className="flex flex-wrap items-center justify-center gap-[0.8vmin] px-3 pb-[1.5vmin]" aria-label={`${aciertos} estrellas`}>
          {Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              className={`leading-none transition-transform duration-300 ${i < aciertos ? 'text-amber-400' : 'text-slate-200'} ${destello === i ? 'scale-150' : ''}`}
              style={{ fontSize: total > 12 ? '3.4vmin' : '4.6vmin' }}
            >
              ★
            </span>
          ))}
        </div>
      )}

      {premio !== null && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-[3vmin] bg-white">
          <span className="animate-bounce leading-none text-amber-400" style={{ fontSize: '22vmin' }}>
            ★
          </span>
          <p className="font-bold text-slate-800" style={{ fontSize: '7vmin' }}>
            ¡{premio} {premio === 1 ? 'estrella' : 'estrellas'}!
          </p>
          <div className="flex flex-wrap justify-center gap-[0.8vmin] px-4">
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className={`leading-none ${i < premio ? 'text-amber-400' : 'text-slate-200'}`} style={{ fontSize: total > 12 ? '4vmin' : '5.5vmin' }}>
                ★
              </span>
            ))}
          </div>
          <BotonLargo
            onActivar={() => {
              const registrar = alContinuar.current
              alContinuar.current = null
              registrar?.()
            }}
            className="mt-[2vmin] border border-slate-200"
          >
            Continuar (mantener pulsado)
          </BotonLargo>
        </div>
      )}

      {menuVoz && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-sm space-y-2 rounded-2xl bg-white p-4 text-sm">
            {infantil ? (
              <AjustesVoz />
            ) : (
              <AjustesRefuerzo
                onCambio={({ elogios: e, refuerzo: r }) => {
                  setElogios(e)
                  setRefuerzo(r)
                }}
              />
            )}
            <button onClick={() => setMenuVoz(false)} className="w-full rounded-lg px-3 py-2 text-slate-500">
              Volver
            </button>
          </div>
        </div>
      )}

      {menuAyuda && (
        <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4">
          <div className="w-full max-w-lg space-y-2 rounded-2xl bg-white p-4 text-sm">
            <p className="font-semibold text-slate-800">Ayuda en este ensayo</p>
            <SelectorAyuda
              elegida={ayuda}
              sugeridas={ayudasDelPrograma(ayudasPosibles)}
              // Con una ayuda automática en pantalla, la visual manual sobra
              ocultar={apoyo || menorAMayor ? ['visual'] : []}
              onElegir={(v) => {
                setAyuda(v)
                setMenuAyuda(false)
              }}
            />
          </div>
        </div>
      )}
    </div>
    </AlternarEjemplares.Provider>
  )
}

// Entrenamiento observacional de tipo respondiente (Leader, Barnes y Smeets, 1996;
// Luciano et al., 2009, apartado 5): antes del bloque, cada muestra aparece junto a
// su pareja, sin respuesta, con «Este va con este». No se registra: prepara el
// entrenamiento por igualación, que es el que cuenta para el dominio
const EMPAREJADA_VISIBLE = 3000
const EMPAREJADA_ENTRE = 1000
export function Emparejamiento({
  pares,
  imagenes,
  sinAudio = false,
  onTerminar,
}: {
  pares: { a: EstimuloTablet; b: EstimuloTablet }[]
  imagenes: ImagenesBanco
  sinAudio?: boolean
  onTerminar: () => void
}) {
  const [indice, setIndice] = useState(0)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    if (indice >= pares.length) {
      onTerminar()
      return
    }
    if (!sinAudio) void decirFraseRft('Este va con este')
    const t1 = setTimeout(() => setVisible(false), EMPAREJADA_VISIBLE)
    const t2 = setTimeout(() => {
      setVisible(true)
      setIndice((i) => i + 1)
    }, EMPAREJADA_VISIBLE + EMPAREJADA_ENTRE)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
    // Solo al cambiar de pareja
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indice])
  const par = pares[indice]
  const l = lado(2, 42)
  const urlConcepto = (c: string) => urlImagen(imagenes, c, 'entrenamiento')
  return (
    <div className="fixed inset-0 z-50 flex select-none flex-col bg-white">
      <div className="flex items-center justify-between px-3 pt-2 text-xs text-slate-400">
        <span>Emparejamiento sin respuesta · {Math.min(indice + 1, pares.length)}/{pares.length}</span>
        <BotonLargo onActivar={onTerminar} className="border border-slate-200 !bg-transparent text-slate-400">
          Saltar
        </BotonLargo>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-[4vmin]">
        {par && visible && (
          <>
            <div className="flex items-center gap-[4vmin]">
              {[par.a, par.b].map((e, i) => (
                <div key={i} className="flex items-center justify-center rounded-3xl border-2 border-slate-200 bg-white" style={{ width: l, height: l }}>
                  <Tarjeta estimulo={e} url={urlImagen(imagenes, e.concepto_imagen, 'entrenamiento')} lado={l} urlConcepto={urlConcepto} />
                </div>
              ))}
            </div>
            <p className="text-[4vmin] font-medium text-slate-700">Este va con este</p>
          </>
        )}
      </div>
    </div>
  )
}
