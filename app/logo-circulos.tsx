import { useId } from 'react'

// Logo provisional (usuario, 2026-12-18): tres círculos unidos, uno por módulo: arriba
// Lectoescritura (rojo), abajo Naming (verde desde el 2026-12-18; antes amarillo) y AARRing (azul).
// Los cruces llevan su propio color (naranja, turquesa y morado) y el centro, donde se unen los tres, grafito (provisional).
// De momento solo dentro de la app; la web pública y el icono de la pestaña siguen con el anterior
// basicas (Habilidades básicas, 2026-12-19): naranja algo más oscuro que el cruce del logo, para que
// se distinga de él y el texto blanco se lea; no forma parte del logo
export const COLOR_MODULO = { naming: '#16a34a', aarring: '#1d4ed8', lectoescritura: '#e11d2e', basicas: '#ea580c' }
const CRUCE = { ny: '#f97316', na: '#0891b2', ar: '#7c3aed', centro: '#3f3f46' }

export default function LogoCirculos({ className = 'h-8 w-8' }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  const c = { r: { cx: 100, cy: 68 }, y: { cx: 70, cy: 120 }, b: { cx: 130, cy: 120 } }
  const R = 58
  return (
    <svg viewBox="0 0 200 190" className={className} xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <defs>
        <clipPath id={`${id}r`}><circle {...c.r} r={R} /></clipPath>
        <clipPath id={`${id}y`}><circle {...c.y} r={R} /></clipPath>
        <clipPath id={`${id}b`}><circle {...c.b} r={R} /></clipPath>
      </defs>
      <circle {...c.r} r={R} fill={COLOR_MODULO.lectoescritura} />
      <circle {...c.y} r={R} fill={COLOR_MODULO.naming} />
      <circle {...c.b} r={R} fill={COLOR_MODULO.aarring} />
      <g clipPath={`url(#${id}r)`}><circle {...c.y} r={R} fill={CRUCE.ny} /></g>
      <g clipPath={`url(#${id}y)`}><circle {...c.b} r={R} fill={CRUCE.na} /></g>
      <g clipPath={`url(#${id}b)`}><circle {...c.r} r={R} fill={CRUCE.ar} /></g>
      <g clipPath={`url(#${id}r)`}><g clipPath={`url(#${id}y)`}><circle {...c.b} r={R} fill={CRUCE.centro} /></g></g>
    </svg>
  )
}
