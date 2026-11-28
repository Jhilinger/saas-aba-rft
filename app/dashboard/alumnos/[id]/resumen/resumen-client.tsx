'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Panel } from '../../../../ui'

// Estados ordinales en una sola gama de azul (validada para daltonismo): el
// verde y el ámbar quedan para los avisos de la app
export type EstadoCelda = 'intervencion' | 'partida' | 'adquisicion' | 'sin'
export type FaseCelda = { fase: string; estado: EstadoCelda }
export type CeldaResumen = { codigo: string | null; nombre: string; estado: EstadoCelda; href: string | null; fases?: FaseCelda[] }
export type DominioResumen = { codigo: string; nombre: string; nivel: number; celdas: CeldaResumen[] }
export type PuntoEvolucion = { mes: string; total: number }

const ORDEN: EstadoCelda[] = ['intervencion', 'partida', 'adquisicion', 'sin']
const ESTADO: Record<EstadoCelda, { label: string; fondo: string; borde: string }> = {
  intervencion: { label: 'Dominado en intervención', fondo: '#1c5cab', borde: '#1c5cab' },
  partida: { label: 'Dominado en el punto de partida', fondo: '#3987e5', borde: '#3987e5' },
  adquisicion: { label: 'En adquisición', fondo: '#86b6ef', borde: '#86b6ef' },
  sin: { label: 'Sin enseñar', fondo: '#ffffff', borde: '#c9d3d6' },
}
const NOMBRE_FASE: Record<string, string> = {
  entrenamiento: 'Entrenamiento',
  test_mutuo: 'Mutuo',
  test_combinatorio: 'Combinatorio',
  transformacion_funciones: 'Transformación',
}
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const etiquetaMes = (m: string) => `${MESES[Number(m.slice(5, 7)) - 1]} ${m.slice(2, 4)}`

const dominado = (e: EstadoCelda) => e === 'intervencion' || e === 'partida'
const pct = (d: DominioResumen) => (d.celdas.length ? Math.round((d.celdas.filter((c) => dominado(c.estado)).length / d.celdas.length) * 100) : 0)

function Muestra({ e }: { e: EstadoCelda }) {
  return <span className="inline-block h-3 w-3 rounded-[3px] border" style={{ background: ESTADO[e].fondo, borderColor: ESTADO[e].borde }} />
}

// Tooltip compartido (posición fija junto al elemento señalado)
type Tip = { texto: string; x: number; y: number } | null
const useTooltip = () => {
  const [tip, setTip] = useState<Tip>(null)
  const props = (texto: string) => ({
    tabIndex: 0,
    'aria-label': texto,
    onMouseEnter: (e: React.MouseEvent<HTMLElement | SVGElement>) => {
      const r = e.currentTarget.getBoundingClientRect()
      setTip({ texto, x: r.left, y: r.bottom })
    },
    onFocus: (e: React.FocusEvent<HTMLElement | SVGElement>) => {
      const r = e.currentTarget.getBoundingClientRect()
      setTip({ texto, x: r.left, y: r.bottom })
    },
    onMouseLeave: () => setTip(null),
    onBlur: () => setTip(null),
  })
  return { tip, props, ocultar: () => setTip(null) }
}

function Celda({ c, props }: { c: CeldaResumen; props: (t: string) => object }) {
  const texto = `${c.codigo ?? ''} ${c.nombre} · ${ESTADO[c.estado].label}${
    c.fases ? ` · ${c.fases.map((f) => `${NOMBRE_FASE[f.fase] ?? f.fase}: ${ESTADO[f.estado].label.toLowerCase()}`).join(', ')}` : ''
  }`
  // Partido en fases solo cuando están en estados distintos (si no, el cuadro
  // entero dice lo mismo con menos ruido)
  const partido = !!c.fases && new Set(c.fases.map((f) => f.estado)).size > 1
  const cuerpo = partido && c.fases ? (
    <span className="flex h-full w-full overflow-hidden rounded-[2px]">
      {c.fases.map((f, i) => (
        <span key={i} className="h-full flex-1" style={{ background: ESTADO[f.estado].fondo, marginLeft: i ? 1 : 0 }} />
      ))}
    </span>
  ) : null
  const clase = 'inline-flex h-[15px] w-[15px] rounded-[3px] border p-px outline-offset-1 hover:outline hover:outline-2 hover:outline-slate-800 focus:outline focus:outline-2 focus:outline-slate-800'
  const estilo = { background: partido ? '#ffffff' : ESTADO[c.estado].fondo, borderColor: ESTADO[c.estado].borde }
  return c.href ? (
    <Link href={c.href} className={clase} style={estilo} {...props(texto)}>
      {cuerpo}
    </Link>
  ) : (
    <span className={clase} style={estilo} {...props(texto)}>
      {cuerpo}
    </span>
  )
}

