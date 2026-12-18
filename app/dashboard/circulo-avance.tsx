import Link from 'next/link'
import { COLOR_MODULO } from '../logo-circulos'

// Un círculo con porcentaje que lleva a una página (fases de un programa; usuario, 2026-12-18):
// anillo que se cierra según avanza, ✓ si está superado y el nombre debajo. Mismo dibujo que los
// círculos de las áreas
const R = 76
const LARGO = 2 * Math.PI * R

// Color del área a la que pertenece un programa con fases: Lectoescritura (rojo) para la escritura;
// el resto, Naming (amarillo)
export function tonoPrograma(gen: string): { color: string; tinta: string } {
  return gen === 'escribir' || gen === 'trazos' ? { color: COLOR_MODULO.lectoescritura, tinta: '#ffffff' } : { color: COLOR_MODULO.naming, tinta: '#111111' }
}

export type DatosCirculoAvance = { k: string; nombre: string; pct: number; superado: boolean; href: string }

export function RejillaCirculos({ children, cuantos }: { children: React.ReactNode; cuantos: number }) {
  const rejilla =
    cuantos <= 2 ? 'grid-cols-2 max-w-md' : cuantos <= 4 ? 'grid-cols-2 sm:grid-cols-4 max-w-4xl' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 max-w-4xl'
  return <ol className={`mx-auto grid gap-x-4 gap-y-8 sm:gap-x-6 ${rejilla}`}>{children}</ol>
}

export default function CirculoAvance({ c, color, tinta }: { c: DatosCirculoAvance; color: string; tinta: string }) {
  const pct = c.superado ? 100 : c.pct
  return (
    <li className="flex min-w-0 flex-col items-center gap-2 text-center">
      <Link
        href={c.href}
        className="group flex w-full flex-col items-center rounded-3xl px-[6%] outline-none focus-visible:ring-4 focus-visible:ring-slate-300"
        aria-label={`${c.nombre}: ${c.superado ? 'superada' : `${pct}%`}`}
      >
        <span className="relative block w-full">
          <svg viewBox="0 0 180 180" className="h-auto w-full transition-transform duration-200 group-hover:scale-105 group-active:scale-95 motion-reduce:transition-none" aria-hidden>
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
            <circle cx={90} cy={90} r={60} fill={color} />
            <text x={90} y={102} textAnchor="middle" fontSize={34} fontWeight={900} fill={tinta}>
              {pct}%
            </text>
          </svg>
          {c.superado && (
            <span className="absolute right-[6%] top-[6%] flex h-[22%] w-[22%] items-center justify-center rounded-full bg-emerald-600 text-sm font-black text-white shadow ring-2 ring-white sm:text-base">
              ✓
            </span>
          )}
        </span>
      </Link>
      <p className="min-w-0 text-sm font-extrabold leading-tight text-slate-900 sm:text-base">{c.nombre}</p>
    </li>
  )
}
