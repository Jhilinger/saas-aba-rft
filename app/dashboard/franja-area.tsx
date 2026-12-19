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
}: {
  tono: Tono
  titulo: string
  subtitulo?: string | null
  pct: number
  volver?: { href: string; label: string }
}) {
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
