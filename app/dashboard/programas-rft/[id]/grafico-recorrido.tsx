'use client'

// Gráfico del recorrido (cambio de fase, como en ABA): todos los bloques del programa en
// orden, de todas las etapas y grupos. Líneas gruesas entre etapas (nombre arriba) y finas
// entre grupos (nombre abajo); la forma del punto dice el tipo de bloque; las valoraciones,
// en una fila aparte; al tocar un punto, el detalle con los aciertos de cada clase.
// Se imprime (gráfico y tabla completa) y se descarga como imagen o como tabla (CSV).
// Maqueta aprobada por el usuario el 2026-12-03. 2026-12-16: nombres de etapa en dos líneas si
// son largos, aviso (sombra y flechas) cuando el gráfico se desplaza de lado, al abrir se ve el
// final (lo más reciente) y botones para ver una sola fase.

import { useEffect, useMemo, useRef, useState } from 'react'
import { Panel } from '../../../ui'
import { fechaCorta, nombrePaso, recorridoCsv, resultado, segundos, type BloqueRecorrido } from './recorrido'
import { useTextos } from '../../textos/cliente'
import { nombreGrupoCorto } from '../../nombres-grupos'

// Colores fijos (la app es clara) para que la imagen descargada salga igual que en pantalla
const C = {
  superficie: '#ffffff',
  tinta: '#0f172a',
  tinta2: '#475569',
  apagado: '#94a3b8',
  rejilla: '#e2e8f0',
  eje: '#cbd5e1',
  serie: '#2a78d6',
  bien: '#0ca30c',
  criterio: '#eb6834',
}
const FUENTE = 'system-ui, -apple-system, "Segoe UI", sans-serif'
const M = { izq: 44, der: 16, arriba: 76, abajo: 84 }
const ALTO = 396


