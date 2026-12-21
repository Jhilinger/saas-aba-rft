import Link from 'next/link'
import type { Tono } from './tono-area'

// Franja de color arriba de las páginas de un área y de un programa (usuario, 2026-12-19): dice
// en qué área se está sin leer, con el título, el subtítulo y el avance
export default function FranjaArea({
  tono,
  titulo,
  subtitulo,
  pct,
  volver,
  objetivo,
}: {
  tono: Tono
  titulo: string
  subtitulo?: string | null
  pct: number
  volver?: { href: string; label: string }
  // Objetivo del área en un desplegable (Naming: uno para todas las categorías)
  objetivo?: { titulo: string; lineas: string[] }
}) {
  // Con objetivo (Naming): solo el título y un «+» que despliega el objetivo, sin porcentaje ni barra
  if (objetivo)
    return (
      <header className="rounded-3xl px-5 py-5 text-white sm:px-7 sm:py-6" style={{ background: tono.color }}>
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{titulo}</h1>
            <span className="flex items-center" aria-label={objetivo.titulo}>
              <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-xl leading-none group-open:hidden">+</span>
              <span aria-hidden className="hidden h-8 w-8 items-center justify-center rounded-full bg-white/20 text-xl leading-none group-open:flex">−</span>
            </span>
          </summary>
          <div className="mt-3 space-y-1.5 rounded-2xl bg-white/15 px-4 py-3 text-sm leading-relaxed">
            <p className="font-semibold">{objetivo.titulo}</p>
            <p>{objetivo.lineas[0]}</p>
            <ol className="list-decimal space-y-1 pl-5">
              {objetivo.lineas.slice(1).map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ol>
          </div>
        </details>
      </header>
    )
  return (
    <header className="rounded-3xl px-5 py-5 text-white sm:px-7 sm:py-6" style={{ background: tono.color }}>
      {volver && (
        <Link href={volver.href} className="mb-2 inline-block text-sm font-semibold text-white/95 hover:underline">
          ‹ {volver.label}
        </Link>
      )}
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{titulo}</h1>
          {subtitulo && <p className="mt-0.5 text-sm font-medium">{subtitulo}</p>}
        </div>
        <span className="shrink-0 text-2xl font-extrabold sm:text-3xl">{pct} %</span>
      </div>
      <div className="mt-3 h-2 rounded-full bg-white/35" aria-hidden>
        <div className="h-2 rounded-full bg-white" style={{ width: `${pct}%` }} />
      </div>
    </header>
  )
}
