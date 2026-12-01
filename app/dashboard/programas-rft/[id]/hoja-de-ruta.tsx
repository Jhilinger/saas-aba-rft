'use client'

import { useState } from 'react'
import { Panel } from '../../../ui'
import Link from 'next/link'
import PasosGrupo, { estadoDe, type DominioFase, type PasoGrupo } from './pasos-grupo'
import { estadoClave, esSetClave } from '../../clave-generada'

// Hoja de ruta del programa: todas las etapas (grupos) en orden, la app lleva el
// recorrido. La etapa que toca se ve abierta, con su paso siguiente y «Empezar»;
// las terminadas se pliegan y las que vienen esperan (con candado si dependen
// de abstraer la clave). El terapeuta no tiene que elegir grupo.

type Etapa = { grupo: string; estado: 'hecha' | 'actual' | 'cerrada' | 'pendiente'; hechos: number; total: number }

export default function HojaDeRuta({
  programaAlumnoId,
  grupos,
  pasosPorGrupo,
  dominio,
  soloLectura,
  gruposAbstraccion,
  abstraccionSinDominar,
}: {
  programaAlumnoId: string
  grupos: string[]
  pasosPorGrupo: Record<string, PasoGrupo[]>
  dominio: DominioFase[]
  soloLectura: boolean
  gruposAbstraccion: string[]
  abstraccionSinDominar: string[]
}) {
  const claveAbstraida = gruposAbstraccion.length > 0 && abstraccionSinDominar.length === 0
  const hecho = (g: string, p: PasoGrupo) => ['dominado', 'derivado', 'generalizado'].includes(estadoDe(dominio, g, p, 'oyente'))
  // Los sets que genera la app para la clave forman una sola etapa (paso 0)
  const sets = grupos.filter(esSetClave)
  const clave = sets.length ? estadoClave(sets, dominio) : null
  const conPasos = grupos.filter((g) => (pasosPorGrupo[g]?.length ?? 0) > 0 && !esSetClave(g))
  const base: Etapa[] = conPasos.map((g) => {
    const pasos = pasosPorGrupo[g]
    const hechos = pasos.filter((p) => hecho(g, p)).length
    const esAbs = gruposAbstraccion.includes(g)
    // Con la clave abstraída, los sets de abstracción que faltan no hacen falta
    const completa = hechos === pasos.length || (esAbs && claveAbstraida)
    const cerrada = !esAbs && (abstraccionSinDominar.length > 0 || (!!clave && !clave.abstraida))
    return { grupo: g, estado: completa ? 'hecha' : cerrada ? 'cerrada' : 'pendiente', hechos, total: pasos.length }
  })
  // La etapa que toca: la primera pendiente
  const iActual = clave && !clave.abstraida ? -1 : base.findIndex((e) => e.estado === 'pendiente')
  const etapas = base.map((e, i) => (i === iActual ? { ...e, estado: 'actual' as const } : e))
  const [abiertas, setAbiertas] = useState<string[]>([])
  const abierta = (e: Etapa) => e.estado === 'actual' || abiertas.includes(e.grupo)
  const alternar = (g: string) => setAbiertas((a) => (a.includes(g) ? a.filter((x) => x !== g) : [...a, g]))
  if (etapas.length === 0 && !clave) return null
  const todas = etapas.every((e) => e.estado === 'hecha') && (!clave || clave.abstraida)
  const setActual = clave?.sets.find((x) => x.grupo === clave.actual)
  const enseñados = clave?.sets.filter((x) => x.rol === 'enseñar' && x.resultado === 'aprendido').length ?? 0

  return (
    <Panel className="space-y-2 p-4">
      <div>
        <p className="text-sm font-semibold text-slate-700">Hoja de ruta</p>
        <p className="text-xs text-slate-500">La app lleva el recorrido: trabaje la etapa abierta con «Empezar». Lo terminado se pliega; toque una etapa para ver sus pasos.</p>
      </div>
      {todas && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">✓ Todas las etapas terminadas.</p>}
      <ol className="space-y-2">
        {clave &&
          (clave.abstraida ? (
            <li className="flex items-center justify-between gap-2 rounded-lg border border-emerald-100 bg-emerald-50/50 px-3 py-2 text-sm text-slate-600">
              <span>Paso 0 · Abstraer la clave relacional</span>
              <span className="text-xs">✓ Clave abstraída</span>
            </li>
          ) : (
            <li className="rounded-lg border border-indigo-300 bg-indigo-50/60 px-3 py-3 text-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="font-medium text-indigo-800">Paso 0 · Abstraer la clave relacional</p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {setActual?.rol === 'probar'
                      ? `Test de generalización con imágenes nuevas, sin ayudas ni refuerzo (${clave.superadasSeguidas} de 2 seguidos superados).`
                      : 'Enseñar la clave con un set de imágenes, hasta 2 bloques seguidos al 90 %.'}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Hasta ahora: {enseñados} {enseñados === 1 ? 'set enseñado' : 'sets enseñados'}, {clave.sets.filter((x) => x.resultado === 'superado').length} superados a la primera. Las imágenes las elige la app.
                  </p>
                </div>
                {!soloLectura && (
                  <Link href={`/dashboard/tomar-datos/rft/${programaAlumnoId}`} className="shrink-0 self-start rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                    Empezar →
                  </Link>
                )}
              </div>
            </li>
          ))}
        {etapas.map((e) => {
          const esAbs = gruposAbstraccion.includes(e.grupo)
          return (
            <li key={e.grupo}>
              {e.estado !== 'actual' && (
                <button
                  type="button"
                  onClick={() => alternar(e.grupo)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm ${
                    e.estado === 'hecha' ? 'border-emerald-100 bg-emerald-50/50 text-slate-600' : 'border-slate-100 bg-slate-50 text-slate-500'
                  }`}
                >
                  <span className="min-w-0">
                    {esAbs && <span className="mr-1 text-slate-400">Paso 0 ·</span>}
                    {e.estado === 'cerrada' && '🔒 '}
                    {e.grupo}
                  </span>
                  <span className="shrink-0 text-xs">
                    {e.estado === 'hecha' ? '✓ Terminada' : e.estado === 'cerrada' ? 'Se abre al abstraer la clave' : `${e.hechos} de ${e.total}`}
                    <span className="ml-2 text-slate-400">{abierta(e) ? '▲' : '▼'}</span>
                  </span>
                </button>
              )}
              {abierta(e) && (
                <div className={e.estado === 'actual' ? '' : 'mt-2'}>
                  <PasosGrupo
                    programaAlumnoId={programaAlumnoId}
                    grupo={e.grupo}
                    grupos={grupos}
                    pasos={pasosPorGrupo[e.grupo]}
                    dominio={dominio}
                    soloLectura={soloLectura || e.estado !== 'actual'}
                    esAbstraccion={esAbs}
                    claveAbstraidaPara={claveAbstraida ? grupos.find((g) => !gruposAbstraccion.includes(g)) : undefined}
                    cerradoPor={esAbs ? [] : abstraccionSinDominar}
                  />
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}
