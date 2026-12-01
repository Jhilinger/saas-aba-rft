'use client'

import { useEffect, useRef, useState } from 'react'
import BotonLargo from '../../../boton-largo'
import ContenidoEstimulo from '../../../contenido-estimulo'
import type { EstimuloPantalla } from '../../../estimulo-pantalla'
import { PAUSA_FIN_MS, VENTANA_MS, type Juego } from '../../../juegos-funcion'
import { leerRefuerzo, sonarAcierto, tocaReforzar } from '../../../refuerzo-tablet'
import { decirElogio, leerElogios } from '../../../voz'

// Pantalla de los juegos de función discriminativa (se monta de nuevo en cada
// ensayo). Arriba, la señal (A al practicar, B o C en el test); abajo, el juego:
// una burbuja que se puede tocar, o una pelota y dos cestas. No hay
// instrucciones: la señal es lo único que dice qué hacer. Al practicar, un
// acierto se celebra; en el test no hay consecuencias diferenciales.

// La señal se ve sola antes de que aparezca el juego (separa también un ensayo del siguiente)
const T_ANTES = 1500
// Aciertos seguidos sin refuerzo (refuerzo intermitente), entre ensayos
const sinRefuerzo = { n: 0 }

export default function PantallaJuego({
  juego,
  senal,
  urlImagen,
  ensayo,
  total,
  conRefuerzo,
  onResponder,
  onSalir,
}: {
  juego: Juego
  senal: EstimuloPantalla
  urlImagen: (concepto: string) => string | null | undefined
  ensayo: number
  total: number
  conRefuerzo: boolean
  onResponder: (correcto: boolean, latenciaMs: number, respuesta: string) => void
  onSalir: () => void
}) {
  const [fase, setFase] = useState<'antes' | 'jugar' | 'hecho'>('antes')
  const [respuesta, setRespuesta] = useState<string | null>(null)
  const [bien, setBien] = useState<boolean | null>(null)
  const inicio = useRef(0)
  const resuelto = useRef(false)
  // «Una o dos veces»: toques hasta ahora y temporizador de la pausa final
  const [toques, setToques] = useState(0)
  const pausa = useRef<ReturnType<typeof setTimeout> | null>(null)

  const resolver = (r: string) => {
    if (resuelto.current) return
    resuelto.current = true
    const latencia = Math.max(0, Math.round(performance.now() - inicio.current))
    const correcto =
      juego.tipo === 'tocar' ? (juego.accion === 'tocar') === (r === 'tocar') : r === juego.accion
    if (pausa.current) clearTimeout(pausa.current)
    setRespuesta(r)
    setBien(correcto)
    setFase('hecho')
    const terminar = () => onResponder(correcto, latencia, r === 'nada' ? 'no responde' : r)
    // Al practicar, el acierto se refuerza como en el resto de la tableta (sonido y elogio,
    // según las preferencias de «Voz y refuerzo»); en el test no hay consecuencias diferenciales
    if (conRefuerzo && correcto) {
      const pref = leerRefuerzo()
      const reforzar = tocaReforzar(pref.intermitente, sinRefuerzo)
      if (pref.sonido && reforzar) sonarAcierto()
      const espera = new Promise((ok) => setTimeout(ok, 1100))
      void (leerElogios() && reforzar ? Promise.all([decirElogio(), espera]) : espera).then(terminar)
    } else setTimeout(terminar, 900)
  }

  // La señal se ve sola un momento; después aparece el juego y empieza a contar el tiempo
  useEffect(() => {
    const t1 = setTimeout(() => {
      setFase('jugar')
      inicio.current = performance.now()
    }, T_ANTES)
    const t2 = setTimeout(() => {
      // En «veces» el tiempo solo se agota si no ha empezado a tocar
      if (juego.tipo === 'veces' && pausa.current) return
      resolver(juego.tipo === 'tocar' ? 'no_tocar' : 'nada')
    }, T_ANTES + VENTANA_MS[juego.tipo])
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const lado = 'min(26vmin, 220px)'
  return (
    <div className="fixed inset-0 z-50 flex select-none flex-col bg-white">
      <div className="flex items-start justify-between gap-2 px-3 pt-2">
        <p className="text-[11px] text-slate-300">
          {ensayo + 1}/{total}
        </p>
        <BotonLargo onActivar={onSalir} className="border border-slate-200 !bg-transparent">
          Salir
        </BotonLargo>
      </div>

      {/* La señal */}
      <div className="flex justify-center pt-[2vmin]">
        <span className="flex items-center justify-center rounded-2xl border-2 border-slate-200 bg-white" style={{ width: lado, height: lado }}>
          <ContenidoEstimulo estimulo={senal} lado={lado} urlImagen={urlImagen} />
        </span>
      </div>

      {/* El juego */}
      <div className="relative flex flex-1 items-center justify-center">
        {juego.tipo === 'tocar' && fase === 'jugar' && (
          // Aro que se vacía: el tiempo que queda para tocar
          <svg viewBox="0 0 100 100" className="pointer-events-none absolute" style={{ width: 'min(36vmin, 260px)', height: 'min(36vmin, 260px)' }} aria-hidden>
            <circle cx="50" cy="50" r="46" fill="none" stroke="#e2e8f0" strokeWidth="3" />
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke="#5fb3c3"
              strokeWidth="3"
              strokeLinecap="round"
              transform="rotate(-90 50 50)"
              strokeDasharray="289"
              style={{ animation: `vaciar-aro ${VENTANA_MS.tocar}ms linear forwards` }}
            />
            <style>{'@keyframes vaciar-aro { from { stroke-dashoffset: 0 } to { stroke-dashoffset: 289 } }'}</style>
          </svg>
        )}
        {juego.tipo === 'tocar' && fase !== 'antes' && (
          <button
            type="button"
            aria-label="Burbuja"
            onClick={() => resolver('tocar')}
            className={`rounded-full transition-transform duration-300 ${respuesta === 'tocar' ? 'scale-150 opacity-0' : 'animate-pulse'}`}
            style={{
              width: 'min(28vmin, 200px)',
              height: 'min(28vmin, 200px)',
              background: 'radial-gradient(circle at 35% 30%, #ffffff 0%, #bfe3ea 25%, #5fb3c3 70%, #0F4C5C 100%)',
              boxShadow: '0 8px 24px rgba(15,76,92,0.25)',
            }}
          />
        )}
        {juego.tipo === 'lados' && fase !== 'antes' && (
          <div className="flex w-full max-w-3xl items-end justify-between px-[6vmin]">
            {(['izquierda', 'derecha'] as const).map((l) => (
              <button
                key={l}
                type="button"
                aria-label={`Cesta de la ${l}`}
                onClick={() => resolver(l)}
                className="flex flex-col items-center"
              >
                <svg viewBox="0 0 120 90" style={{ width: 'min(26vmin, 200px)' }} aria-hidden>
                  <path d="M10 25 H110 L98 86 H22 Z" fill="#E07A5F" />
                  <path d="M10 25 H110" stroke="#B5533E" strokeWidth="8" strokeLinecap="round" />
                  {respuesta === l && <circle cx="60" cy="18" r="16" fill="#0F4C5C" />}
                </svg>
              </button>
            ))}
          </div>
        )}
        {juego.tipo === 'lados' && fase === 'jugar' && (
          <span className="pointer-events-none absolute bottom-[38%] left-1/2 -translate-x-1/2 rounded-full bg-[#0F4C5C]" style={{ width: 'min(10vmin, 70px)', height: 'min(10vmin, 70px)' }} />
        )}
        {juego.tipo === 'veces' && fase !== 'antes' && (
          <button
            type="button"
            aria-label="Tambor"
            onClick={() => {
              if (resuelto.current) return
              const n = toques + 1
              setToques(n)
              if (pausa.current) clearTimeout(pausa.current)
              // Tras el tercer toque ya no puede ser correcto: se cierra enseguida
              pausa.current = setTimeout(() => resolver(n === 1 ? 'una' : n === 2 ? 'dos' : `${n} veces`), n >= 3 ? 200 : PAUSA_FIN_MS)
            }}
            className="active:scale-95 transition-transform"
          >
            <svg viewBox="0 0 120 100" style={{ width: 'min(34vmin, 260px)' }} aria-hidden>
              <ellipse cx="60" cy="30" rx="50" ry="16" fill="#F2E6D8" stroke="#B5533E" strokeWidth="4" />
              <path d="M10 30 V72 A50 16 0 0 0 110 72 V30" fill="#E07A5F" stroke="#B5533E" strokeWidth="4" />
              <path d="M22 44 L40 84 M60 46 L60 88 M98 44 L80 84" stroke="#F2E6D8" strokeWidth="4" />
            </svg>
            <span className="mt-2 flex justify-center gap-2" aria-hidden>
              {Array.from({ length: toques }, (_, i) => (
                <span key={i} className="h-3 w-3 rounded-full bg-[#0F4C5C]" />
              ))}
            </span>
          </button>
        )}
        {fase === 'hecho' && conRefuerzo && bien && (
          <span className="pointer-events-none absolute text-5xl font-bold text-[#0F4C5C]">¡Muy bien!</span>
        )}
      </div>
    </div>
  )
}
