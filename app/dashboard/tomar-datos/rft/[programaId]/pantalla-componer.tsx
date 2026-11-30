'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import BotonLargo from '../../../boton-largo'
import AjustesVoz from '../../../ajustes-voz'
import { decirFraseRft } from '../../../voz'
import { fichas } from '../../../escritura/silabas'

// Componer con fichas (respuesta construida; de Rose, de Souza y Hanna, 1996).
// Las sílabas o letras de la palabra, desordenadas y con alguna de más, y una
// fila de huecos: el alumno toca las fichas en orden y van a los huecos (tocar
// un hueco lleno la devuelve). Con el modelo a la vista es copiar; sin él,
// componer al dictado. Al llenar los huecos se puntúa sola; tras un error, si
// toca corregir, se ve el modelo y se repite una vez (cuenta como error).

type Ficha = { id: number; texto: string }

function barajar<T>(lista: T[], azar = Math.random): T[] {
  const copia = [...lista]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}

export default function PantallaComponer({
  objetivo,
  unidad,
  distractores,
  conModelo,
  consigna,
  ensayo,
  total,
  correccionPosible,
  onResponder,
  onSalir,
}: {
  objetivo: string
  unidad: 'silabas' | 'letras'
  // Textos de otras clases del grupo: de ahí salen las fichas de más
  distractores: string[]
  conModelo: boolean
  consigna: string | null
  ensayo: number
  total: number
  correccionPosible: boolean
  onResponder: (correcto: boolean, respuesta: string) => void
  onSalir: () => void
}) {
  const correctas = useMemo(() => fichas(objetivo, unidad), [objetivo, unidad])
  const [mazo] = useState<Ficha[]>(() => {
    const deMas = barajar([...new Set(distractores.flatMap((d) => fichas(d, unidad)))].filter((t) => !correctas.includes(t))).slice(0, Math.min(3, Math.max(2, Math.ceil(correctas.length / 2))))
    return barajar([...correctas, ...deMas]).map((texto, id) => ({ id, texto }))
  })
  const [huecos, setHuecos] = useState<(Ficha | null)[]>(() => correctas.map(() => null))
  const [fase, setFase] = useState<'componer' | 'bien' | 'mal' | 'repetir'>('componer')
  const [menuVoz, setMenuVoz] = useState(false)
  const primerError = useRef<string | null>(null)

  useEffect(() => {
    if (consigna) void decirFraseRft(consigna)
  }, [consigna])

  const usadas = new Set(huecos.filter(Boolean).map((f) => f!.id))
  const poner = (f: Ficha) => {
    if (fase !== 'componer' && fase !== 'repetir') return
    const libre = huecos.findIndex((h) => h === null)
    if (libre < 0 || usadas.has(f.id)) return
    const nuevos = huecos.map((h, i) => (i === libre ? f : h))
    setHuecos(nuevos)
    if (nuevos.every(Boolean)) {
      const respuesta = nuevos.map((h) => h!.texto).join(unidad === 'letras' ? '' : '-')
      const bien = nuevos.every((h, i) => h!.texto === correctas[i])
      setTimeout(() => {
        if (fase === 'repetir') {
          onResponder(false, `${primerError.current} (repetición: ${bien ? 'bien' : 'mal'})`)
          return
        }
        if (bien) {
          setFase('bien')
          setTimeout(() => onResponder(true, respuesta), 900)
        } else if (correccionPosible) {
          primerError.current = respuesta
          setFase('mal')
          setTimeout(() => {
            setHuecos(correctas.map(() => null))
            setFase('repetir')
          }, 2200)
        } else onResponder(false, respuesta)
      }, 300)
    }
  }
  const quitar = (i: number) => {
    if (fase !== 'componer' && fase !== 'repetir') return
    setHuecos((hs) => hs.map((h, k) => (k === i ? null : h)))
  }

  const verModelo = conModelo || fase === 'mal' || fase === 'repetir'
  const tamFicha = 'min(15vmin, 120px)'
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

      <div className="flex flex-1 flex-col items-center justify-center gap-[5vmin] px-4">
        {/* Modelo (al copiar, o para corregir) */}
        <div className="flex min-h-[12vmin] items-center justify-center">
          {verModelo && (
            <span className="rounded-2xl border-2 border-slate-200 px-[3vmin] py-[1.5vmin] font-semibold tracking-wide text-slate-700" style={{ fontSize: 'min(9vmin, 72px)' }}>
              {objetivo}
            </span>
          )}
        </div>

        {/* Huecos */}
        <div className="flex flex-wrap justify-center gap-[1.5vmin]">
          {huecos.map((h, i) => (
            <button
              key={i}
              type="button"
              onClick={() => quitar(i)}
              className={`flex items-center justify-center rounded-2xl border-2 px-[2vmin] font-semibold ${
                fase === 'bien' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : h ? 'border-slate-300 bg-white text-slate-800' : 'border-dashed border-slate-300 bg-slate-50'
              }`}
              style={{ minWidth: tamFicha, height: tamFicha, fontSize: 'min(8vmin, 64px)' }}
              aria-label={h ? `Quitar ${h.texto}` : `Hueco ${i + 1}`}
            >
              {h?.texto ?? ''}
            </button>
          ))}
        </div>

        {/* Fichas */}
        <div className="flex flex-wrap justify-center gap-[2vmin]">
          {mazo.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => poner(f)}
              disabled={usadas.has(f.id)}
              className="flex items-center justify-center rounded-2xl bg-[#e3eff1] px-[2vmin] font-semibold text-[#0F4C5C] shadow-sm transition-opacity disabled:opacity-15"
              style={{ minWidth: tamFicha, height: tamFicha, fontSize: 'min(8vmin, 64px)' }}
            >
              {f.texto}
            </button>
          ))}
        </div>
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
