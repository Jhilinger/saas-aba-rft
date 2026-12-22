'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { useToast } from '../../../../providers/toast-provider'
import { empezarPrograma } from './actions'
import { colorParte, type Tono } from '../../../tono-area'

// Un programa del área como tarjeta (usuario, 2026-12-19, «mezcla» de las maquetas): a la
// izquierda el icono del programa (lleno del color del área si está superado), el nombre y el
// porcentaje, y una barra partida en tantos trozos como fases, para ver sin entrar qué fases están
// hechas. Sin empezar: icono en blanco con borde; al tocarla, quien supervisa lo empieza (crea la
// copia en el alumno y abre su página) y quien no, recibe un aviso. Sin orden marcado: cualquiera
// se puede trabajar. Los avisos, con un punto naranja (el texto, al pasar el ratón)

export type IconoPrograma = 'mano' | 'voz' | 'oido' | 'nombre' | 'relacion' | 'libro' | 'lapiz' | 'ojo' | 'senalar' | 'reloj' | 'pedir' | 'igual' | 'accion' | 'paleta' | 'tijeras'

export type DatosTarjetaPrograma = {
  baseId: string
  nombre: string
  pct: number
  estado: 'dominado' | 'adquisicion' | 'sin_ensenar'
  href: string | null
  avisos: string[]
  icono: IconoPrograma
  // Avance de cada fase en su orden; null si no hay fases que contar
  partes: number[] | null
  // Naming: el texto de debajo (ítems aprendidos y set en curso) y sin porcentaje mientras no se dé por aprendida
  detalle?: string
  // Categoría propia del Naming: la empieza cualquier terapeuta
  propia?: boolean
}

const TRAZOS: Record<IconoPrograma, string> = {
  mano: 'M7 11V5a1.5 1.5 0 0 1 3 0v5M10 10V3.5a1.5 1.5 0 0 1 3 0V10M13 10V4.5a1.5 1.5 0 0 1 3 0V11M16 11V7.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L3.5 14.5a1.5 1.5 0 0 1 2.4-1.8L7 14',
  voz: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3M8 21h8',
  oido: 'M6 9a6 6 0 1 1 12 0c0 3-2 4-3 5.5S13.5 18 12.5 19.5A2.5 2.5 0 0 1 8 18M9.5 9a2.5 2.5 0 1 1 5 0c0 1.5-1.5 2-1.5 3.5',
  nombre: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  // Tres puntos en triángulo unidos por líneas que empiezan y acaban en el borde de cada punto
  relacion: 'M3.5 6a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M15.5 6a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M9.5 18a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M8.5 6h7M7.12 8.24l3.76 7.52M16.88 8.24l-3.76 7.52',
  libro: 'M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z',
  lapiz: 'M4 20l1-4L16 5a2 2 0 0 1 3 3L8 19zM14 7l3 3',
  ojo: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
  senalar: 'M5 19L18 6M10 6h8v8',
  reloj: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 7v5l3.5 2',
  pedir: 'M4 5h16v11H9l-5 4zM10 9.2a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6 1.1M12 13.8v.01',
  igual: 'M3.5 5h6v6h-6zM14.5 5h6v6h-6zM7 16h10M7 19.5h10',
  accion: 'M13 4.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0M13.5 8l-2.5 5.5 3.5 3V21M11 13.5l-1.5 3.5H6M13.5 8l3.5 3h3M13.5 8L9 9.5 7.5 12.5',
  paleta: 'M12 3a9 9 0 1 0 0 18c1.2 0 1.6-1 1-1.9-.6-1-.1-2.1 1.1-2.1H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10zM7.5 11.5v.01M9.5 7.5v.01M14.5 7.5v.01M17 11v.01',
  tijeras: 'M3.5 7a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M3.5 17a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M8.2 8.6L20 18M8.2 15.4L20 6',
}

export default function TarjetaPrograma({ p, alumnoId, disena, tono }: { p: DatosTarjetaPrograma; alumnoId: string; disena: boolean; tono: Tono }) {
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const sinEmpezar = !p.href
  const superado = p.estado === 'dominado'
  const pct = superado ? 100 : p.pct
  const partes = p.partes?.length ? (superado ? p.partes.map(() => 100) : p.partes) : null
  const hechas = partes?.filter((x) => x >= 100).length ?? 0
  const resumen = p.detalle && !sinEmpezar
    ? p.detalle
    : sinEmpezar
    ? disena || p.propia
      ? 'Sin empezar · tocar para empezar'
      : 'Sin empezar'
    : superado
      ? 'Superado'
      : partes
        ? `${hechas} de ${partes.length} fases superadas`
        : 'En curso'

  const contenido = (
    <>
      <span
        className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl sm:h-16 sm:w-16 ${pendiente ? 'animate-pulse' : ''}`}
        style={superado ? { background: tono.color } : sinEmpezar ? { background: '#ffffff', boxShadow: `inset 0 0 0 2px ${tono.medio}` } : { background: tono.claro }}
        aria-hidden
      >
        <svg viewBox="0 0 24 24" className="h-7 w-7 sm:h-8 sm:w-8" fill="none" stroke={superado ? '#ffffff' : tono.oscuro} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d={TRAZOS[p.icono]} />
        </svg>
        {p.avisos.length > 0 && <span className="absolute -left-1 -top-1 h-3.5 w-3.5 rounded-full bg-orange-500 ring-2 ring-white" title={p.avisos.join('\n')} />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="flex items-baseline justify-between gap-3">
          <span className="min-w-0 text-base font-extrabold leading-tight text-slate-900">{p.nombre}</span>
          <span className="shrink-0 text-sm font-bold" style={{ color: sinEmpezar ? '#64748b' : tono.oscuro }}>
            {pendiente ? '…' : p.detalle && !superado ? '' : `${pct} %`}
          </span>
        </span>
        {partes ? (
          <span className="flex gap-[3px]" aria-hidden>
            {partes.map((x, i) => (
              <span key={i} className="h-2 flex-1 rounded-sm" style={{ background: colorParte(tono, x) }} />
            ))}
          </span>
        ) : (
          <span className="h-2 rounded-sm bg-slate-200" aria-hidden>
            <span className="block h-2 rounded-sm" style={{ width: `${pct}%`, background: tono.color }} />
          </span>
        )}
        <span className="text-xs text-slate-600">{resumen}</span>
      </span>
    </>
  )

  const clase =
    'flex w-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-slate-300 hover:shadow-md active:scale-[0.99] motion-reduce:transition-none outline-none focus-visible:ring-4 focus-visible:ring-slate-300'
  const etiquetaAria = `${p.nombre}: ${resumen}${sinEmpezar || (p.detalle && !superado) ? '' : `, ${pct}%`}`

  return (
    <li className="min-w-0">
      {p.href ? (
        <Link href={p.href} className={clase} aria-label={etiquetaAria}>
          {contenido}
        </Link>
      ) : (
        <button
          type="button"
          className={`${clase} cursor-pointer disabled:cursor-wait`}
          aria-label={etiquetaAria}
          disabled={pendiente}
          onClick={() => {
            if (!disena && !p.propia) {
              toast('Este programa lo empieza quien supervisa al alumno.', 'info')
              return
            }
            startTransition(async () => {
              const r = await empezarPrograma(alumnoId, p.baseId)
              if (r?.error) toast(r.error, 'error')
            })
          }}
        >
          {contenido}
        </button>
      )}
    </li>
  )
}
