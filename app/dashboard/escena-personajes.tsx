// Escena de dos personajes (PIM y NUK…) para los programas de deícticos con
// personajes: al alumno se le dice «Tú eres PIM, yo soy NUK» y responde
// a preguntas sobre la escena desde la perspectiva asignada. Cada personaje,
// en su mitad: el nombre, la figura dibujada y, opcionalmente, lo que tiene
// en la mano, lo que mira (unido a sus ojos por una línea de puntos), el
// sitio donde está (de fondo) y lo que tiene encima (el sol, la lluvia…).
// Los objetos son conceptos del banco de imágenes.

import { ANCHO_ESCENA, type Escena, type PersonajeEscena } from './escena'

const COLORES = ['#E07A5F', '#3D7EA6', '#81B29A', '#9C6ADE']

// Figura sencilla (viewBox 60×100), de frente o de espaldas. La mano derecha
// de una figura de frente queda a la izquierda de la imagen (como en un espejo)
// y la de una de espaldas, a la derecha; mano: la que levanta
function Figura({ color, espaldas = false, mano }: { color: string; espaldas?: boolean; mano?: 'derecha' | 'izquierda' }) {
  const izquierdaArriba = !!mano && (espaldas ? mano === 'izquierda' : mano === 'derecha')
  const derechaArriba = !!mano && !izquierdaArriba
  return (
    <svg viewBox="0 0 60 100" className="h-full w-full" aria-hidden>
      <rect x="17" y="40" width="26" height="36" rx="10" fill={color} />
      <path d={izquierdaArriba ? 'M19 46 L9 18' : 'M19 46 L8 64'} stroke={color} strokeWidth="7" strokeLinecap="round" />
      <path d={derechaArriba ? 'M41 46 L51 18' : 'M41 46 L52 64'} stroke={color} strokeWidth="7" strokeLinecap="round" />
      <path d="M24 74 L22 96 M36 74 L38 96" stroke="#475569" strokeWidth="7" strokeLinecap="round" />
      {espaldas ? (
        <>
          <circle cx="14.5" cy="23" r="3" fill="#F6D7B8" />
          <circle cx="45.5" cy="23" r="3" fill="#F6D7B8" />
          <circle cx="30" cy="22" r="16" fill="#5B4636" />
        </>
      ) : (
        <>
          <circle cx="30" cy="22" r="16" fill="#F6D7B8" />
          <path d="M14 20 Q30 0 46 20 Q38 10 30 12 Q22 10 14 20 Z" fill="#5B4636" />
          <circle cx="24" cy="23" r="2.2" fill="#1e293b" />
          <circle cx="36" cy="23" r="2.2" fill="#1e293b" />
          <path d="M25 30 Q30 33 35 30" stroke="#1e293b" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

function Imagen({ concepto, urlImagen, tam }: { concepto: string; urlImagen: (c: string) => string | null | undefined; tam: string }) {
  const url = urlImagen(concepto)
  if (!url)
    return (
      <span className="flex items-center justify-center rounded-lg bg-slate-100 text-center text-slate-400" style={{ width: tam, height: tam, fontSize: `calc(${tam} * 0.14)` }}>
        {concepto.split('/').pop()}
      </span>
    )
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="" draggable={false} className="object-contain" style={{ width: tam, height: tam }} />
}

function Mitad({
  personaje,
  indice,
  alto,
  urlImagen,
}: {
  personaje: PersonajeEscena
  indice: number
  alto: string
  urlImagen: (c: string) => string | null | undefined
}) {
  const f = (k: number) => `calc(${alto} * ${k})`
  const color = COLORES[(personaje.c ?? indice) % COLORES.length]
  // Lo que mira queda hacia fuera de la escena (a la izquierda el de la
  // izquierda y a la derecha el de la derecha), para que no parezca que mira al otro
  const haciaFuera = indice === 0
  return (
    <div className="relative flex h-full flex-1 flex-col items-center overflow-hidden" style={{ paddingTop: f(0.03) }}>
      {personaje.lugar && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-30">
          <Imagen concepto={personaje.lugar} urlImagen={urlImagen} tam={f(0.95)} />
        </span>
      )}
      {/* Lo que tiene encima (el sol, la lluvia…), en la esquina contraria a lo que mira */}
      {personaje.arriba && (
        <span className={`absolute ${haciaFuera ? 'right-[4%]' : 'left-[4%]'}`} style={{ top: f(0.03) }}>
          {personaje.arriba.includes('/') ? (
            <Imagen concepto={personaje.arriba} urlImagen={urlImagen} tam={f(0.2)} />
          ) : (
            <span className="leading-none" style={{ fontSize: f(0.17) }}>
              {personaje.arriba}
            </span>
          )}
        </span>
      )}
      <span className="relative rounded-full px-[0.8em] font-bold text-white" style={{ background: color, fontSize: f(0.09) }}>
        {personaje.n}
      </span>
      <div className="relative flex w-full flex-1 items-end justify-center" style={{ paddingBottom: f(0.04) }}>
        {personaje.mira && (
          <span
            className={`absolute flex items-center ${haciaFuera ? 'left-[3%] flex-row' : 'right-[3%] flex-row-reverse'}`}
            style={{ top: f(0.08) }}
          >
            <Imagen concepto={personaje.mira} urlImagen={urlImagen} tam={f(0.24)} />
            <span className="border-t-[0.5vmin] border-dotted border-slate-400" style={{ width: f(0.14) }} />
            <span style={{ fontSize: f(0.08) }}>👀</span>
          </span>
        )}
        <span className="relative" style={{ width: f(0.36), height: f(0.6) }}>
          <Figura color={color} mano={personaje.mano} />
          {personaje.tiene && (
            <span className="absolute" style={{ left: f(-0.2), bottom: f(0.04) }}>
              <Imagen concepto={personaje.tiene} urlImagen={urlImagen} tam={f(0.28)} />
            </span>
          )}
        </span>
      </div>
    </div>
  )
}

// Frente a frente, visto por encima del hombro del primero (de espaldas, abajo):
// el segundo, de cara, al otro lado de una mesa; en la mesa, la tarjeta de pie,
// con la cara que ve el primero
function FrenteAFrente({ escena, alto, urlImagen }: { escena: Escena; alto: string; urlImagen: (c: string) => string | null | undefined }) {
  const f = (k: number) => `calc(${alto} * ${k})`
  const [cerca, lejos] = escena.p
  const color = (p: PersonajeEscena | undefined, i: number) => COLORES[(p?.c ?? i) % COLORES.length]
  const centro = escena.centro
  const nombre = (p: PersonajeEscena, i: number) => (
    <span className="rounded-full px-[0.8em] font-bold text-white" style={{ background: color(p, i), fontSize: f(0.08) }}>
      {p.n}
    </span>
  )
  // Los nombres, a la izquierda de cada figura; la mesa tapa las piernas del de enfrente
  return (
    <span className="relative block overflow-hidden" style={{ width: f(ANCHO_ESCENA * 0.96), height: f(0.94) }}>
      {lejos && (
        <>
          <span className="absolute left-1/2 -translate-x-1/2" style={{ top: f(0.0), width: f(0.25), height: f(0.42) }}>
            <Figura color={color(lejos, 1)} mano={lejos.mano} />
          </span>
          <span className="absolute" style={{ top: f(0.08), right: `calc(50% + ${f(0.17)})` }}>
            {nombre(lejos, 1)}
          </span>
        </>
      )}
      {/* La mesa */}
      <span className="absolute left-[6%] right-[6%] rounded-md bg-[#C9A27A]" style={{ top: f(0.36), height: f(0.08) }} />
      {centro && (
        <span
          className="absolute left-1/2 flex -translate-x-1/2 items-center justify-center rounded-lg border-2 border-slate-300 bg-white shadow"
          style={{ top: f(0.21), width: f(0.22), height: f(0.17) }}
        >
          {centro.img ? (
            <span style={{ transform: centro.girada ? 'rotate(180deg)' : undefined }}>
              <Imagen concepto={centro.img} urlImagen={urlImagen} tam={f(0.15)} />
            </span>
          ) : (
            <span className="font-bold leading-none text-slate-800" style={{ fontSize: f(0.14), transform: centro.girada ? 'rotate(180deg)' : undefined }}>
              {centro.t ?? centro.e}
            </span>
          )}
        </span>
      )}
      {cerca && (
        <>
          <span className="absolute left-1/2 -translate-x-1/2" style={{ top: f(0.47), width: f(0.34), height: f(0.57) }}>
            <Figura color={color(cerca, 0)} espaldas mano={cerca.mano} />
          </span>
          <span className="absolute" style={{ top: f(0.62), right: `calc(50% + ${f(0.24)})` }}>
            {nombre(cerca, 0)}
          </span>
        </>
      )}
    </span>
  )
}

export default function EscenaPersonajes({
  escena,
  alto,
  urlImagen,
}: {
  escena: Escena
  // Alto de la escena (expresión CSS); el ancho es ANCHO_ESCENA veces el alto
  alto: string
  urlImagen: (concepto: string) => string | null | undefined
}) {
  if (escena.frente) return <FrenteAFrente escena={escena} alto={alto} urlImagen={urlImagen} />
  return (
    <span className="flex overflow-hidden rounded-[2vmin]" style={{ width: `calc(${alto} * ${ANCHO_ESCENA * 0.96})`, height: `calc(${alto} * 0.94)` }}>
      {escena.p.map((p, i) => (
        <span key={i} className={`flex h-full flex-1 ${i > 0 ? 'border-l-2 border-dashed border-slate-200' : ''}`}>
          <Mitad personaje={p} indice={i} alto={`calc(${alto} * 0.94)`} urlImagen={urlImagen} />
        </span>
      ))}
    </span>
  )
}