function Evolucion({ puntos, props }: { puntos: PuntoEvolucion[]; props: (t: string) => object }) {
  const [activo, setActivo] = useState<number | null>(null)
  if (puntos.length < 2)
    return <p className="text-sm text-slate-500">Todavía no hay programas dominados en intervención para ver la evolución.</p>
  const W = 640, H = 200, ml = 32, mr = 12, mt = 12, mb = 28
  const max = Math.max(...puntos.map((p) => p.total), 1)
  const x = (i: number) => ml + (i / (puntos.length - 1)) * (W - ml - mr)
  const y = (v: number) => mt + (1 - v / max) * (H - mt - mb)
  const marcas = [0, Math.round(max / 2), max].filter((v, i, a) => a.indexOf(v) === i)
  const cadaCuanto = Math.ceil(puntos.length / 8)
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Programas dominados en intervención por mes" onMouseLeave={() => setActivo(null)}>
        {marcas.map((v) => (
          <g key={v}>
            <line x1={ml} x2={W - mr} y1={y(v)} y2={y(v)} stroke="#e2e8f0" strokeWidth={1} />
            <text x={ml - 6} y={y(v) + 4} textAnchor="end" fontSize={11} fill="#64748b">
              {v}
            </text>
          </g>
        ))}
        {puntos.map((p, i) =>
          i % cadaCuanto === 0 || i === puntos.length - 1 ? (
            <text key={p.mes} x={x(i)} y={H - 8} textAnchor={i === 0 ? 'start' : i === puntos.length - 1 ? 'end' : 'middle'} fontSize={11} fill="#64748b">
              {etiquetaMes(p.mes)}
            </text>
          ) : null
        )}
        <polyline fill="none" stroke="#1c5cab" strokeWidth={2} points={puntos.map((p, i) => `${x(i)},${y(p.total)}`).join(' ')} />
        {activo !== null && <line x1={x(activo)} x2={x(activo)} y1={mt} y2={H - mb} stroke="#94a3b8" strokeWidth={1} strokeDasharray="3 3" />}
        {puntos.map((p, i) => (
          <g key={p.mes}>
            <rect
              x={x(i) - (W - ml - mr) / (puntos.length - 1) / 2}
              y={mt}
              width={(W - ml - mr) / (puntos.length - 1)}
              height={H - mt - mb}
              fill="transparent"
              onMouseEnter={() => setActivo(i)}
              {...props(`${etiquetaMes(p.mes)}: ${p.total} ${p.total === 1 ? 'programa dominado' : 'programas dominados'} en total`)}
            />
            <circle cx={x(i)} cy={y(p.total)} r={activo === i ? 5 : 4} fill="#1c5cab" stroke="#ffffff" strokeWidth={2} pointerEvents="none" />
          </g>
        ))}
      </svg>
    </div>
  )
}

