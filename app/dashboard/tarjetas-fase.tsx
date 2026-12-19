import Link from 'next/link'
import type { Tono } from './tono-area'

// Las fases de un programa como tarjetas finas (usuario, 2026-12-19, «mezcla» de las maquetas):
// número, nombre, una barrita con su avance y el porcentaje; cada una lleva a la ficha de la fase.
// Sin orden obligado: cualquiera se puede trabajar
export type DatosTarjetaFase = { k: string; numero: string; nombre: string; pct: number; superada: boolean; href: string }

export default function TarjetasFase({ fases, tono }: { fases: DatosTarjetaFase[]; tono: Tono }) {
  return (
    <ol className="grid gap-2 sm:grid-cols-2 sm:gap-3">
      {fases.map((f) => {
        const pct = f.superada ? 100 : f.pct
        return (
          <li key={f.k} className="min-w-0">
            <Link
              href={f.href}
              className="flex min-h-12 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm transition hover:border-slate-300 hover:shadow-md motion-reduce:transition-none outline-none focus-visible:ring-4 focus-visible:ring-slate-300"
              aria-label={`Fase ${f.numero}, ${f.nombre}: ${f.superada ? 'superada' : `${pct}%`}`}
            >
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                style={f.superada ? { background: tono.color, color: '#ffffff' } : { background: '#f1f5f9', color: '#475569' }}
                aria-hidden
              >
                {f.numero}
              </span>
              <span className="min-w-0 flex-1 text-sm font-semibold leading-tight text-slate-900">{f.nombre}</span>
              <span className="h-1.5 w-12 shrink-0 rounded-full bg-slate-200" aria-hidden>
                <span className="block h-1.5 rounded-full" style={{ width: `${pct}%`, background: tono.color }} />
              </span>
              <span className="w-10 shrink-0 text-right text-xs text-slate-600">{pct} %</span>
              <span className="text-slate-400" aria-hidden>
                ›
              </span>
            </Link>
          </li>
        )
      })}
    </ol>
  )
}
