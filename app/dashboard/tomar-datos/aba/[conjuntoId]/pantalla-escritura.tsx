'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import BotonLargo from '../../../boton-largo'
import AjustesVoz from '../../../ajustes-voz'
import { decirFraseRft } from '../../../voz'
import { aPixeles, remuestrear, type Plantilla, type Punto } from '../../../escritura/trazos'
import { puntuar, type Puntuacion } from '../../../escritura/puntuar'
import { ALTURA, ANCHO_BANDA, consignaPaso, esCopia, type ActividadTrazo, type TrazoGuardado } from '../../../escritura/actividad'

// Escribir en la tableta (se monta de nuevo en cada ensayo). El alumno traza con
// el dedo o el lápiz sobre la pauta del paso que toca: 1 repasa el trazo, 2 los
// puntos, 3 va del inicio al final siguiendo la flecha, 4 copia del modelo y 5
// lo hace de memoria (el modelo se ve, se tapa y se destapa al acabar). Con
// «Terminado», la app puntúa (puntuar.ts) y el terapeuta confirma o cambia la
// nota. Tras un error, si toca corregir, la tableta dibuja el modelo despacio y
// el alumno lo repite (Trap y otros, 1978).

const COLOR = { pauta: '#d7e0e2', guia: '#9aa9ad', banda: '#e3eff1', bien: '#0F4C5C', fuera: '#b7c2c5', inicio: '#1f7a4d', fin: '#E07A5F', tapa: '#e8eef0' }
const T_VER_MODELO = 3000
const T_ANIMAR = 1600

type Fase = 'ver' | 'trazar' | 'resultado' | 'modelo' | 'repetir'
type Geometria = { modelo: Punto[][]; muestras: Punto[]; banda: number; h: number; x0: number; y0: number; caja: { x: number; y: number; w: number; h: number } | null }

export type RespuestaEscritura = { correcto: boolean; latenciaMs: number; trazo: TrazoGuardado; correccion?: { bien: boolean } }

function geometria(plantilla: Plantilla, actividad: ActividadTrazo, W: number, H: number): Geometria {
  const copia = esCopia(actividad.paso)
  // Al copiar, el modelo va arriba a la izquierda y la pauta ocupa el resto
  const zonaY = copia ? H * 0.3 : 0
  const zonaH = H - zonaY
  // Lo que ocupa el modelo en vertical, con las letras que suben o bajan del renglón
  const { yMin, alto } = extension(plantilla)
  let h = (ALTURA[actividad.tamano] * zonaH) / Math.max(1, alto * 0.8)
  if (plantilla.ancho * h > W * 0.86) h = (W * 0.86) / plantilla.ancho
  const x0 = (W - plantilla.ancho * h) / 2
  const y0 = zonaY + (zonaH - alto * h) / 2 - yMin * h
  const modelo = aPixeles(plantilla, h, x0, y0)
  // Con minúsculas (tres renglones) las letras son más finas: la banda, más estrecha
  const factor = (plantilla.renglones?.length ?? 2) > 2 ? 0.6 : 1
  const banda = Math.max(10, ANCHO_BANDA[actividad.banda] * factor * Math.min(h, ALTURA[actividad.tamano] * zonaH))
  let caja: Geometria['caja'] = null
  if (copia) {
    const hm = Math.min((H * 0.22) / alto, (W * 0.4) / Math.max(plantilla.ancho, 0.4))
    caja = { x: 24, y: H * 0.04, w: Math.max(plantilla.ancho * hm, 6) + 32, h: hm * alto + 32 }
  }
  return { modelo, muestras: modelo.flatMap((t) => remuestrear(t, 3)), banda, h, x0, y0, caja }
}

// Altura que ocupa la plantilla (unidad = la pauta de 0 a 1)
function extension(p: Plantilla) {
  const ys = [...p.trazos.flat().map((q) => q[1]), ...(p.renglones ?? [0, 1])]
  const yMin = Math.min(...ys)
  return { yMin, alto: Math.max(...ys) - yMin }
}