export default function ResumenClient({
  alumno,
  niveles,
  dominios,
  evolucion,
  entrevista,
}: {
  alumno: string
  niveles: { numero: number; nombre: string; porcentaje: number | null }[]
  dominios: DominioResumen[]
  evolucion: PuntoEvolucion[]
  entrevista: { fecha: string; dominio: string | null; texto: string } | null
}) {
  const { tip, props } = useTooltip()
  const todas = dominios.flatMap((d) => d.celdas)
  const n = (e: EstadoCelda) => todas.filter((c) => c.estado === e).length
  const actual = niveles.find((x) => (x.porcentaje ?? 0) < 80) ?? niveles[niveles.length - 1]
  const tarjetas: [string, string][] = [
    [`${n('intervencion') + n('partida')}`, `programas dominados de ${todas.length} (${n('intervencion')} en intervención)`],
    [`${n('adquisicion')}`, 'programas en adquisición'],
    [actual ? `Nivel ${actual.numero}` : '—', actual ? `nivel actual (${actual.porcentaje ?? 0} % dominado)` : ''],
    [entrevista?.dominio ?? '—', entrevista ? `recomendado en la entrevista inicial del ${entrevista.fecha}` : 'sin entrevista inicial todavía'],
  ]

  return (
    // Al imprimir, los navegadores quitan los fondos: las barras y los cuadros son fondos, así que se fuerzan
    <div className="space-y-5" style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-800">Resumen de {alumno}</h2>
        <button onClick={() => window.print()} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 print:hidden">
          🖨 Imprimir o guardar en PDF
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tarjetas.map(([v, l]) => (
          <Panel key={l} className="p-4 print:shadow-none">
            <p className="text-2xl font-semibold tabular-nums text-slate-800">{v}</p>
            <p className="text-xs text-slate-500">{l}</p>
          </Panel>
        ))}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
        {ORDEN.map((e) => (
          <span key={e} className="inline-flex items-center gap-1.5">
            <Muestra e={e} /> {ESTADO[e].label}
          </span>
        ))}
      </div>

      <Panel className="space-y-3 p-4 print:shadow-none">
        <h3 className="font-semibold text-slate-800">Por niveles</h3>
        {niveles.map((nv) => {
          const cs = dominios.filter((d) => d.nivel === nv.numero).flatMap((d) => d.celdas)
          if (!cs.length) return null
          return (
            <div key={nv.numero} className="grid grid-cols-[1fr_3rem] items-center gap-x-3 gap-y-1 text-sm sm:grid-cols-[14rem_1fr_3rem]">
              <span className="col-span-2 text-slate-700 sm:col-span-1">
                Nivel {nv.numero} · {nv.nombre}
              </span>
              <div className="flex h-3.5 gap-[2px] overflow-hidden rounded bg-slate-100">
                {(['intervencion', 'partida', 'adquisicion'] as const).map((e) => {
                  const k = cs.filter((c) => c.estado === e).length
                  return k ? (
                    <span key={e} className="h-full" style={{ width: `${(k / cs.length) * 100}%`, background: ESTADO[e].fondo }} {...props(`Nivel ${nv.numero}: ${k} de ${cs.length} · ${ESTADO[e].label}`)} />
                  ) : null
                })}
              </div>
              <span className="text-right font-semibold tabular-nums text-slate-800">{nv.porcentaje ?? 0} %</span>
            </div>
          )
        })}
      </Panel>

      <Panel className="space-y-3 p-4 print:shadow-none">
        <div>
          <h3 className="font-semibold text-slate-800">Rejilla del currículo</h3>
          <p className="text-xs text-slate-500">
            Una fila por dominio y un cuadro por programa, en el orden del currículo. Los relacionales en curso se parten en sus fases (entrenamiento,
            mutuo, combinatorio, transformación). Toque un cuadro para ver el programa.
          </p>
        </div>
        {niveles.map((nv) => {
          const ds = dominios.filter((d) => d.nivel === nv.numero)
          if (!ds.length) return null
          return (
            <div key={nv.numero} className="space-y-1.5">
              <p className="pt-1 text-sm font-semibold text-slate-700">
                Nivel {nv.numero} · {nv.nombre}
              </p>
              {ds.map((d) => (
                <div key={d.codigo} className="grid grid-cols-[1fr_3rem] items-center gap-x-3 gap-y-1 text-sm sm:grid-cols-[14rem_1fr_3rem]">
                  <span className="col-span-2 min-w-0 text-slate-700 sm:col-span-1">
                    <span className="mr-1 font-mono text-xs text-indigo-700">{d.codigo}</span>
                    {d.nombre}
                    {entrevista?.dominio === d.codigo && <span className="ml-1.5 text-xs font-semibold text-orange-600">◀ empezar aquí (entrevista)</span>}
                  </span>
                  <div className="flex flex-wrap gap-[3px]">
                    {d.celdas.map((c, i) => (
                      <Celda key={i} c={c} props={props} />
                    ))}
                  </div>
                  <span className="text-right font-semibold tabular-nums text-slate-800">{pct(d)} %</span>
                </div>
              ))}
            </div>
          )
        })}
      </Panel>

      <Panel className="space-y-2 p-4 print:shadow-none">
        <h3 className="font-semibold text-slate-800">Evolución</h3>
        <p className="text-xs text-slate-500">Programas dominados en intervención, acumulados por mes.</p>
        <Evolucion puntos={evolucion} props={props} />
      </Panel>

      {tip && (
        <div
          className="pointer-events-none fixed z-50 max-w-xs rounded-md bg-slate-800 px-2.5 py-1.5 text-xs text-white print:hidden"
          style={{ left: Math.min(tip.x, typeof window !== 'undefined' ? window.innerWidth - 300 : tip.x), top: tip.y + 6 }}
        >
          {tip.texto}
        </div>
      )}
    </div>
  )
}
