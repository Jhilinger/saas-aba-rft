import Link from 'next/link'

// La ficha del alumno en tres círculos (usuario, 2026-12-18): en fila, de izquierda a derecha,
// Naming (verde), AARRing (azul) y Lectoescritura (rojo); en el móvil, uno debajo de otro.
// Cada círculo lleva un anillo que se cierra según avanza y el porcentaje, en pequeño
// (usuario, 2026-12-18), y es el botón que entra en su área. Con más de MAX_CIRCULOS áreas, los
// círculos quedarían raros: pasan solos a tarjetas con la cabecera del color del área
// (usuario, 2026-12-19)

export type Circulo = { k: string; nombre: string; color: string; tinta: string; pct: number; href: string }

const R = 76
const LARGO = 2 * Math.PI * R
const MAX_CIRCULOS = 6

export default function CirculosModulos({ circulos }: { circulos: Circulo[] }) {
  if (circulos.length > MAX_CIRCULOS) return <TarjetasModulos circulos={circulos} />
  return (
    <nav aria-label="Áreas del alumno" className="flex flex-col items-center justify-center gap-8 py-4 sm:flex-row sm:items-start sm:gap-5 lg:gap-10">
      {circulos.map((c) => (
        <Link
          key={c.k}
          href={c.href}
          className="group flex w-52 flex-col items-center gap-3 rounded-3xl outline-none focus-visible:ring-4 focus-visible:ring-slate-300 sm:w-auto sm:min-w-0 sm:max-w-60 sm:flex-1"
          aria-label={`${c.nombre}: ${c.pct}%`}
        >
          <svg
            viewBox="0 0 180 180"
            className="h-auto w-full transition-transform duration-200 group-hover:scale-105 group-active:scale-95 motion-reduce:transition-none"
            aria-hidden
          >
            <circle cx={90} cy={90} r={R} fill="none" stroke="#ececec" strokeWidth={14} />
            {c.pct > 0 && (
              <circle
                cx={90}
                cy={90}
                r={R}
                fill="none"
                stroke={c.color}
                strokeWidth={14}
                strokeLinecap="round"
                strokeDasharray={`${(c.pct / 100) * LARGO} ${LARGO}`}
                transform="rotate(-90 90 90)"
              />
            )}
            <circle cx={90} cy={90} r={60} fill={c.color} />
            <text x={90} y={99} textAnchor="middle" fontSize={26} fontWeight={800} fill={c.tinta}>
              {c.pct}%
            </text>
          </svg>
          <span className="text-center text-base font-extrabold text-slate-900 lg:text-lg">{c.nombre}</span>
        </Link>
      ))}
    </nav>
  )
}

function TarjetasModulos({ circulos }: { circulos: Circulo[] }) {
  return (
    <nav aria-label="Áreas del alumno">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {circulos.map((c) => (
          <li key={c.k}>
            <Link
              href={c.href}
              className="block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md motion-reduce:transition-none outline-none focus-visible:ring-4 focus-visible:ring-slate-300"
            >
              <span className="flex items-baseline justify-between gap-3 px-4 py-3" style={{ background: c.color, color: c.tinta }}>
                <span className="text-lg font-extrabold">{c.nombre}</span>
                <span className="text-lg font-extrabold">{c.pct} %</span>
              </span>
              <span className="block px-4 py-3">
                <span className="block h-2 rounded-full bg-slate-200" aria-hidden>
                  <span className="block h-2 rounded-full" style={{ width: `${c.pct}%`, background: c.color }} />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
