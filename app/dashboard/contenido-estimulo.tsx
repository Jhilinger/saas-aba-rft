import Figura from './figuras'
import type { EstimuloPantalla } from './estimulo-pantalla'
import EscenaPersonajes from './escena-personajes'

// Contenido de un estímulo dentro de una tarjeta de lado `lado` (expresión
// CSS): emoji, figuras y textos se dimensionan como fracción de ese lado
export default function ContenidoEstimulo({
  estimulo,
  lado,
  urlImagen,
}: {
  estimulo: EstimuloPantalla
  lado: string
  // concepto del banco → URL del ejemplar que toca
  urlImagen: (concepto: string) => string | null | undefined
}) {
  const f = (k: number) => `calc(${lado} * ${k})`
  // La escena es más ancha que la tarjeta (ANCHO_ESCENA): quien la contiene le da ese ancho
  if ('escena' in estimulo) return <EscenaPersonajes escena={estimulo.escena} alto={lado} urlImagen={urlImagen} />
  if ('sim' in estimulo)
    return (
      <span className="leading-none text-black" style={{ fontFamily: 'var(--font-simbolos), serif', fontSize: f(0.62) }}>
        {estimulo.sim}
      </span>
    )
  if ('par' in estimulo) {
    // Pareja: dos huecos de casi media tarjeta; trío: tres de un tercio
    const hueco = estimulo.par.length === 3 ? 0.31 : 0.46
    return (
      <span className="flex items-center justify-center" style={{ gap: f(estimulo.par.length === 3 ? 0.03 : 0.05) }}>
        {estimulo.par.map((e, i) => (
          <span key={i} className="flex items-center justify-center rounded-xl bg-slate-50" style={{ width: f(hueco), height: f(hueco) }}>
            <ContenidoEstimulo estimulo={e} lado={f(hueco)} urlImagen={urlImagen} />
          </span>
        ))}
      </span>
    )
  }
  if ('forma' in estimulo) {
    if (estimulo.forma === 'lapiz') {
      // Lápiz horizontal; su longitud es la fracción valor del ancho
      const largo = Math.max(0.15, Math.min(1, estimulo.valor)) * 0.9
      return (
        <svg viewBox="0 0 100 20" preserveAspectRatio="none" style={{ width: f(largo), height: f(0.12) }} aria-hidden>
          <rect x="0" y="3" width="84" height="14" rx="2" fill="#F2B84B" />
          <rect x="0" y="3" width="8" height="14" rx="2" fill="#E07A5F" />
          <polygon points="84,3 100,10 84,17" fill="#E9D5B5" />
          <polygon points="95,8 100,10 95,12" fill="#334155" />
        </svg>
      )
    }
    // Torre de bloques de colores
    const bloques = Math.max(1, Math.min(10, Math.round(estimulo.valor)))
    const COLORES = ['#E07A5F', '#0F4C5C', '#F2B84B', '#81B29A', '#3D405B']
    return (
      <span className="flex flex-col-reverse items-center" style={{ height: f(0.9), justifyContent: 'flex-start' }}>
        {Array.from({ length: bloques }, (_, i) => (
          <span key={i} className="rounded-sm" style={{ width: f(0.3), height: f(0.085), background: COLORES[i % COLORES.length], marginTop: f(0.004) }} />
        ))}
      </span>
    )
  }
  if ('puntos' in estimulo) {
    // Cuadros de diez: una fila de cinco y otra de cinco por cada diez
    const n = Math.max(0, Math.min(20, Math.round(estimulo.puntos)))
    const marcos = n > 10 ? 2 : 1
    return (
      <svg viewBox={`0 0 104 ${marcos * 46 - 4}`} style={{ width: f(0.86), height: f(marcos === 2 ? 0.74 : 0.36) }} aria-label={`${n}`}>
        {Array.from({ length: marcos }, (_, m) =>
          Array.from({ length: 10 }, (_, i) => {
            const x = 2 + (i % 5) * 20
            const y = 2 + m * 46 + Math.floor(i / 5) * 20
            const lleno = m * 10 + i < n
            return (
              <g key={`${m}-${i}`}>
                <rect x={x} y={y} width={20} height={20} fill="none" stroke="#cbd5e1" strokeWidth={1.2} />
                {lleno && <circle cx={x + 10} cy={y + 10} r={7} fill="#E07A5F" />}
              </g>
            )
          })
        )}
      </svg>
    )
  }
  if ('reloj' in estimulo) {
    const [h, m] = estimulo.reloj.split(':').map(Number)
    if (estimulo.digital)
      return (
        <span className="rounded-xl bg-slate-800 px-[4%] py-[2%] font-mono font-semibold tabular-nums text-emerald-300" style={{ fontSize: f(0.2) }}>
          {String(h).padStart(2, '0')}:{String(m).padStart(2, '0')}
        </span>
      )
    // Reloj de agujas: la de las horas avanza con los minutos
    const aMin = (m / 60) * 2 * Math.PI
    const aHora = (((h % 12) + m / 60) / 12) * 2 * Math.PI
    const punta = (a: number, r: number) => [50 + r * Math.sin(a), 50 - r * Math.cos(a)]
    const [hx, hy] = punta(aHora, 24)
    const [mx, my] = punta(aMin, 36)
    return (
      <svg viewBox="0 0 100 100" style={{ width: f(0.82), height: f(0.82) }} aria-label={estimulo.reloj}>
        <circle cx="50" cy="50" r="46" fill="#fff" stroke="#0F4C5C" strokeWidth="3" />
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = punta((i / 12) * 2 * Math.PI, 37)
          return (
            <text key={i} x={x} y={y + 3.5} textAnchor="middle" fontSize="10" fontWeight="600" fill="#334155">
              {i === 0 ? 12 : i}
            </text>
          )
        })}
        <line x1="50" y1="50" x2={hx} y2={hy} stroke="#0F4C5C" strokeWidth="5" strokeLinecap="round" />
        <line x1="50" y1="50" x2={mx} y2={my} stroke="#E07A5F" strokeWidth="3" strokeLinecap="round" />
        <circle cx="50" cy="50" r="3" fill="#0F4C5C" />
      </svg>
    )
  }
  if ('externo' in estimulo) {
    return (
      <span className="px-2 text-center text-slate-400" style={{ fontSize: f(0.08) }}>
        {estimulo.externo}
      </span>
    )
  }
  if ('img' in estimulo) {
    const url = (estimulo.ejemplar ? urlImagen(`${estimulo.img}#${estimulo.ejemplar}`) : null) ?? urlImagen(estimulo.img)
    const n = Math.max(1, Math.min(estimulo.n ?? 1, 9))
    if (url && n > 1) {
      // Cantidades: n copias de la misma imagen en una cuadrícula
      const porFila = Math.ceil(Math.sqrt(n))
      const tam = f(0.88 / porFila - 0.02)
      return (
        <span className="flex flex-wrap items-center justify-center" style={{ width: f(0.9), gap: f(0.02) }}>
          {Array.from({ length: n }, (_, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={url} alt="" draggable={false} className="object-contain" style={{ width: tam, height: tam }} />
          ))}
        </span>
      )
    }
    return (
      <span className="flex flex-col items-center justify-center" style={{ gap: f(0.03) }}>
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt=""
            draggable={false}
            className="object-contain"
            style={{
              width: f((estimulo.etiqueta ? 0.68 : 0.88) * (estimulo.escala ?? 1)),
              height: f((estimulo.etiqueta ? 0.68 : 0.88) * (estimulo.escala ?? 1)),
              filter: estimulo.tono ? `hue-rotate(${estimulo.tono}deg) saturate(1.3)` : undefined,
            }}
          />
        ) : (
          <span className="text-slate-400" style={{ fontSize: f(0.08) }}>
            {estimulo.img}
          </span>
        )}
        {estimulo.etiqueta && (
          <span className="font-bold text-slate-700" style={{ fontSize: f(0.13) }}>
            {estimulo.etiqueta}
          </span>
        )}
      </span>
    )
  }
  if ('color' in estimulo) {
    // Borde fino para que el blanco (y los tonos claros) se distingan del fondo
    return <span className="block rounded-2xl ring-1 ring-slate-300" style={{ width: f(0.8), height: f(0.8), backgroundColor: estimulo.color }} />
  }
  // Textos muy cortos (números, letras, sílabas) grandes, que ocupen la tarjeta
  if ('t' in estimulo) {
    return (
      <span
        className="text-center font-serif font-bold leading-tight text-slate-800"
        style={{ fontSize: f(estimulo.t.length > 12 ? 0.11 : estimulo.t.length > 7 ? 0.15 : estimulo.t.length > 3 ? 0.2 : 0.42), padding: `0 ${f(0.06)}` }}
      >
        {estimulo.t}
      </span>
    )
  }
  const etiqueta = 'etiqueta' in estimulo ? estimulo.etiqueta : undefined
  return (
    <span className="flex flex-col items-center justify-center" style={{ gap: f(0.03) }}>
      {'e' in estimulo ? (
        <span className="whitespace-nowrap leading-none" style={{ fontSize: f((etiqueta ? 0.46 : 0.6) / Math.max(1, numGrafemas(estimulo.e) * 0.85)) }}>
          {estimulo.e}
        </span>
      ) : (
        <span style={{ width: f((etiqueta ? 0.66 : 0.82) * ('escala' in estimulo ? (estimulo.escala ?? 1) : 1)), height: f((etiqueta ? 0.66 : 0.82) * ('escala' in estimulo ? (estimulo.escala ?? 1) : 1)) }}>
          <Figura tipo={estimulo.fig} semilla={estimulo.s} variante={estimulo.v} tono={estimulo.c} className="h-full w-full" />
        </span>
      )}
      {etiqueta && (
        <span className="font-bold text-slate-700" style={{ fontSize: f(0.13) }}>
          {etiqueta}
        </span>
      )}
    </span>
  )
}

// Emoji que forman el texto (🐕🍖 son 2): se reparten el ancho de la tarjeta
function numGrafemas(texto: string) {
  return [...new Intl.Segmenter('es', { granularity: 'grapheme' }).segment(texto)].length
}
