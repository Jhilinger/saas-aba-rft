'use client'

import { useState } from 'react'
import { Panel } from '../../../ui'
import Link from 'next/link'
import PasosGrupo, { estadoDe, type DominioFase, type PasoGrupo } from './pasos-grupo'
import { estadoClave, esSetClave } from '../../clave-generada'
import { estadoVinculo, esGrupoVinculo, NOMBRE_ESTADO_VINCULO } from '../../vinculo-generado'
import { estadoRed, esGrupoRed, NOMBRE_ESTADO_RED } from '../../red-generada'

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
  pasosRed = false,
}: {
  // El programa genera redes («Vincular combinatoriamente»): la etapa se ve aunque aún no haya ninguna
  pasosRed?: boolean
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
  // Los grupos de «Vincular mutuamente» también forman una sola etapa
  const vinculos = grupos.filter(esGrupoVinculo)
  const vinculo = vinculos.length ? estadoVinculo(vinculos, dominio) : null
  // Y los de «Vincular combinatoriamente»
  const redes = grupos.filter(esGrupoRed)
  const red = redes.length ? estadoRed(redes, dominio) : null
  const conPasos = grupos.filter((g) => (pasosPorGrupo[g]?.length ?? 0) > 0 && !esSetClave(g) && !esGrupoVinculo(g) && !esGrupoRed(g))
  const base: Etapa[] = conPasos.map((g) => {
    const pasos = pasosPorGrupo[g]
    const hechos = pasos.filter((p) => hecho(g, p)).length
    const esAbs = gruposAbstraccion.includes(g)
    // Con la clave abstraída, los sets de abstracción que faltan no hacen falta
    const completa = hechos === pasos.length || (esAbs && claveAbstraida)
    const cerrada = !esAbs && (abstraccionSinDominar.length > 0 || (!!clave && !clave.abstraida) || (!!vinculo && !vinculo.aprendida) || (!!red && !red.derivada))
    return { grupo: g, estado: completa ? 'hecha' : cerrada ? 'cerrada' : 'pendiente', hechos, total: pasos.length }
  })
  // La etapa que toca: la primera pendiente
  const iActual = (clave && !clave.abstraida) || (vinculo && !vinculo.aprendida) || (red && !red.derivada) ? -1 : base.findIndex((e) => e.estado === 'pendiente')
  const etapas = base.map((e, i) => (i === iActual ? { ...e, estado: 'actual' as const } : e))
  const [abiertas, setAbiertas] = useState<string[]>([])
  const abierta = (e: Etapa) => e.estado === 'actual' || abiertas.includes(e.grupo)
  const alternar = (g: string) => setAbiertas((a) => (a.includes(g) ? a.filter((x) => x !== g) : [...a, g]))
  if (etapas.length === 0 && !clave) return null
  const todas = etapas.every((e) => e.estado === 'hecha') && (!clave || clave.abstraida) && (!vinculo || vinculo.aprendida) && (!red || red.derivada)
  const setActual = clave?.sets.find((x) => x.grupo === clave.actual)

  return (
    <Panel className="space-y-2 p-4">
      <div>
        <p className="text-sm font-semibold text-slate-700">Hoja de ruta</p>
        <p className="text-xs text-slate-500">La app lleva el recorrido: trabaje la etapa abierta con «Empezar». Lo terminado se pliega; toque una etapa para ver sus pasos.</p>
      </div>
      {todas && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">✓ Todas las etapas terminadas.</p>}
      <ol className="space-y-2">
        {clave && (
          <li
            className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
              clave.abstraida ? 'border-emerald-100 bg-emerald-50/50 text-slate-600' : 'border-indigo-300 bg-indigo-50/60'
            }`}
          >
            <span className={clave.abstraida ? '' : 'font-medium text-indigo-800'}>Abstraer clave relacional</span>
            <span className="flex shrink-0 items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  clave.abstraida ? 'bg-emerald-50 text-emerald-700' : 'bg-white text-indigo-700'
                }`}
              >
                {clave.abstraida ? '✓ Aprendida' : setActual?.rol === 'probar' ? 'Generalizando' : 'Enseñando'}
              </span>
              {!clave.abstraida && !soloLectura && (
                <Link href={`/dashboard/tomar-datos/rft/${programaAlumnoId}`} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                  Empezar →
                </Link>
              )}
            </span>
          </li>
        )}
        {vinculo && (
          <li
            className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
              vinculo.aprendida ? 'border-emerald-100 bg-emerald-50/50 text-slate-600' : clave && !clave.abstraida ? 'border-slate-100 bg-slate-50 text-slate-500' : 'border-indigo-300 bg-indigo-50/60'
            }`}
          >
            <span className={vinculo.aprendida || (clave && !clave.abstraida) ? '' : 'font-medium text-indigo-800'}>
              {clave && !clave.abstraida && '🔒 '}Vincular mutuamente
            </span>
            <span className="flex shrink-0 items-center gap-2">
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${vinculo.aprendida ? 'bg-emerald-50 text-emerald-700' : 'bg-white text-indigo-700'}`}>
                {vinculo.aprendida ? '✓ Derivado' : clave && !clave.abstraida ? 'Se abre al abstraer la clave' : NOMBRE_ESTADO_VINCULO[vinculo.estadoActual ?? 'valoracion']}
              </span>
              {!vinculo.aprendida && !(clave && !clave.abstraida) && !soloLectura && (
                <Link href={`/dashboard/tomar-datos/rft/${programaAlumnoId}`} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                  Empezar →
                </Link>
              )}
            </span>
          </li>
        )}
        {/* Las redes se crean al derivar el vínculo; hasta entonces la etapa se ve cerrada */}
        {(red || (vinculo && !vinculo.aprendida)) && pasosRed && (() => {
          const cerradaRed = !vinculo?.aprendida
          const hecha = !!red?.derivada
          return (
            <li
              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
                hecha ? 'border-emerald-100 bg-emerald-50/50 text-slate-600' : cerradaRed ? 'border-slate-100 bg-slate-50 text-slate-500' : 'border-indigo-300 bg-indigo-50/60'
              }`}
            >
              <span className={hecha || cerradaRed ? '' : 'font-medium text-indigo-800'}>
                {cerradaRed && '🔒 '}Vincular combinatoriamente
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${hecha ? 'bg-emerald-50 text-emerald-700' : 'bg-white text-indigo-700'}`}>
                  {hecha ? '✓ Derivado' : cerradaRed ? 'Se abre al terminar la fase anterior' : NOMBRE_ESTADO_RED[red?.estadoActual ?? 'valoracion']}
                </span>
                {!hecha && !cerradaRed && !soloLectura && (
                  <Link href={`/dashboard/tomar-datos/rft/${programaAlumnoId}`} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                    Empezar →
                  </Link>
                )}
              </span>
            </li>
          )
        })()}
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
                    {e.estado === 'hecha' ? '✓ Terminada' : e.estado === 'cerrada' ? 'Se abre al terminar la fase anterior' : `${e.hechos} de ${e.total}`}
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
