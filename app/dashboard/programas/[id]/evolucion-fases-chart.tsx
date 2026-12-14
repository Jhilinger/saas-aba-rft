'use client'

// Gráfico de los programas por fases (un operante, sus topografías como fases): el eje se divide
// en tramos por fase; los sondeos con modelos nuevos (la medida del operante generalizado) van
// destacados y la enseñanza va detrás, en gris, como una línea por fase.

import {
  ComposedChart,
  Line,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea,
} from 'recharts'
import { useMemo, useRef } from 'react'
import { useTextos } from '../../textos/cliente'

type Bloque = { fecha: string; fechaISO: string; porcentaje: number }
export type ConjuntoGrafico = {
  id: string
  nombre: string
  fase: string
  sondeo: boolean
  bloques: Bloque[]
  estimulos: string[]
}
export type FaseGrafico = { id: string; numero: string; superada: boolean }

type Punto = { x: number; y: number; conjunto: string; fecha: string; sondeo: boolean }

const COLOR_SONDEO = '#4f46e5'
const COLOR_ENSENANZA = '#94a3b8'

export default function EvolucionFasesChart({
  conjuntos,
  fases,
  porcentajeDominio,
  porcentajeSondeo,
  titulo,
}: {
  conjuntos: ConjuntoGrafico[]
  fases: FaseGrafico[]
  porcentajeDominio: number
  porcentajeSondeo: number
  titulo?: string
}) {
  const ti = useTextos().imitacion
  const t = ti.grafico
  const chartRef = useRef<HTMLDivElement>(null)

  const { tramos, sondeos, maxSesion } = useMemo(() => {
    // Cada fase ocupa un tramo seguido del eje, por orden de su primer bloque; dentro del tramo,
    // los bloques van por fecha (sondeos y enseñanza mezclados, tal como se hicieron)
    const porFase = new Map<string, { b: Bloque; c: ConjuntoGrafico }[]>()
    for (const c of conjuntos)
      for (const b of c.bloques) {
        const l = porFase.get(c.fase) ?? []
        l.push({ b, c })
        porFase.set(c.fase, l)
      }
    const ordenadas = [...porFase.entries()]
      .map(([fase, l]) => ({ fase, l: l.sort((a, b) => a.b.fechaISO.localeCompare(b.b.fechaISO)) }))
      .sort((a, b) => a.l[0].b.fechaISO.localeCompare(b.l[0].b.fechaISO))

    let x = 0
    const sondeos: Punto[] = []
    const tramos = ordenadas.map(({ fase, l }) => {
      const desde = x + 1
      // Enseñanza: la línea se corta cada vez que cambia el conjunto (cada escalón, «uno a uno»… es un
      // cambio de condición), también al volver a un conjunto anterior
      const ensenanza: [string, Punto[]][] = []
      let previo: string | null = null
      for (const { b, c } of l) {
        const p = { x: ++x, y: b.porcentaje, conjunto: c.nombre, fecha: b.fecha, sondeo: c.sondeo }
        if (c.sondeo) sondeos.push(p)
        else if (previo === c.id) ensenanza[ensenanza.length - 1][1].push(p)
        else ensenanza.push([`${c.id}-${p.x}`, [p]])
        previo = c.id
      }
      const f = fases.find((d) => d.id === fase)
      const lista = conjuntos.filter((c) => c.fase === fase && c.bloques.length > 0)
      return {
        fase,
        numero: f?.numero ?? '',
        superada: !!f?.superada,
        desde,
        hasta: x,
        ensenanza,
        conjuntos: lista,
        nSondeos: lista.filter((c) => c.sondeo).reduce((s, c) => s + c.bloques.length, 0),
        nEnsenanza: ensenanza.reduce((s, [, v]) => s + v.length, 0),
      }
    })
    return { tramos, sondeos, maxSesion: x }
  }, [conjuntos, fases])

  const imprimir = () => {
    if (!chartRef.current) return
    const ventana = window.open('', '_blank')
    if (!ventana) return
    ventana.document.write(`<html><head><title>${titulo ?? ''}</title><style>body{margin:24px;font-family:sans-serif}h1{font-size:16px;margin-bottom:16px;color:#1e293b}details>*{display:block}</style></head><body>${titulo ? `<h1>${titulo}</h1>` : ''}${chartRef.current.innerHTML}</body></html>`)
    ventana.document.close()
    ventana.focus()
    setTimeout(() => {
      ventana.print()
      ventana.close()
    }, 300)
  }

  if (maxSesion === 0) return <p className="py-8 text-center text-slate-500">{t.sinDatos}</p>

  const nombreFase = (fase: string) => ti.fases[fase]?.nombre ?? fase

  return (
    <div className="space-y-2">
      <div className="flex justify-end">
        <button onClick={imprimir} className="text-xs font-medium text-indigo-600 hover:underline">
          {t.imprimir}
        </button>
      </div>

      <div ref={chartRef}>
        <div className="h-72 w-full sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart margin={{ top: 34, right: 16, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              {tramos.map((tr, i) => (
                <ReferenceArea
                  key={tr.fase}
                  x1={tr.desde - 0.5}
                  x2={tr.hasta + 0.5}
                  y1={0}
                  y2={100}
                  fill={i % 2 ? '#ffffff' : '#f1f5f9'}
                  fillOpacity={1}
                  stroke="#cbd5e1"
                  strokeOpacity={0.6}
                  ifOverflow="extendDomain"
                  label={{ value: `${tr.numero}${tr.superada ? ' ✓' : ''}`, position: 'top', offset: 14, fontSize: 12, fill: tr.superada ? '#059669' : '#475569', fontWeight: 600 }}
                />
              ))}
              <XAxis
                type="number"
                dataKey="x"
                domain={[0.5, maxSesion + 0.5]}
                ticks={Array.from({ length: maxSesion }, (_, i) => i + 1).filter((n) => maxSesion <= 20 || n % 5 === 0 || n === 1)}
                allowDataOverflow
                tick={{ fontSize: 12 }}
                label={{ value: t.sesion, position: 'insideBottom', offset: -10, fontSize: 12 }}
              />
              <YAxis type="number" dataKey="y" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fontSize: 12 }} unit="%" />
              <ReferenceLine y={porcentajeDominio} stroke="#94a3b8" strokeDasharray="4 4" />
              <Tooltip
                cursor={false}
                content={({ active, payload }) => {
                  const p = active ? (payload?.[0]?.payload as Punto | undefined) : undefined
                  if (!p) return null
                  return (
                    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-sm">
                      <p className="font-semibold text-slate-700">{p.conjunto}</p>
                      <p className="text-slate-500">
                        {p.fecha} · <span className="font-semibold text-slate-700">{Math.round(p.y)} %</span>
                      </p>
                    </div>
                  )
                }}
              />
              {tramos.flatMap((tr) =>
                tr.ensenanza.map(([id, puntos]) => (
                    <Line
                      key={id}
                      data={puntos}
                      dataKey="y"
                      type="linear"
                      stroke={COLOR_ENSENANZA}
                      strokeWidth={2}
                      dot={{ r: 3, fill: COLOR_ENSENANZA, stroke: COLOR_ENSENANZA }}
                      activeDot={{ r: 5 }}
                      isAnimationActive={false}
                    />
                ))
              )}
              <Scatter
                data={sondeos}
                dataKey="y"
                isAnimationActive={false}
                shape={(props: { cx?: number; cy?: number; payload?: Punto }) => {
                  const { cx = 0, cy = 0, payload } = props
                  const superado = (payload?.y ?? 0) >= porcentajeSondeo
                  return <circle cx={cx} cy={cy} r={6} fill={superado ? COLOR_SONDEO : '#ffffff'} stroke={COLOR_SONDEO} strokeWidth={2.5} />
                }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
          <span className="flex items-center gap-1.5">
            <svg width="26" height="12" aria-hidden><circle cx="6" cy="6" r="4.5" fill={COLOR_SONDEO} stroke={COLOR_SONDEO} strokeWidth="2" /><circle cx="20" cy="6" r="4.5" fill="#fff" stroke={COLOR_SONDEO} strokeWidth="2" /></svg>
            {t.sondeo(porcentajeSondeo)}
          </span>
          <span className="flex items-center gap-1.5">
            <svg width="22" height="12" aria-hidden><line x1="1" y1="6" x2="21" y2="6" stroke={COLOR_ENSENANZA} strokeWidth="2" /><circle cx="11" cy="6" r="3" fill={COLOR_ENSENANZA} /></svg>
            {t.ensenanza}
          </span>
          <span className="flex items-center gap-1.5">
            <svg width="22" height="12" aria-hidden><line x1="1" y1="6" x2="21" y2="6" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" /></svg>
            {t.criterio(porcentajeDominio)}
          </span>
        </div>

        <div className="mt-4">
          <p className="mb-1.5 text-sm font-semibold text-slate-700">{t.fases}</p>
          <ul className="divide-y divide-slate-100 rounded-md border border-slate-200 text-sm">
            {tramos.map((tr) => (
              <li key={tr.fase} className="px-3 py-2">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold text-slate-700">
                    {tr.numero} · {nombreFase(tr.fase)}
                  </span>
                  <span className={tr.superada ? 'text-xs font-medium text-emerald-700' : 'text-xs text-slate-500'}>
                    {tr.superada ? ti.superada : t.enCurso}
                  </span>
                  <span className="text-xs text-slate-500">· {t.resumen(tr.nSondeos, tr.nEnsenanza)}</span>
                </div>
                <details className="mt-1">
                  <summary className="cursor-pointer text-xs text-indigo-600">{t.verModelos}</summary>
                  <ul className="mt-1 space-y-1 text-xs">
                    {tr.conjuntos.map((c) => (
                      <li key={c.id}>
                        <span className="font-medium text-slate-700">{c.nombre}</span>{' '}
                        <span className="text-slate-400">({t.bloques(c.bloques.length)})</span>
                        <span className="text-slate-500">: {c.estimulos.join(', ')}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
