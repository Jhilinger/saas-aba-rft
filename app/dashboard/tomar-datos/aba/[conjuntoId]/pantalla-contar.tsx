'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import BotonLargo from '../../../boton-largo'
import AjustesVoz from '../../../ajustes-voz'
import { decirFraseRft } from '../../../voz'
import { posiciones, type ActividadContar } from '../../../contar'

// Pantalla de «Contar Objetos» en la tableta (se monta de nuevo en cada
// ensayo): varios dibujos iguales y la voz dice «Cuenta». El alumno cuenta en
// voz alta tocando cada dibujo, que se marca para que vea cuáles ha contado
// (correspondencia uno a uno). El terapeuta escucha y anota abajo si lo hace;
// ahí ve cuántos hay.

export const CONSIGNA_CONTAR = 'Cuenta'

function Objeto({ imagen, nombre, marcado, lado }: { imagen: string | null; nombre: string; marcado: boolean; lado: string }) {
  return (
    <span className="relative block" style={{ width: lado, height: lado }}>
      {imagen ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imagen} alt="" draggable={false} className={`h-full w-full object-contain transition-opacity ${marcado ? 'opacity-40' : ''}`} />
      ) : (
        <span className={`flex h-full w-full items-center justify-center rounded-full bg-[#E07A5F] text-center font-bold text-white ${marcado ? 'opacity-40' : ''}`}>
          {nombre.slice(0, 1)}
        </span>
      )}
      {marcado && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex aspect-square w-[42%] items-center justify-center rounded-full bg-[#0F4C5C] text-white shadow" style={{ fontSize: `calc(${lado} * 0.24)` }}>
            ✓
          </span>
        </span>
      )}
    </span>
  )
}

export default function PantallaContar({
  actividad,
  cantidad,
  imagen,
  nombre,
  ensayo,
  total,
  onResponder,
  onSalir,
}: {
  actividad: ActividadContar
  cantidad: number
  imagen: string | null
  nombre: string
  ensayo: number
  total: number
  onResponder: (correcto: boolean, latenciaMs: number) => void
  onSalir: () => void
}) {
  const [menuVoz, setMenuVoz] = useState(false)
  const [marcados, setMarcados] = useState<number[]>([])
  const inicio = useRef(0)
  const lugares = useMemo(() => posiciones(cantidad, actividad.disposicion), [cantidad, actividad.disposicion])

  useEffect(() => {
    inicio.current = performance.now()
    void decirFraseRft(CONSIGNA_CONTAR)
  }, [])

  const filas = actividad.disposicion === 'desordenados' ? 3 : cantidad > 5 ? 2 : 1
  const porFila = actividad.disposicion === 'desordenados' ? 4 : Math.ceil(cantidad / filas)
  const lado = `min(calc(84vw / ${Math.max(porFila, 2)}), calc(56vh / ${filas}), 26vmin)`
  const responder = (correcto: boolean) => onResponder(correcto, Math.max(0, Math.round(performance.now() - inicio.current)))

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

      <div className="relative mx-auto my-4 w-[92vw] flex-1">
        {lugares.map((p, i) => (
          <button
            key={i}
            type="button"
            aria-label={`${nombre} ${i + 1}`}
            onClick={() => setMarcados((m) => (m.includes(i) ? m : [...m, i]))}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          >
            <Objeto imagen={imagen} nombre={nombre} marcado={marcados.includes(i)} lado={lado} />
          </button>
        ))}
      </div>

      {/* Para el terapeuta: cuántos hay y su anotación */}
      <div className="flex flex-wrap items-center justify-center gap-3 border-t border-slate-100 px-4 py-3">
        <span className="text-sm text-slate-400">
          Hay <strong className="text-slate-600">{cantidad}</strong>
        </span>
        <button
          type="button"
          onClick={() => setMarcados([])}
          className="rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-slate-50"
        >
          Quitar marcas
        </button>
        <button type="button" onClick={() => responder(true)} className="rounded-lg border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50">
          ✓ Lo hace
        </button>
        <button type="button" onClick={() => responder(false)} className="rounded-lg border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50">
          ✗ No lo hace
        </button>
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
