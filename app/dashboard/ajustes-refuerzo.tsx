'use client'

import { useState } from 'react'
import AjustesVoz from './ajustes-voz'
import type { PreferenciasRefuerzo } from './refuerzo-tablet'
import { guardarRefuerzoAlumno } from './refuerzo-actions'
import { useTextos } from './textos/cliente'

// Refuerzo de la tableta: estrellas (economía de fichas, que el alumno canjea al acabar
// el bloque por el reforzador acordado con él) y sonido en cada acierto. Sin voz de
// refuerzo ni refuerzo intermitente (decidido con el usuario el 2026-12-03). Se guarda en
// el alumno: vale en cualquier tableta. Con voz (programas con audio), también la voz.
export default function AjustesRefuerzo({
  alumnoId,
  inicial,
  plegable = false,
  sinVoz = false,
}: {
  alumnoId: string
  inicial: PreferenciasRefuerzo
  plegable?: boolean
  // Programas sin audio (los programas por marco): no hace falta elegir la voz
  sinVoz?: boolean
}) {
  const t = useTextos()
  const T = t.refuerzo
  const [refuerzo, setRefuerzo] = useState(inicial)
  const [error, setError] = useState<string | null>(null)

  const cambiar = (nuevo: PreferenciasRefuerzo) => {
    const antes = refuerzo
    setRefuerzo(nuevo)
    setError(null)
    guardarRefuerzoAlumno(alumnoId, nuevo).then((r) => {
      if (r.error) {
        setRefuerzo(antes)
        setError(r.error)
      }
    })
  }

  const contenido = (
    <div className="space-y-2 text-sm">
      {!sinVoz && <AjustesVoz />}
      <label className="flex items-center gap-2 text-slate-700">
        <input type="checkbox" checked={refuerzo.fichas} onChange={(e) => cambiar({ ...refuerzo, fichas: e.target.checked })} className="h-4 w-4" />
        {T.estrellas}
      </label>
      <label className="flex items-center gap-2 text-slate-700">
        <input type="checkbox" checked={refuerzo.sonido} onChange={(e) => cambiar({ ...refuerzo, sonido: e.target.checked })} className="h-4 w-4" />
        {T.sonido}
      </label>
      <p className="text-xs text-slate-500">{T.refuerzoSocial}</p>
      <p className="text-xs text-slate-500">{T.tests}</p>
      <p className="text-xs text-slate-400">{T.guardado}</p>
      {error && <p className="text-xs text-rose-700">{error}</p>}
    </div>
  )

  if (!plegable) return contenido
  // Junto al título solo se dice algo si falta alguno de los dos
  const resumen =
    refuerzo.fichas && refuerzo.sonido ? null : refuerzo.fichas ? T.soloEstrellas : refuerzo.sonido ? T.soloSonido : T.sinRefuerzo
  return (
    <details className="rounded-lg border border-slate-200 bg-white px-3 py-2">
      <summary className="cursor-pointer text-sm font-medium text-slate-600">
        {sinVoz ? T.titulo : T.tituloConVoz} {resumen && <span className="font-normal text-slate-400">· {resumen}</span>}
      </summary>
      <div className="pt-2">{contenido}</div>
    </details>
  )
}
