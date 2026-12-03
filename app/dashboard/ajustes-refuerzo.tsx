'use client'

import { useState, useSyncExternalStore } from 'react'
import AjustesVoz from './ajustes-voz'
import { guardarRefuerzo, leerRefuerzo, type PreferenciasRefuerzo } from './refuerzo-tablet'
import { t } from './textos'

// Refuerzo de la tableta: estrellas (economía de fichas, que el alumno canjea al acabar
// el bloque por el reforzador acordado con él) y sonido en cada acierto. Sin elogio
// hablado ni refuerzo intermitente (decidido con el usuario el 2026-12-03). Se recuerda
// en el dispositivo. Con voz (programas con audio), también la voz de la tableta.
export default function AjustesRefuerzo({
  plegable = false,
  sinVoz = false,
}: {
  plegable?: boolean
  // Programas sin audio (los programas por marco): no hace falta elegir la voz
  sinVoz?: boolean
}) {
  const T = t.refuerzo
  // Lo guardado en el dispositivo (en el servidor, los valores por defecto: así la
  // primera pintura coincide y no hay desajuste al hidratar)
  const guardado = useSyncExternalStore(
    () => () => {},
    () => JSON.stringify(leerRefuerzo()),
    () => JSON.stringify({ fichas: true, sonido: true })
  )
  const [cambiado, setCambiado] = useState<PreferenciasRefuerzo | null>(null)
  const refuerzo = cambiado ?? (JSON.parse(guardado) as PreferenciasRefuerzo)

  const cambiar = (nuevo: PreferenciasRefuerzo) => {
    setCambiado(nuevo)
    guardarRefuerzo(nuevo)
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
      <p className="text-xs text-slate-500">{T.elogio}</p>
      <p className="text-xs text-slate-500">{T.tests}</p>
    </div>
  )

  if (!plegable) return contenido
  const resumen = [refuerzo.fichas && T.resumenEstrellas, refuerzo.sonido && T.resumenSonido].filter(Boolean).join(', ') || T.sinRefuerzo
  return (
    <details className="rounded-lg border border-slate-200 bg-white px-3 py-2">
      <summary className="cursor-pointer text-sm font-medium text-slate-600">
        {sinVoz ? T.titulo : T.tituloConVoz} <span className="font-normal text-slate-400">· {resumen}</span>
      </summary>
      <div className="pt-2">{contenido}</div>
    </details>
  )
}