const distanciaMinima = (p: Punto, puntos: Punto[]) => puntos.reduce((d, q) => Math.min(d, Math.hypot(p[0] - q[0], p[1] - q[1])), Infinity)

function trazar(ctx: CanvasRenderingContext2D, t: Punto[]) {
  ctx.beginPath()
  t.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.stroke()
}

function flecha(ctx: CanvasRenderingContext2D, desde: Punto, hacia: Punto, largo: number) {
  const a = Math.atan2(hacia[1] - desde[1], hacia[0] - desde[0])
  const fin: Punto = [desde[0] + Math.cos(a) * largo, desde[1] + Math.sin(a) * largo]
  ctx.beginPath()
  ctx.moveTo(desde[0], desde[1])
  ctx.lineTo(fin[0], fin[1])
  ctx.moveTo(fin[0], fin[1])
  ctx.lineTo(fin[0] - Math.cos(a - 0.5) * largo * 0.35, fin[1] - Math.sin(a - 0.5) * largo * 0.35)
  ctx.moveTo(fin[0], fin[1])
  ctx.lineTo(fin[0] - Math.cos(a + 0.5) * largo * 0.35, fin[1] - Math.sin(a + 0.5) * largo * 0.35)
  ctx.stroke()
}

export default function PantallaEscritura({
  actividad,
  plantilla,
  concepto,
  ensayo,
  total,
  conFeedback,
  correccionPosible,
  soloLapiz,
  sugerencia = false,
  dictado = false,
  consignaHablada = null,
  onResponder,
  onSalir,
}: {
  actividad: ActividadTrazo
  plantilla: Plantilla
  concepto: string
  ensayo: number
  total: number
  // En línea base y en sondas no hay color al trazar ni corrección
  conFeedback: boolean
  correccionPosible: boolean
  soloLapiz: boolean
  // En letras y palabras la nota automática es solo una sugerencia para el terapeuta
  sugerencia?: boolean
  // Al dictado: sin modelo a la vista hasta acabar, y la consigna es la del programa («Escribe…»)
  dictado?: boolean
  consignaHablada?: string | null
  onResponder: (r: RespuestaEscritura) => void
  onSalir: () => void
}) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const marco = useRef<HTMLDivElement>(null)
  const [tam, setTam] = useState<{ W: number; H: number } | null>(null)
  const [fase, setFase] = useState<Fase>(actividad.paso === 5 && !dictado ? 'ver' : 'trazar')
  const [dibujo, setDibujo] = useState<Punto[][]>([])
  const [primerIntento, setPrimerIntento] = useState<Punto[][] | null>(null)
  const [nota, setNota] = useState<Puntuacion | null>(null)
  const [elegido, setElegido] = useState<boolean | null>(null)
  const [menuVoz, setMenuVoz] = useState(false)
  const [animado, setAnimado] = useState(0)
  const trazoActual = useRef<Punto[] | null>(null)
  const lapizActivo = useRef(false)
  const inicio = useRef(0)
  const latencia = useRef<number | null>(null)

  const geo = useMemo(() => (tam ? geometria(plantilla, actividad, tam.W, tam.H) : null), [tam, plantilla, actividad])
  const copia = esCopia(actividad.paso)
  const colorear = conFeedback && actividad.feedback && !copia

  // Tamaño del lienzo
  useEffect(() => {
    const el = marco.current
    if (!el) return
    const medir = () => setTam({ W: el.clientWidth, H: el.clientHeight })
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Consigna y, en el paso 5, el modelo a la vista unos segundos
  useEffect(() => {
    inicio.current = performance.now()
    if (dictado) {
      if (consignaHablada) void decirFraseRft(consignaHablada)
      return
    }
    void decirFraseRft(consignaPaso(actividad.paso))
    if (actividad.paso !== 5) return
    const t = setTimeout(() => {
      setFase('trazar')
      inicio.current = performance.now()
      void decirFraseRft('Ahora tú')
    }, T_VER_MODELO)
    return () => clearTimeout(t)
  }, [actividad.paso, dictado, consignaHablada])

  // Animación del modelo en la corrección
  useEffect(() => {
    if (fase !== 'modelo') return
    void decirFraseRft('Mira')
    const t0 = performance.now()
    let id = 0
    const paso = () => {
      const f = Math.min(1, (performance.now() - t0) / T_ANIMAR)
      setAnimado(f)
      if (f < 1) id = requestAnimationFrame(paso)
      else
        setTimeout(() => {
          setDibujo([])
          setFase('repetir')
          void decirFraseRft('Ahora tú')
        }, 500)
    }
    id = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(id)
  }, [fase])

  const dibujar = useCallback(() => {
    const c = lienzo.current
    if (!c || !geo || !tam) return
    const dpr = window.devicePixelRatio || 1
    if (c.width !== Math.round(tam.W * dpr)) {
      c.width = Math.round(tam.W * dpr)
      c.height = Math.round(tam.H * dpr)
    }
    const ctx = c.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, tam.W, tam.H)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const { modelo, banda, h, x0, y0, caja } = geo

    // Pauta: los renglones del modelo (dos en los trazos y la palo, tres con minúsculas)
    ctx.strokeStyle = COLOR.pauta
    ctx.lineWidth = 2
    for (const y of (plantilla.renglones ?? [0, 1]).map((r) => y0 + r * h)) {
      ctx.beginPath()
      ctx.moveTo(Math.max(16, x0 - h * 0.4), y)
      ctx.lineTo(Math.min(tam.W - 16, x0 + plantilla.ancho * h + h * 0.4), y)
      ctx.stroke()
    }

    const grosor = Math.max(5, h * 0.045)
    const animando = fase === 'modelo'
    if (animando) {
      // El modelo dibujándose poco a poco, trazo a trazo
      const total = modelo.reduce((n, t) => n + t.length, 0)
      let quedan = Math.floor(total * animado)
      ctx.strokeStyle = COLOR.bien
      ctx.lineWidth = grosor
      for (const t of modelo) {
        if (quedan <= 1) break
        trazar(ctx, t.slice(0, quedan))
        quedan -= t.length
      }
    } else if (!copia) {
      if (actividad.paso === 1) {
        ctx.strokeStyle = COLOR.banda
        ctx.lineWidth = banda * 2
        modelo.forEach((t) => trazar(ctx, t))
        ctx.strokeStyle = COLOR.guia
        ctx.lineWidth = grosor
        modelo.forEach((t) => trazar(ctx, t))
      } else if (actividad.paso === 2) {
        ctx.fillStyle = COLOR.guia
        for (const t of modelo)
          for (const [x, y] of remuestrear(t, Math.max(14, h * 0.09))) {
            ctx.beginPath()
            ctx.arc(x, y, grosor * 0.6, 0, Math.PI * 2)
            ctx.fill()
          }
      }
      // Inicio (verde), flecha y final (naranja) en los pasos 1 a 3
      modelo.forEach((t, i) => {
        const r = Math.max(8, grosor * 1.3)
        ctx.fillStyle = COLOR.inicio
        ctx.beginPath()
        ctx.arc(t[0][0], t[0][1], r, 0, Math.PI * 2)
        ctx.fill()
        if (modelo.length > 1) {
          ctx.fillStyle = '#fff'
          ctx.font = `600 ${r * 1.2}px system-ui, sans-serif`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(String(i + 1), t[0][0], t[0][1] + 1)
        }
        if (actividad.paso === 3) {
          const siguiente = t[Math.min(t.length - 1, Math.max(2, Math.floor(t.length / 12)))]
          ctx.strokeStyle = COLOR.inicio
          ctx.lineWidth = Math.max(3, grosor * 0.5)
          flecha(ctx, t[0], siguiente, Math.max(28, h * 0.22))
          const fin = t[t.length - 1]
          ctx.fillStyle = COLOR.fin
          ctx.beginPath()
          ctx.arc(fin[0], fin[1], r * 0.8, 0, Math.PI * 2)
          ctx.fill()
        }
      })
    }

    // Modelo pequeño al copiar (paso 4 siempre; paso 5 al principio y al acabar)
    // Al dictado, el modelo solo aparece al acabar (y en la corrección)
    if (caja && (!dictado || fase === 'resultado')) {
      const verModelo = actividad.paso === 4 || fase === 'ver' || fase === 'resultado'
      ctx.fillStyle = verModelo ? '#fff' : COLOR.tapa
      ctx.strokeStyle = COLOR.pauta
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.roundRect(caja.x, caja.y, caja.w, caja.h, 12)
      ctx.fill()
      ctx.stroke()
      if (verModelo) {
        const { yMin, alto } = extension(plantilla)
        const hm = (caja.h - 32) / alto
        ctx.strokeStyle = COLOR.guia
        ctx.lineWidth = Math.max(3, hm * 0.05)
        aPixeles(plantilla, hm, caja.x + 16, caja.y + 16 - yMin * hm).forEach((t) => trazar(ctx, t))
      }
    }

    // Lo que ha escrito el alumno
    if (!animando) {
      ctx.lineWidth = Math.max(5, h * 0.04)
      for (const t of dibujo) {
        for (let i = 1; i < t.length; i++) {
          ctx.strokeStyle = !colorear || distanciaMinima(t[i], geo.muestras) <= banda ? COLOR.bien : COLOR.fuera
          ctx.beginPath()
          ctx.moveTo(t[i - 1][0], t[i - 1][1])
          ctx.lineTo(t[i][0], t[i][1])
          ctx.stroke()
        }
        if (t.length === 1) {
          ctx.fillStyle = COLOR.bien
          ctx.beginPath()
          ctx.arc(t[0][0], t[0][1], ctx.lineWidth / 2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
  }, [geo, tam, dibujo, fase, animado, actividad.paso, copia, colorear, plantilla, dictado])

  useEffect(() => {
    dibujar()
  }, [dibujar])

  const puedeTrazar = fase === 'trazar' || fase === 'repetir'
  const punto = (e: React.PointerEvent): Punto => {
    const r = lienzo.current!.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  // Solo lápiz, o el dedo mientras no haya un lápiz apoyado (la palma se ignora)
  const aceptar = (e: React.PointerEvent) => {
    if (e.pointerType === 'pen') return true
    return !soloLapiz && !lapizActivo.current
  }

  const abajo = (e: React.PointerEvent) => {
    if (!puedeTrazar || !aceptar(e)) return
    if (e.pointerType === 'pen') lapizActivo.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    if (latencia.current === null && fase === 'trazar') latencia.current = Math.round(performance.now() - inicio.current)
    trazoActual.current = [punto(e)]
    setDibujo((d) => [...d, trazoActual.current!])
  }
  const mover = (e: React.PointerEvent) => {
    if (!trazoActual.current || !aceptar(e)) return
    const eventos = typeof e.nativeEvent.getCoalescedEvents === 'function' ? e.nativeEvent.getCoalescedEvents() : [e.nativeEvent]
    const r = lienzo.current!.getBoundingClientRect()
    for (const ev of eventos.length ? eventos : [e.nativeEvent]) trazoActual.current.push([ev.clientX - r.left, ev.clientY - r.top])
    setDibujo((d) => [...d.slice(0, -1), [...trazoActual.current!]])
  }
  const arriba = (e: React.PointerEvent) => {
    if (e.pointerType === 'pen') lapizActivo.current = false
    trazoActual.current = null
  }

  // Lo escrito, relativo a la caja del modelo y en centésimas de su altura
  const guardar = (d: Punto[][]): TrazoGuardado => ({
    k: concepto,
    p: actividad.paso,
    s: d.map((t) =>
      remuestrear(t, Math.max(3, (geo?.h ?? 100) / 40)).flatMap(([x, y]) => [Math.round(((x - geo!.x0) / geo!.h) * 100), Math.round(((y - geo!.y0) / geo!.h) * 100)])
    ),
  })

  const terminar = () => {
    if (!geo || !dibujo.length) return
    const p = puntuar(geo.modelo, dibujo, geo.banda, copia)
    if (fase === 'repetir') {
      onResponder({ correcto: false, latenciaMs: latencia.current ?? 0, trazo: guardar(primerIntento ?? dibujo), correccion: { bien: p.correcto } })
      return
    }
    setNota(p)
    setElegido(p.correcto)
    setFase('resultado')
  }

  const siguiente = () => {
    if (elegido === null) return
    if (!elegido && correccionPosible) {
      setPrimerIntento(dibujo)
      setFase('modelo')
      return
    }
    onResponder({ correcto: elegido, latenciaMs: latencia.current ?? 0, trazo: guardar(dibujo) })
  }

  const pct = (n: number) => `${Math.round(n * 100)} %`
  return (
    <div className="fixed inset-0 z-50 flex select-none flex-col bg-white">
      <div className="flex items-start justify-between gap-2 px-3 pt-2">
        <p className="text-[11px] text-slate-300">
          {ensayo + 1}/{total}
        </p>
        <span className="flex gap-2">
          <BotonLargo onActivar={() => setMenuVoz(true)} className="border border-slate-200 !bg-transparent">
            Voz
          </BotonLargo>
          <BotonLargo onActivar={onSalir} className="border border-slate-200 !bg-transparent">
            Salir
          </BotonLargo>
        </span>
      </div>

      <div ref={marco} className="relative mx-3 flex-1">
        <canvas
          ref={lienzo}
          className="absolute inset-0 h-full w-full"
          style={{ touchAction: 'none' }}
          onPointerDown={abajo}
          onPointerMove={mover}
          onPointerUp={arriba}
          onPointerCancel={arriba}
        />
        {/* En letras decide el terapeuta: el alumno no ve la sugerencia */}
        {fase === 'resultado' && conFeedback && !sugerencia && elegido !== null && (
          <div className="pointer-events-none absolute inset-x-0 top-2 text-center text-3xl font-bold" style={{ color: elegido ? COLOR.bien : COLOR.fin }}>
            {elegido ? '¡Muy bien!' : '¡Otra vez!'}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 border-t border-slate-100 px-4 py-3">
        {puedeTrazar && (
          <>
            <button type="button" onClick={() => setDibujo([])} className="rounded-xl px-4 py-3 text-base text-slate-500 hover:bg-slate-50">
              Borrar
            </button>
            <button
              type="button"
              disabled={!dibujo.length}
              onClick={terminar}
              className="rounded-xl bg-[#0F4C5C] px-8 py-3 text-lg font-semibold text-white disabled:opacity-40"
            >
              Terminado
            </button>
          </>
        )}
        {fase === 'resultado' && nota && (
          <>
            <span className="text-xs text-slate-400">
              {sugerencia ? 'Sugerencia' : 'Automático'}: {nota.correcto ? 'correcto' : 'error'} · recorrido {pct(nota.recorrido)} · dentro {pct(nota.dentro)}
              {!nota.inicio && ' · no empieza en el inicio'}
              {nota.inicio && !nota.final && ' · no acaba en el final'}
              {!nota.direccion && ' · dirección contraria'}
            </span>
            <span className="flex gap-2">
              <button
                type="button"
                onClick={() => setElegido(true)}
                className={`rounded-lg border px-3 py-2 text-sm font-semibold ${elegido ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-500'}`}
              >
                ✓ Lo hace
              </button>
              <button
                type="button"
                onClick={() => setElegido(false)}
                className={`rounded-lg border px-3 py-2 text-sm font-semibold ${elegido === false ? 'border-rose-600 bg-rose-50 text-rose-700' : 'border-slate-200 text-slate-500'}`}
              >
                ✗ No lo hace
              </button>
            </span>
            <button type="button" onClick={siguiente} className="rounded-xl bg-[#0F4C5C] px-6 py-3 text-base font-semibold text-white">
              Siguiente →
            </button>
          </>
        )}
        {fase === 'ver' && <span className="text-sm text-slate-400">Mirando el modelo…</span>}
        {fase === 'modelo' && <span className="text-sm text-slate-400">Así se hace…</span>}
      </div>

      {menuVoz && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-sm space-y-2 rounded-2xl bg-white p-4 text-sm">
            <AjustesVoz />
            <button onClick={() => setMenuVoz(false)} className="w-full rounded-lg px-3 py-2 text-slate-500">
              Volver
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
