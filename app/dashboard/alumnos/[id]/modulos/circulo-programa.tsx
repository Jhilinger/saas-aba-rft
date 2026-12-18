'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { useToast } from '../../../../providers/toast-provider'
import { empezarPrograma } from './actions'

// Un programa del área como círculo del color del área (usuario, 2026-12-18), con el
// porcentaje de fases superadas y un anillo que se cierra según avanza. Superado: anillo
// entero y ✓. Sin empezar: gris claro con el borde del color; al tocarlo, quien supervisa lo
// empieza (crea la copia en el alumno y abre su página) y quien no, recibe un aviso. El que
// toca ahora va algo más grande y con una etiqueta; los avisos, con un punto naranja

export type DatosCirculoPrograma = {
  baseId: string
  etiqueta: string
  nombre: string
  pct: number
  estado: 'dominado' | 'adquisicion' | 'sin_ensenar'
  href: string | null
  detalle: string
  avisos: string[]
  actual: boolean
}

const R = 76
const LARGO = 2 * Math.PI * R

export default function CirculoPrograma({
  p,
  alumnoId,
  disena,
  color,
  tinta,
}: {
  p: DatosCirculoPrograma
  alumnoId: string
  disena: boolean
  color: string
  tinta: string
}) {
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const sinEmpezar = !p.href
  const superado = p.estado === 'dominado'
  const pct = superado ? 100 : p.pct

  const figura = (
    <span className="relative block w-full">
      <svg
        viewBox="0 0 180 180"
        className={`h-auto w-full transition-transform duration-200 group-hover:scale-105 group-active:scale-95 motion-reduce:transition-none ${pendiente ? 'animate-pulse' : ''}`}
        aria-hidden
      >
        <circle cx={90} cy={90} r={R} fill="none" stroke="#ececec" strokeWidth={14} />
        {pct > 0 && (
          <circle
            cx={90}
            cy={90}
            r={R}
            fill="none"
            stroke={color}
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={`${(pct / 100) * LARGO} ${LARGO}`}
            transform="rotate(-90 90 90)"
          />
        )}
        {sinEmpezar ? (
          <circle cx={90} cy={90} r={58} fill="#f8fafc" stroke={color} strokeWidth={4} />
        ) : (
          <circle cx={90} cy={90} r={60} fill={color} />
        )}
        <text
          x={90}
          y={sinEmpezar ? 98 : 102}
          textAnchor="middle"
          fontSize={sinEmpezar ? 22 : 34}
          fontWeight={sinEmpezar ? 700 : 900}
          fill={sinEmpezar ? '#64748b' : tinta}
        >
          {pendiente ? '…' : sinEmpezar ? (disena ? 'Empezar' : '0%') : `${pct}%`}
        </text>
      </svg>
      {superado && (
        <span className="absolute right-[6%] top-[6%] flex h-[22%] w-[22%] items-center justify-center rounded-full bg-emerald-600 text-sm font-black text-white shadow ring-2 ring-white sm:text-base">
          ✓
        </span>
      )}
      {p.avisos.length > 0 && (
        <span
          className="absolute left-[8%] top-[8%] h-[13%] w-[13%] rounded-full bg-orange-500 ring-2 ring-white"
          title={p.avisos.join('\n')}
        />
      )}
    </span>
  )

  const clase = `group flex w-full flex-col items-center rounded-3xl outline-none focus-visible:ring-4 focus-visible:ring-slate-300 ${p.actual ? '' : 'px-[6%]'}`
  const etiquetaAria = `${p.nombre}: ${sinEmpezar ? 'sin empezar' : superado ? 'superado' : `${pct}%`}`

  return (
    <li className="flex min-w-0 flex-col items-center gap-2 text-center">
      {p.href ? (
        <Link href={p.href} className={clase} aria-label={etiquetaAria}>
          {figura}
        </Link>
      ) : (
        <button
          type="button"
          className={`${clase} cursor-pointer disabled:cursor-wait`}
          aria-label={`${etiquetaAria}${disena ? '. Tocar para empezar' : ''}`}
          disabled={pendiente}
          onClick={() => {
            if (!disena) {
              toast('Este programa lo empieza quien supervisa al alumno.', 'info')
              return
            }
            startTransition(async () => {
              const r = await empezarPrograma(alumnoId, p.baseId)
              if (r?.error) toast(r.error, 'error')
            })
          }}
        >
          {figura}
        </button>
      )}
      <div className="min-w-0 space-y-0.5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          {p.etiqueta}
          {p.actual && <span className="ml-1.5 rounded-full bg-slate-900 px-1.5 py-0.5 text-[10px] text-white">toca ahora</span>}
        </p>
        <p className="text-sm font-extrabold leading-tight text-slate-900 sm:text-base">{p.nombre}</p>
        <p className="text-xs leading-snug text-slate-500">{p.detalle}</p>
        {p.avisos.length > 0 && (
          <ul className="mt-1 space-y-0.5">
            {p.avisos.map((a) => (
              <li key={a} className="text-[11px] leading-snug text-orange-700">
                {a}
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}