function descargar(nombre: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Nombre de etapa en una o dos líneas (corta por el espacio más cercano al centro)
function lineasEtapa(texto: string): string[] {
  if (texto.length <= 18 || !texto.includes(' ')) return [texto]
  const mitad = texto.length / 2
  let corte = -1
  for (let i = 0; i < texto.length; i++) if (texto[i] === ' ' && (corte < 0 || Math.abs(i - mitad) < Math.abs(corte - mitad))) corte = i
  return [texto.slice(0, corte), texto.slice(corte + 1)]
}

export default function GraficoRecorrido({
  bloques: todos,
  criterio,
  titulo,
  archivo,
}: {
  bloques: BloqueRecorrido[]
  criterio: number
  // Alumno y programa: encabezan la impresión y la imagen
  titulo: string
  // Nombre base de los archivos descargados
  archivo: string
}) {
  const t = useTextos()
  // Una sola fase (null: todas); los números de bloque son siempre los del recorrido completo
  const [fase, setFase] = useState<string | null>(null)
  const etapas = useMemo(() => [...new Set(todos.map((b) => b.etapa))], [todos])
  const { bloques, numeros } = useMemo(() => {
    const lista = todos.map((b, i) => ({ b, n: i + 1 })).filter((x) => !fase || x.b.etapa === fase)
    return { bloques: lista.map((x) => x.b), numeros: lista.map((x) => x.n) }
  }, [todos, fase])
  // La leyenda solo con lo que hay en el gráfico (el Naming e Igualar no tienen
  // transformación de funciones ni valoraciones)
  const hay = {
    test: bloques.some((b) => b.tipo === 'test'),
    transformacion: bloques.some((b) => b.tipo === 'transformacion'),
    valoracion: bloques.some((b) => b.tipo === 'valoracion'),
  }
  const contenedor = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [anchoVisible, setAnchoVisible] = useState(0)
  const [elegido, setElegido] = useState<number | null>(null)
  const [tablaAbierta, setTablaAbierta] = useState(false)

  useEffect(() => {
    const el = contenedor.current
    if (!el) return
    const medir = () => setAnchoVisible(el.clientWidth)
    medir()
    const obs = new ResizeObserver(medir)
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  // Posición de cada bloque: un paso fijo y cada etapa al menos tan ancha como su nombre; se
  // juntan los bloques (hasta 26 px) antes de desplazar de lado; si sobra sitio, se estiran
  const g = useMemo(() => {
    if (!anchoVisible || bloques.length === 0) return null
    const ctx = document.createElement('canvas').getContext('2d')
    if (ctx) ctx.font = `600 12px ${FUENTE}`
    const anchoLinea = (t: string) => (ctx ? ctx.measureText(t).width : t.length * 7) * 1.12
    const anchoTexto = (t: string) => Math.max(...lineasEtapa(t).map(anchoLinea)) + 28
    const colocar = (paso: number) => {
      const pos: number[] = []
      const limites: Record<number, number> = {}
      let cursor = M.izq + 22
      let inicio = M.izq
      bloques.forEach((b, i) => {
        const ant = bloques[i - 1]
        if (ant && ant.etapa !== b.etapa) {
          cursor = Math.max(cursor, inicio + anchoTexto(ant.etapa) + paso / 2)
          inicio = cursor - paso / 2
          limites[i] = inicio
        }
        pos.push(cursor)
        cursor += paso
      })
      const fin = Math.max(cursor - paso / 2, inicio + anchoTexto(bloques.at(-1)!.etapa))
      return { pos, limites, natural: fin + M.der }
    }
    let c = colocar(46)
    for (let paso = 42; paso >= 26 && c.natural > anchoVisible; paso -= 4) c = colocar(paso)
    const escala = anchoVisible > c.natural ? (anchoVisible - M.izq - M.der) / (c.natural - M.izq - M.der) : 1
    const ancho = Math.max(anchoVisible, c.natural)
    const x = (i: number) => M.izq + (c.pos[i] - M.izq) * escala
    const limite = (i: number) => M.izq + (c.limites[i] - M.izq) * escala
    return { ancho, x, limite }
  }, [anchoVisible, bloques])

  // ¿Hay más gráfico a un lado? Al cambiar los datos o la fase, se muestra el final
  const [lados, setLados] = useState({ izq: false, der: false })
  const medirLados = () => {
    const el = contenedor.current
    if (!el) return
    setLados({ izq: el.scrollLeft > 4, der: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 })
  }
  useEffect(() => {
    const el = contenedor.current
    if (!el || !g) return
    el.scrollLeft = el.scrollWidth
    medirLados()
  }, [g])
  const desplazar = (sentido: 1 | -1) => contenedor.current?.scrollBy({ left: sentido * contenedor.current.clientWidth * 0.7, behavior: 'smooth' })

  const y = (p: number) => M.arriba + (ALTO - M.arriba - M.abajo) * (1 - p / 100)
  const filaValoracion = M.arriba - 22

  // Se imprime por separado el gráfico o la tabla (usuario, 2026-12-22)
  const imprimir = (zona: 'grafico' | 'tabla') => {
    if (zona === 'tabla') setTablaAbierta(true)
    setElegido(null)
    const clase = `imprimiendo-${zona}`
    document.body.classList.add(clase)
    const quitar = () => {
      document.body.classList.remove(clase)
      window.removeEventListener('afterprint', quitar)
    }
    window.addEventListener('afterprint', quitar)
    setTimeout(() => window.print(), 50)
  }

  const descargarImagen = () => {
    const svg = svgRef.current
    if (!svg || !g) return
    // Sin la marca del punto elegido
    const copia = svg.cloneNode(true) as SVGSVGElement
    copia.querySelectorAll('[data-marca]').forEach((m) => m.remove())
    const datos = new XMLSerializer().serializeToString(copia)
    const img = new Image()
    img.onload = () => {
      const k = 2
      const cab = 40
      const lienzo = document.createElement('canvas')
      lienzo.width = g.ancho * k
      lienzo.height = (ALTO + cab) * k
      const ctx = lienzo.getContext('2d')!
      ctx.scale(k, k)
      ctx.fillStyle = C.superficie
      ctx.fillRect(0, 0, g.ancho, ALTO + cab)
      ctx.fillStyle = C.tinta
      ctx.font = `600 15px ${FUENTE}`
      ctx.fillText(titulo, M.izq - 30, 26)
      ctx.drawImage(img, 0, cab, g.ancho, ALTO)
      lienzo.toBlob((b) => b && descargar(`${archivo}.png`, b), 'image/png')
    }
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(datos)
  }

  const descargarTabla = () => descargar(`${archivo}.csv`, new Blob([recorridoCsv(bloques, criterio, t)], { type: 'text/csv;charset=utf-8' }))

  if (todos.length === 0) {
    return (
      <Panel className="p-5">
        <p className="text-sm font-semibold text-slate-700">{t.recorrido.titulo}</p>
        <p className="mt-1 text-sm text-slate-500">{t.recorrido.sinBloques}</p>
      </Panel>
    )
  }

  const b = elegido !== null ? bloques[elegido] : null

  return (
    // Gráfico y tabla, en tarjetas separadas, cada una con su imprimir y su descarga (usuario, 2026-12-22)
    <div className="space-y-4">
      {/* Al imprimir con un botón, solo se imprime su tarjeta */}
      <style>{`
        @media print {
          ${(['grafico', 'tabla'] as const)
            .map(
              (z) => `
          body.imprimiendo-${z} *:not(:has(.zona-${z})):not(.zona-${z}):not(.zona-${z} *) { display: none !important; }
          body.imprimiendo-${z} *:has(.zona-${z}) { padding: 0 !important; margin: 0 !important; border: 0 !important; box-shadow: none !important; }
          body.imprimiendo-${z} .zona-${z} { box-shadow: none; border: 0; }`
            )
            .join('')}
          .zona-grafico .lienzo-recorrido { overflow: visible !important; }
          .zona-grafico .lienzo-recorrido svg { width: 100% !important; height: auto !important; }
          .zona-tabla table { font-size: 10px; }
          .zona-tabla tr { break-inside: avoid; }
        }
      `}</style>
    <Panel className="zona-grafico space-y-3 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-700">{t.recorrido.titulo}</p>
          <p className="hidden text-base font-semibold text-slate-800 print:block">{titulo}</p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <button type="button" onClick={() => imprimir('grafico')} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
            {t.recorrido.imprimir}
          </button>
          <button type="button" onClick={descargarImagen} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
            {t.recorrido.descargarGrafico}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600" aria-label={t.recorrido.leyendaAria}>
        <span className="inline-flex items-center gap-1.5"><svg width="14" height="14"><circle cx="7" cy="7" r="5" fill={C.serie} /></svg>{t.recorrido.leyenda.ensenanza}</span>
        {hay.test && <span className="inline-flex items-center gap-1.5"><svg width="14" height="14"><circle cx="7" cy="7" r="5" fill={C.superficie} stroke={C.serie} strokeWidth="2" /></svg>{t.recorrido.leyenda.test}</span>}
        {hay.transformacion && <span className="inline-flex items-center gap-1.5"><svg width="14" height="14"><path d="M7 1.5 L12.5 12 L1.5 12 Z" fill={C.superficie} stroke={C.serie} strokeWidth="2" /></svg>{t.recorrido.leyenda.transformacion}</span>}
        {(hay.test || hay.transformacion) && <span className="inline-flex items-center gap-1.5"><svg width="14" height="14"><circle cx="7" cy="7" r="5" fill={C.bien} /></svg>{t.recorrido.leyenda.superado}</span>}
        {hay.valoracion && <span className="inline-flex items-center gap-1.5"><svg width="14" height="14"><path d="M7 1 L13 7 L7 13 L1 7 Z" fill={C.tinta2} /></svg>{t.recorrido.leyenda.valoracionSi}</span>}
        {hay.valoracion && <span className="inline-flex items-center gap-1.5"><svg width="14" height="14"><path d="M7 1 L13 7 L7 13 L1 7 Z" fill={C.superficie} stroke={C.tinta2} strokeWidth="2" /></svg>{t.recorrido.leyenda.valoracionNo}</span>}
        <span className="inline-flex items-center gap-1.5"><svg width="16" height="14"><line x1="0" x2="16" y1="7" y2="7" stroke={C.criterio} strokeWidth="2" /></svg>{t.recorrido.leyenda.criterio(criterio)}</span>
      </div>

      {etapas.length > 1 && (
        <div className="flex flex-wrap gap-1.5 print:hidden" role="group" aria-label={t.recorrido.verFase}>
          {[null, ...etapas].map((e) => (
            <button
              key={e ?? 'todas'}
              type="button"
              aria-pressed={fase === e}
              onClick={() => { setFase(e); setElegido(null) }}
              className={`rounded-full border px-2.5 py-1 text-xs ${fase === e ? 'border-indigo-500 bg-indigo-50 font-semibold text-indigo-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
            >
              {e ?? t.recorrido.todas}
            </button>
          ))}
        </div>
      )}

      <div className="relative">
      <div ref={contenedor} onScroll={medirLados} className="lienzo-recorrido relative overflow-x-auto">
        {g && (
          <svg
            ref={svgRef}
            xmlns="http://www.w3.org/2000/svg"
            width={g.ancho}
            height={ALTO}
            viewBox={`0 0 ${g.ancho} ${ALTO}`}
            role="img"
            aria-label={t.recorrido.graficoAria}
            fontFamily={FUENTE}
            onClick={(e) => e.target === e.currentTarget && setElegido(null)}
          >
            <rect x="0" y="0" width={g.ancho} height={ALTO} fill={C.superficie} />
            {/* Rejilla, eje y criterio */}
            {[0, 50, 100].map((p) => (
              <g key={p}>
                <line x1={M.izq} x2={g.ancho - M.der} y1={y(p)} y2={y(p)} stroke={p === 0 ? C.eje : C.rejilla} strokeWidth="1" />
                <text x={M.izq - 8} y={y(p) + 4} textAnchor="end" fontSize="11" fill={C.apagado}>{p} %</text>
              </g>
            ))}
            <line x1={M.izq} x2={g.ancho - M.der} y1={y(criterio)} y2={y(criterio)} stroke={C.criterio} strokeWidth="1.5" />
            <text x={M.izq - 8} y={y(criterio) + 4} textAnchor="end" fontSize="11" fill={C.tinta2}>{criterio} %</text>

            {/* Cambios de grupo (finos) y de etapa (gruesos), y nombres de grupo bajo el eje */}
            {bloques.map((bl, i) => {
              const sig = bloques[i + 1]
              if (sig && sig.clave === bl.clave) return null
              let ini = i
              while (ini > 0 && bloques[ini - 1].clave === bl.clave) ini--
              const cx = (g.x(ini) + g.x(i)) / 2
              const cy = ALTO - M.abajo + 18
              const nuevaEtapa = !!sig && sig.etapa !== bl.etapa
              const lx = sig ? (nuevaEtapa ? g.limite(i + 1) : (g.x(i) + g.x(i + 1)) / 2) : 0
              return (
                <g key={`g${i}`}>
                  {/* En los programas sin etapas, el nombre del grupo ya está arriba */}
                  {bl.etapa !== bl.clave && (
                    <text x={cx} y={cy} textAnchor="end" fontSize="11" fill={C.tinta2} transform={`rotate(-35 ${cx} ${cy})`}>
                      {nombreGrupoCorto(bl.clave, t)}
                    </text>
                  )}
                  {sig && (
                    <line
                      x1={lx}
                      x2={lx}
                      y1={nuevaEtapa ? 8 : M.arriba - 4}
                      y2={ALTO - M.abajo}
                      stroke={nuevaEtapa ? C.tinta2 : C.eje}
                      strokeWidth={nuevaEtapa ? 1.5 : 1}
                    />
                  )}
                </g>
              )
            })}
            {bloques.map((bl, i) => {
              if (i > 0 && bloques[i - 1].etapa === bl.etapa) return null
              const izq = i === 0 ? M.izq : g.limite(i)
              return (
                <text key={`e${i}`} x={izq + 8} y="20" fontSize="12" fontWeight="600" fill={C.tinta}>
                  {lineasEtapa(bl.etapa).map((l, k) => (
                    <tspan key={k} x={izq + 8} dy={k === 0 ? 0 : 14}>{l}</tspan>
                  ))}
                </text>
              )
            })}

            {/* Une los bloques seguidos del mismo grupo y el mismo paso */}
            {bloques.map((bl, i) => {
              const a = bloques[i - 1]
              if (!a || a.tipo === 'valoracion' || bl.tipo === 'valoracion') return null
              if (a.clave !== bl.clave || a.fase !== bl.fase || a.origen !== bl.origen || a.destino !== bl.destino) return null
              return <line key={`l${i}`} x1={g.x(i - 1)} y1={y(a.porcentaje)} x2={g.x(i)} y2={y(bl.porcentaje)} stroke={C.serie} strokeWidth="2" strokeLinecap="round" />
            })}

            {/* Puntos */}
            {bloques.map((bl, i) => {
              const px = g.x(i)
              const py = bl.tipo === 'valoracion' ? filaValoracion : y(bl.porcentaje)
              const superado = (bl.tipo === 'test' || bl.tipo === 'transformacion') && bl.porcentaje >= criterio
              const relleno =
                bl.tipo === 'ensenanza' ? C.serie : superado ? C.bien : bl.tipo === 'valoracion' && bl.consistente ? C.tinta2 : C.superficie
              const trazo = bl.tipo === 'valoracion' ? C.tinta2 : superado ? C.bien : C.serie
              return (
                <g
                  key={`p${i}`}
                  tabIndex={0}
                  role="button"
                  aria-label={t.recorrido.puntoAria(bl.grupo, numeros[i])}
                  style={{ cursor: 'pointer', outline: 'none' }}
                  onMouseEnter={() => setElegido(i)}
                  onMouseLeave={() => setElegido(null)}
                  onFocus={() => setElegido(i)}
                  onBlur={() => setElegido(null)}
                  onClick={() => setElegido(i)}
                >
                  {bl.tipo === 'transformacion' ? (
                    <path d={`M${px} ${py - 7} L${px + 7} ${py + 5} L${px - 7} ${py + 5} Z`} fill={relleno} stroke={trazo} strokeWidth="2" />
                  ) : bl.tipo === 'valoracion' ? (
                    <path d={`M${px} ${py - 7} L${px + 7} ${py} L${px} ${py + 7} L${px - 7} ${py} Z`} fill={relleno} stroke={trazo} strokeWidth="2" />
                  ) : (
                    <>
                      <circle cx={px} cy={py} r="7" fill={C.superficie} />
                      <circle cx={px} cy={py} r="5" fill={relleno} stroke={trazo} strokeWidth={bl.tipo === 'ensenanza' ? 0 : 2} />
                    </>
                  )}
                  {elegido === i && <circle data-marca cx={px} cy={py} r="11" fill="none" stroke={C.apagado} strokeWidth="1" />}
                  <circle cx={px} cy={py} r="16" fill="transparent" />
                </g>
              )
            })}
          </svg>
        )}

        {/* Detalle del punto elegido, con los aciertos de cada clase */}
        {g && b && elegido !== null && (
          <div
            className="pointer-events-none absolute z-10 min-w-[200px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 shadow-lg print:hidden"
            // A la izquierda del punto (se suele avanzar hacia la derecha: así no tapa los
            // siguientes); a la derecha solo si no cabe
            style={
              g.x(elegido) > 240
                ? { left: g.x(elegido) - 14, transform: 'translateX(-100%)', top: Math.max((b.tipo === 'valoracion' ? filaValoracion : y(b.porcentaje)) - 70, 0) }
                : { left: g.x(elegido) + 14, top: Math.max((b.tipo === 'valoracion' ? filaValoracion : y(b.porcentaje)) - 70, 0) }
            }
          >
            <p className="text-[13px] font-semibold text-slate-900">{b.grupo}</p>
            <p>{nombrePaso(b, t)}</p>
            <p>{resultado(b, criterio, t)}</p>
            {b.tipo !== 'valoracion' && (b.conAyuda > 0 || b.latenciaMs !== null) && (
              <p className="text-slate-500">
                {[b.conAyuda > 0 ? t.recorrido.resultado.conAyuda(b.conAyuda) : null, b.latenciaMs !== null ? t.recorrido.resultado.latencia(segundos(b.latenciaMs)) : null]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
            {b.tipo !== 'valoracion' && b.clases.length > 0 && (
              <div className="my-1.5 grid grid-cols-[auto_auto] gap-x-4 border-y border-slate-100 py-1.5 tabular-nums">
                {b.clases.map((c) => (
                  <div key={c.clase} className="contents">
                    <span>{c.clase}</span>
                    <span className={`text-right ${c.aciertos < c.total / 2 ? 'font-semibold' : ''}`}>
                      {c.aciertos} de {c.total}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <p className="text-slate-500">
              {fechaCorta(b.fecha)} · {t.recorrido.resultado.bloque(numeros[elegido])}
            </p>
          </div>
        )}
      </div>
      {/* Hay más gráfico a un lado: sombra y flecha */}
      {lados.izq && (
        <>
          {/* El eje de porcentajes se queda a la vista al desplazar */}
          <svg className="pointer-events-none absolute left-0 top-0 print:hidden" width={M.izq} height={ALTO} aria-hidden="true" fontFamily={FUENTE}>
            <rect x="0" y="0" width={M.izq} height={ALTO} fill={C.superficie} />
            {[0, 50, 100].map((p) => (
              <text key={p} x={M.izq - 8} y={y(p) + 4} textAnchor="end" fontSize="11" fill={C.apagado}>{p} %</text>
            ))}
            <text x={M.izq - 8} y={y(criterio) + 4} textAnchor="end" fontSize="11" fill={C.tinta2}>{criterio} %</text>
          </svg>
          <button type="button" aria-label={t.recorrido.anteriores} onClick={() => desplazar(-1)} className="absolute inset-y-0 flex w-10 items-center justify-start bg-gradient-to-r from-white to-transparent pl-1 text-lg text-slate-500 print:hidden" style={{ left: M.izq }}>
            ‹
          </button>
        </>
      )}
      {lados.der && (
        <button type="button" aria-label={t.recorrido.siguientes} onClick={() => desplazar(1)} className="absolute inset-y-0 right-0 flex w-10 items-center justify-end bg-gradient-to-l from-white to-transparent pr-1 text-lg text-slate-500 print:hidden">
          ›
        </button>
      )}
      </div>
    </Panel>

    <Panel className="zona-tabla px-4 py-3 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" aria-expanded={tablaAbierta} onClick={() => setTablaAbierta((a) => !a)} className="text-sm font-medium text-slate-600 print:hidden">
          <span className="mr-1.5 inline-block text-xs" aria-hidden>{tablaAbierta ? '▼' : '▶'}</span>
          {t.recorrido.verTabla}
        </button>
        <p className="hidden text-base font-semibold text-slate-800 print:block">{titulo}</p>
        <div className="flex flex-wrap gap-2 print:hidden">
          <button type="button" onClick={() => imprimir('tabla')} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
            {t.recorrido.imprimir}
          </button>
          <button type="button" onClick={descargarTabla} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
            {t.recorrido.descargarTabla}
          </button>
        </div>
      </div>
      {tablaAbierta && (
        <div className="mt-2 overflow-x-auto">
          <table className="w-full border-collapse text-xs tabular-nums">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                {['#', ...(['fecha', 'etapa', 'grupo', 'paso', 'resultado', 'conAyuda', 'latencia', 'porClase'] as const).map((k) => t.recorrido.columnas[k])].map((h) => (
                  <th key={h} className="px-2 py-1.5 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bloques.map((bl, i) => (
                <tr key={i} className="border-b border-slate-100 align-top">
                  <td className="px-2 py-1.5">{numeros[i]}</td>
                  <td className="whitespace-nowrap px-2 py-1.5">{fechaCorta(bl.fecha)}</td>
                  <td className="px-2 py-1.5">{bl.etapa}</td>
                  <td className="px-2 py-1.5">{bl.grupo}</td>
                  <td className="px-2 py-1.5">{nombrePaso(bl, t)}</td>
                  <td className="px-2 py-1.5">{resultado(bl, criterio, t)}</td>
                  <td className="px-2 py-1.5 text-right">{bl.tipo === 'valoracion' ? '' : bl.conAyuda}</td>
                  <td className="whitespace-nowrap px-2 py-1.5 text-right">{bl.latenciaMs === null ? '' : `${segundos(bl.latenciaMs)} s`}</td>
                  <td className="px-2 py-1.5">
                    {bl.tipo === 'valoracion' ? '' : bl.clases.map((c) => `${c.clase} ${c.aciertos}/${c.total}`).join(' · ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
    </div>
  )
}
