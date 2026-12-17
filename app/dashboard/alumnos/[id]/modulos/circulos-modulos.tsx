'use client'

import { useState } from 'react'
import Link from 'next/link'
import BotonEmpezar from './boton-empezar'

// La ficha del alumno en tres círculos (usuario, 2026-12-18): abajo Naming (amarillo) y AARRing
// (azul); arriba Lectoescritura (rojo), que da paso a leer y a escribir. Cada círculo lleva su
// porcentaje y un anillo que se cierra según avanza. Al tocarlo (en la tableta no hay ratón) o al
// pasar el ratón, el panel de abajo dice qué toca, con el botón para trabajarlo

export type FilaCirculo = {
  titulo: string
  actual: string | null
  dato: string
  href: string | null
  baseId: string | null
  boton: string
  rutaModulo: string
}
export type Circulo = { k: string; nombre: string; color: string; tinta: string; pct: number; filas: FilaCirculo[] }

const POS: Record<string, { x: number; y: number }> = { le: { x: 256, y: 108 }, n: { x: 136, y: 336 }, a: { x: 376, y: 336 } }

export default function CirculosModulos({ alumnoId, circulos, inicial, disena }: { alumnoId: string; circulos: Circulo[]; inicial: string; disena: boolean }) {
  const [elegido, setElegido] = useState(inicial)
  const [encima, setEncima] = useState<string | null>(null)
  const sel = encima ?? elegido
  const actual = circulos.find((c) => c.k === sel) ?? circulos[0]

  return (
    <div className="space-y-4">
      <svg viewBox="0 0 512 470" className="mx-auto block w-full max-w-[480px]" role="group" aria-label="Módulos del alumno">
        {circulos.map((c) => {
          const p = POS[c.k]
          if (!p) return null
          const activo = sel === c.k
          const largo = 2 * Math.PI * 76
          return (
            <g
              key={c.k}
              role="button"
              tabIndex={0}
              aria-pressed={activo}
              aria-label={`${c.nombre}: ${c.pct}%`}
              onClick={() => setElegido(c.k)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setElegido(c.k)
                }
              }}
              onMouseEnter={() => setEncima(c.k)}
              onMouseLeave={() => setEncima(null)}
              className="cursor-pointer outline-none transition-[transform,opacity] duration-200 motion-reduce:transition-none"
              style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: activo ? 'scale(1.07)' : 'none', opacity: activo ? 1 : 0.8 }}
            >
              <circle cx={p.x} cy={p.y} r={88} fill="#ffffff" />
              <circle cx={p.x} cy={p.y} r={76} fill="none" stroke="#ececec" strokeWidth={13} />
              {c.pct > 0 && <circle
                cx={p.x}
                cy={p.y}
                r={76}
                fill="none"
                stroke={c.color}
                strokeWidth={13}
                strokeLinecap="round"
                strokeDasharray={`${(c.pct / 100) * largo} ${largo}`}
                transform={`rotate(-90 ${p.x} ${p.y})`}
              />}
              <circle cx={p.x} cy={p.y} r={58} fill={c.color} />
              <text x={p.x} y={p.y + 11} textAnchor="middle" fontSize={32} fontWeight={900} fill={c.tinta}>
                {c.pct}%
              </text>
              <text x={p.x} y={p.y + 114} textAnchor="middle" fontSize={17} fontWeight={800} fill="#111111">
                {c.nombre}
              </text>
            </g>
          )
        })}
      </svg>

      <div className="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5" aria-live="polite">
        {actual.filas.map((f) => (
          <div key={f.titulo} className="flex flex-wrap items-center gap-4">
            <span aria-hidden className="h-12 w-3.5 shrink-0 rounded-full" style={{ background: actual.color }} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{f.titulo}</p>
              <p className="text-base font-bold text-slate-900">{f.actual ?? 'Completado'}</p>
              <p className="text-xs text-slate-500">
                {f.dato} ·{' '}
                <Link href={f.rutaModulo} className="font-medium text-slate-700 underline-offset-2 hover:underline">
                  ver el camino
                </Link>
              </p>
            </div>
            {f.href ? (
              <Link href={f.href} className="shrink-0 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-700">
                {f.boton} →
              </Link>
            ) : f.baseId && disena ? (
              <BotonEmpezar alumnoId={alumnoId} programaBaseId={f.baseId} />
            ) : f.baseId ? (
              <span className="text-xs text-slate-400">Lo empieza quien supervisa</span>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}
