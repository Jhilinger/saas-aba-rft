'use client'

import { useState } from 'react'
import { Panel } from '../../../ui'
import Link from 'next/link'
import PasosGrupo, { estadoDe, type DominioFase, type PasoGrupo } from './pasos-grupo'
import { estadoClave, esSetClave, type EtapaClave } from '../../clave-generada'
import { estadoVinculo, esGrupoVinculo, nombresEstadoVinculo } from '../../vinculo-generado'
import { estadoRed, esGrupoRed, nombresEstadoRed } from '../../red-generada'
import { esGrupoInternoNaming, type EtapaNaming, type RolNaming } from '../../naming-generado'
import { esGrupoOposicion, type FaseOposicion } from '../../oposicion-generada'
import { esGrupoComparacion } from '../../comparacion-generada'
import { esGrupoDistincion } from '../../distincion-generada'
import { esGrupoEspacial } from '../../espaciales-generada'
import { esGrupoTemporal } from '../../temporales-generada'
import { esGrupoCausal } from '../../causales-generada'
import { esGrupoJer } from '../../jerarquia-generada'
import { esGrupoFlex } from '../../flexibilidad-generada'
import { esGrupoComprension } from '../../comprension-generada'
import { esGrupoLenguaje, NIVELES_LENGUAJE, type NivelLenguaje } from '../../lenguaje-generado'
import { esGrupoDeictico, PARTES_DEICTICAS, type ParteDeictica } from '../../deicticos-generada'
import { useTextos } from '../../textos/cliente'


// Hoja de ruta del programa: todas las etapas (grupos) en orden, la app lleva el
// recorrido. La etapa que toca se ve abierta, con su paso siguiente y «Empezar»;
// las terminadas se pliegan y las que vienen esperan (con candado si dependen
// de abstraer la clave). El terapeuta no tiene que elegir grupo.

type Etapa = { grupo: string; estado: 'hecha' | 'actual' | 'cerrada' | 'pendiente'; hechos: number; total: number }

// Naming: etapas (oyente y naming) de la fase en curso; «fases», en los programas con fases por tipo
type DatosNaming = {
  oyente: boolean
  naming: boolean
  etapaActual: EtapaNaming | null
  rolActual: RolNaming | null
  puedeAmpliar: boolean
  ampliaciones: number
  sinSet: string
  fases?: { nombre: string; naming: boolean; actual: boolean }[] | null
}
type FilaFase = { nombre: string; estado: 'hecha' | 'actual' | 'cerrada'; detalle: string }

export default function HojaDeRuta({
  programaAlumnoId,
  grupos,
  pasosPorGrupo,
  dominio,
  soloLectura,
  gruposAbstraccion,
  abstraccionSinDominar,
  pasosRed = false,
  etapasClave = ['identidad'],
  naming,
  oposicion: oposicionProp,
  comparacion,
  distincion,
  espaciales,
  temporales,
  causales,
  jerarquia,
  deicticos,
  lenguaje,
  filasFases,
  filasFinales,
  previasPendientes,
}: {
  // Lo anterior a la fase de clases fijas aún no está terminado (actividades de la tableta, como
  // las analogías del 3.10); undefined si el programa no tiene nada antes de sus grupos
  previasPendientes?: boolean
  // Filas de fase que van después de los grupos (Comprensión Relacional: fases 6 y 7)
  filasFinales?: FilaFase[]
  // Filas de fase genéricas (Flexibilidad): nombre, estado y detalle de la que está en curso
  filasFases?: FilaFase[]
  // «Generalizar al lenguaje» (tras las redes): niveles hechos, el que toca y si ya se abrió
  lenguaje?: { hechos: NivelLenguaje[]; nivelActual: NivelLenguaje | null; abierta: boolean }
  // «Derivar Relaciones Deícticas»: partes de la fase 1 hechas y la que toca
  deicticos?: { hechas: ParteDeictica[]; parteActual: ParteDeictica | null }
  // Programas de Naming: etapas hechas y lo que toca
  naming?: DatosNaming
  // «Derivar Relaciones de Oposición»: fases hechas, la que toca y en qué paso va
  oposicion?: { clave: boolean; vinculo: boolean; redes: boolean; faseActual: FaseOposicion | null; estadoActual: string | null }
  // «Derivar Relaciones de Comparación»: lo mismo con sus nombres de fase
  comparacion?: { clave: boolean; vinculo: boolean; redes: boolean; faseActual: FaseOposicion | null; estadoActual: string | null }
  // «Derivar Relaciones de Distinción»: igual
  distincion?: { clave: boolean; vinculo: boolean; redes: boolean; faseActual: FaseOposicion | null; estadoActual: string | null }
  // «Derivar Relaciones Espaciales»: igual
  espaciales?: { clave: boolean; vinculo: boolean; redes: boolean; faseActual: FaseOposicion | null; estadoActual: string | null }
  // «Derivar Relaciones Temporales»: igual
  temporales?: { clave: boolean; vinculo: boolean; redes: boolean; faseActual: FaseOposicion | null; estadoActual: string | null }
  // «Derivar Relaciones Causales»: igual
  causales?: { clave: boolean; vinculo: boolean; redes: boolean; faseActual: FaseOposicion | null; estadoActual: string | null }
  // «Derivar Relaciones Jerárquicas»: igual
  jerarquia?: { clave: boolean; vinculo: boolean; redes: boolean; faseActual: FaseOposicion | null; estadoActual: string | null }
  // Fases de la clave que usa el programa («Igualar Imágenes»: cinco; los demás, una)
  etapasClave?: EtapaClave[]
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
  const t = useTextos()
  // Oposición y comparación generadas comparten las filas de las tres fases
  const oposicion = oposicionProp ?? comparacion ?? distincion ?? espaciales ?? temporales ?? causales ?? jerarquia
  const nombresFases = comparacion ? t.comparacion.fases : distincion ? t.distincion.fases : espaciales ? t.espaciales.fases : temporales ? t.temporales.fases : causales ? t.causales.fases : jerarquia ? t.jerarquia.fases : t.oposicion.fases
  const H = t.hojaDeRuta
  const claveAbstraida = gruposAbstraccion.length > 0 && abstraccionSinDominar.length === 0
  const hecho = (g: string, p: PasoGrupo) => ['dominado', 'derivado', 'generalizado'].includes(estadoDe(dominio, g, p, 'oyente'))
  // Los sets que genera la app para la clave forman una sola etapa (paso 0)
  const sets = grupos.filter(esSetClave)
  const clave = sets.length ? estadoClave(sets, dominio, etapasClave) : null
  // Los grupos de «Vincular mutuamente» también forman una sola etapa
  const vinculos = grupos.filter(esGrupoVinculo)
  const vinculo = vinculos.length ? estadoVinculo(vinculos, dominio) : null
  // Y los de «Vincular combinatoriamente»
  const redes = grupos.filter(esGrupoRed)
  const red = redes.length ? estadoRed(redes, dominio) : null
  const conPasos = grupos.filter((g) => (pasosPorGrupo[g]?.length ?? 0) > 0 && !esSetClave(g) && !esGrupoDeictico(g) && !esGrupoLenguaje(g) && !esGrupoFlex(g) && !esGrupoComprension(g) && !esGrupoVinculo(g) && !esGrupoRed(g) && !esGrupoInternoNaming(g) && !esGrupoOposicion(g) && !esGrupoComparacion(g) && !esGrupoDistincion(g) && !esGrupoEspacial(g) && !esGrupoTemporal(g) && !esGrupoCausal(g) && !esGrupoJer(g))
  // Fases de clases fijas tras las generadas (Coordinación: redes con estímulos reales, tras el
  // lenguaje; Temporales: orden de los números): se abren al terminar las generadas
  const generadasPendientes = (!!lenguaje && lenguaje.nivelActual !== null) || (!!oposicion && oposicion.faseActual !== null) || (!!deicticos && deicticos.parteActual !== null) || !!previasPendientes
  const base: Etapa[] = conPasos.map((g) => {
    const pasos = pasosPorGrupo[g]
    const hechos = pasos.filter((p) => hecho(g, p)).length
    const esAbs = gruposAbstraccion.includes(g)
    // Con la clave abstraída, los sets de abstracción que faltan no hacen falta
    const completa = hechos === pasos.length || (esAbs && claveAbstraida)
    const cerrada = !esAbs && (abstraccionSinDominar.length > 0 || (!!clave && !clave.abstraida) || (!!vinculo && !vinculo.aprendida) || (!!red && !red.derivada) || generadasPendientes)
    return { grupo: g, estado: completa ? 'hecha' : cerrada ? 'cerrada' : 'pendiente', hechos, total: pasos.length }
  })
  // La etapa que toca: la primera pendiente
  const iActual = (clave && !clave.abstraida) || (vinculo && !vinculo.aprendida) || (red && !red.derivada) || generadasPendientes ? -1 : base.findIndex((e) => e.estado === 'pendiente')
  const etapas = base.map((e, i) => (i === iActual ? { ...e, estado: 'actual' as const } : e))
  const [abiertas, setAbiertas] = useState<string[]>([])
  const [fasesAbiertas, setFasesAbiertas] = useState<string[]>([])
  const abierta = (e: Etapa) => e.estado === 'actual' || abiertas.includes(e.grupo)
  const alternar = (g: string) => setAbiertas((a) => (a.includes(g) ? a.filter((x) => x !== g) : [...a, g]))
  // Las dos etapas del naming (oyente y naming); «prefijo»: el tipo, en los programas con fases
  const filasNaming = (naming: DatosNaming, prefijo: string) =>
    (['oyente', 'naming'] as const).map((e) => {
            const hecha = naming[e]
            const actual = naming.etapaActual === e
            const cerrada = !hecha && !actual
            return (
              <li
                key={`${prefijo}${e}`}
                className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
                  hecha ? 'border-emerald-100 bg-emerald-50/50 text-slate-600' : cerrada ? 'border-slate-100 bg-slate-50 text-slate-500' : 'border-indigo-300 bg-indigo-50/60'
                }`}
              >
                <span className={actual ? 'font-medium text-indigo-800' : ''}>
                  {cerrada && '🔒 '}
                  {prefijo}
                  {t.programaMarco.etapasNaming[e].nombre}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  {(hecha || cerrada || naming.rolActual) && (
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${hecha ? 'bg-emerald-50 text-emerald-700' : 'bg-white text-indigo-700'}`}>
                    {hecha ? `✓ ${t.naming.superado}` : cerrada ? H.seAbreAlTerminar : naming.rolActual ? t.naming.roles[naming.rolActual] : H.estados.ensenando}
                  </span>
                  )}
                  {/* Sin set preparado (faltan personas u objetos): no se puede empezar */}
                  {actual && !naming.rolActual && <span className="text-xs text-amber-700">{naming.sinSet}</span>}
                  {actual && naming.rolActual && !soloLectura && (
                    <Link href={`/dashboard/tomar-datos/rft/${programaAlumnoId}`} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                      {H.empezar}
                    </Link>
                  )}
                </span>
              </li>
            )
          })

  if (etapas.length === 0 && !clave && !naming && !oposicion && !deicticos && !filasFases) return null
  const todas =
    etapas.every((e) => e.estado === 'hecha') && (!clave || clave.abstraida) && (!vinculo || vinculo.aprendida) && (!red || red.derivada) && (!naming || (naming.naming && naming.etapaActual !== 'ampliacion')) && (!oposicion || oposicion.faseActual === null) && (!deicticos || deicticos.parteActual === null) && (!lenguaje || lenguaje.nivelActual === null) && (!filasFases || filasFases.every((f) => f.estado === 'hecha')) && (!filasFinales || filasFinales.every((f) => f.estado === 'hecha'))
  const setActual = clave?.sets.find((x) => x.grupo === clave.actual)

  const filaFase = (f: FilaFase) => (
            <li
              key={f.nombre}
              className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
                f.estado === 'hecha' ? 'border-emerald-100 bg-emerald-50/50 text-slate-600' : f.estado === 'cerrada' ? 'border-slate-100 bg-slate-50 text-slate-500' : 'border-indigo-300 bg-indigo-50/60'
              }`}
            >
              <span className={f.estado === 'actual' ? 'font-medium text-indigo-800' : ''}>
                {f.estado === 'cerrada' && '🔒 '}
                {f.nombre}
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${f.estado === 'hecha' ? 'bg-emerald-50 text-emerald-700' : 'bg-white text-indigo-700'}`}>
                  {f.estado === 'hecha' ? H.estados.aprendida : f.estado === 'cerrada' ? H.seAbreAlTerminar : f.detalle}
                </span>
                {f.estado === 'actual' && !soloLectura && (
                  <Link href={`/dashboard/tomar-datos/rft/${programaAlumnoId}`} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                    {H.empezar}
                  </Link>
                )}
              </span>
            </li>
          )
  const etapa = (e: Etapa) => {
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
  }
  // Agrupación por fase: todos los grupos «<fase> · Grupo N» y menos fases que grupos
  const RE_FASE = /^(.+) · Grupo \d+$/
  const fases = etapas.every((e) => RE_FASE.test(e.grupo)) ? [...new Set(etapas.map((e) => RE_FASE.exec(e.grupo)![1]))] : []
  const porFases = (fases.length > 1 || !!lenguaje || !!oposicion || !!deicticos || previasPendientes !== undefined) && fases.length > 0 && fases.length < etapas.length ? fases.map((nombre) => ({ nombre, etapas: etapas.filter((e) => RE_FASE.exec(e.grupo)![1] === nombre) })) : null

  return (
    <Panel className="space-y-2 p-4">
      <div>
        <p className="text-sm font-semibold text-slate-700">{H.titulo}</p>
        <p className="text-xs text-slate-500">{H.ayuda}</p>
      </div>
      {todas && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{H.todasTerminadas}</p>}
      <ol className="space-y-2">
        {/* Oposición: clave, vínculo y redes, cada una requisito de la siguiente */}
        {oposicion &&
          (['clave', 'vinculo', 'redes'] as const).map((f) => {
            const hecha = oposicion[f]
            const actual = oposicion.faseActual === f
            const cerrada = !hecha && !actual
            return (
              <li
                key={f}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
                  hecha ? 'border-emerald-100 bg-emerald-50/50 text-slate-600' : cerrada ? 'border-slate-100 bg-slate-50 text-slate-500' : 'border-indigo-300 bg-indigo-50/60'
                }`}
              >
                <span className={actual ? 'font-medium text-indigo-800' : ''}>
                  {cerrada && '🔒 '}
                  {nombresFases[f].nombre}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  {(hecha || cerrada || oposicion.estadoActual) && (
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${hecha ? 'bg-emerald-50 text-emerald-700' : 'bg-white text-indigo-700'}`}>
                      {hecha ? H.estados.derivado : cerrada ? H.seAbreAlTerminar : oposicion.estadoActual}
                    </span>
                  )}
                  {actual && oposicion.estadoActual && !soloLectura && (
                    <Link href={`/dashboard/tomar-datos/rft/${programaAlumnoId}`} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                      {H.empezar}
                    </Link>
                  )}
                </span>
              </li>
            )
          })}
        {/* Deícticos, fase 1: una fila por parte, cada una requisito de la siguiente */}
        {deicticos &&
          PARTES_DEICTICAS.map((p) => {
            const hecha = deicticos.hechas.includes(p)
            const actual = deicticos.parteActual === p
            const cerrada = !hecha && !actual
            return (
              <li
                key={p}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
                  hecha ? 'border-emerald-100 bg-emerald-50/50 text-slate-600' : cerrada ? 'border-slate-100 bg-slate-50 text-slate-500' : 'border-indigo-300 bg-indigo-50/60'
                }`}
              >
                <span className={actual ? 'font-medium text-indigo-800' : ''}>
                  {cerrada && '🔒 '}
                  {t.deicticos.partes[p]}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${hecha ? 'bg-emerald-50 text-emerald-700' : 'bg-white text-indigo-700'}`}>
                    {hecha ? H.estados.aprendida : cerrada ? H.seAbreAlTerminar : H.estados.ensenando}
                  </span>
                  {actual && !soloLectura && (
                    <Link href={`/dashboard/tomar-datos/rft/${programaAlumnoId}`} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                      {H.empezar}
                    </Link>
                  )}
                </span>
              </li>
            )
          })}
        {/* Naming: oyente generalizado y naming, cada una requisito de la siguiente. Con fases por
            tipo (Características: colores, formas y estados), una fila por tipo y, en la fase en
            curso, sus dos etapas */}
        {naming &&
          (naming.fases
            ? naming.fases.map((f) =>
                f.actual ? (
                  filasNaming(naming, `${f.nombre} · `)
                ) : (
                  <li
                    key={f.nombre}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${f.naming ? 'border-emerald-100 bg-emerald-50/50 text-slate-600' : 'border-slate-100 bg-slate-50 text-slate-500'}`}
                  >
                    <span>
                      {!f.naming && '🔒 '}
                      {f.nombre}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${f.naming ? 'bg-emerald-50 text-emerald-700' : 'bg-white text-indigo-700'}`}>
                      {f.naming ? `✓ ${t.naming.superado}` : H.seAbreAlTerminar}
                    </span>
                  </li>
                )
              )
            : filasNaming(naming, ''))}
        {/* Naming superado: ampliar a un nuevo conjunto de estímulos (opcional) */}
        {naming?.naming && (
          <li
            className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
              naming.etapaActual === 'ampliacion' ? 'border-indigo-300 bg-indigo-50/60' : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            <span className={naming.etapaActual === 'ampliacion' ? 'font-medium text-indigo-800' : ''}>
              {t.programaMarco.etapasNaming.ampliacion.nombre}
              {naming.ampliaciones > 0 && <span className="ml-2 text-xs text-slate-500">{t.naming.ampliaciones(naming.ampliaciones)}</span>}
            </span>
            <span className="flex shrink-0 items-center gap-2">
              {naming.etapaActual === 'ampliacion' && !naming.rolActual && <span className="text-xs text-amber-700">{t.naming.sinMasEstimulos}</span>}
              {naming.etapaActual === 'ampliacion' && naming.rolActual && (
                <>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-indigo-700">{naming.rolActual ? t.naming.roles[naming.rolActual] : H.estados.ensenando}</span>
                  {!soloLectura && (
                    <Link href={`/dashboard/tomar-datos/rft/${programaAlumnoId}`} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                      {H.empezar}
                    </Link>
                  )}
                </>
              )}
              {/* Las opciones del lote (categorías, tamaño, prueba) se eligen en la toma de datos */}
              {naming.puedeAmpliar && !soloLectura && (
                <Link
                  href={`/dashboard/tomar-datos/rft/${programaAlumnoId}`}
                  className="rounded-lg border border-indigo-200 bg-white px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  {t.naming.ampliar}
                </Link>
              )}
            </span>
          </li>
        )}
        {/* «Igualar Imágenes»: una fila por fase de la clave, cada una requisito de la siguiente */}
        {clave && clave.porEtapa.length > 1 &&
          clave.porEtapa.map((f) => {
            const actual = f.etapa === clave.etapaActual
            const cerrada = !f.abstraida && !actual
            return (
              <li
                key={f.etapa}
                className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
                  f.abstraida ? 'border-emerald-100 bg-emerald-50/50 text-slate-600' : cerrada ? 'border-slate-100 bg-slate-50 text-slate-500' : 'border-indigo-300 bg-indigo-50/60'
                }`}
              >
                <span className={actual ? 'font-medium text-indigo-800' : ''}>
                  {cerrada && '🔒 '}
                  {t.programaMarco.fasesIgualar[f.etapa]}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${f.abstraida ? 'bg-emerald-50 text-emerald-700' : 'bg-white text-indigo-700'}`}>
                    {f.abstraida ? H.estados.generalizado : cerrada ? H.seAbreAlTerminar : setActual?.rol === 'probar' ? H.estados.generalizando : H.estados.ensenando}
                  </span>
                  {actual && !soloLectura && (
                    <Link href={`/dashboard/tomar-datos/rft/${programaAlumnoId}`} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                      {H.empezar}
                    </Link>
                  )}
                </span>
              </li>
            )
          })}
        {clave && clave.porEtapa.length <= 1 && (
          <li
            className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
              clave.abstraida ? 'border-emerald-100 bg-emerald-50/50 text-slate-600' : 'border-indigo-300 bg-indigo-50/60'
            }`}
          >
            <span className={clave.abstraida ? '' : 'font-medium text-indigo-800'}>{t.programaMarco.etapas.clave.nombre}</span>
            <span className="flex shrink-0 items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  clave.abstraida ? 'bg-emerald-50 text-emerald-700' : 'bg-white text-indigo-700'
                }`}
              >
                {clave.abstraida ? H.estados.aprendida : setActual?.rol === 'probar' ? H.estados.generalizando : H.estados.ensenando}
              </span>
              {!clave.abstraida && !soloLectura && (
                <Link href={`/dashboard/tomar-datos/rft/${programaAlumnoId}`} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                  {H.empezar}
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
              {clave && !clave.abstraida && '🔒 '}{t.programaMarco.etapas.vinculo.nombre}
            </span>
            <span className="flex shrink-0 items-center gap-2">
              <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${vinculo.aprendida ? 'bg-emerald-50 text-emerald-700' : 'bg-white text-indigo-700'}`}>
                {vinculo.aprendida ? H.estados.derivado : clave && !clave.abstraida ? H.seAbreAlAbstraer : nombresEstadoVinculo(t)[vinculo.estadoActual ?? 'valoracion']}
              </span>
              {!vinculo.aprendida && !(clave && !clave.abstraida) && !soloLectura && (
                <Link href={`/dashboard/tomar-datos/rft/${programaAlumnoId}`} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                  {H.empezar}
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
                {cerradaRed && '🔒 '}{t.programaMarco.etapas.red.nombre}
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${hecha ? 'bg-emerald-50 text-emerald-700' : 'bg-white text-indigo-700'}`}>
                  {hecha ? H.estados.derivado : cerradaRed ? H.seAbreAlTerminar : nombresEstadoRed(t)[red?.estadoActual ?? 'valoracion']}
                </span>
                {!hecha && !cerradaRed && !soloLectura && (
                  <Link href={`/dashboard/tomar-datos/rft/${programaAlumnoId}`} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                    {H.empezar}
                  </Link>
                )}
              </span>
            </li>
          )
        })()}
        {filasFases && filasFases.map(filaFase)}
        {/* Generalizar al lenguaje: un nivel por fila, tras derivar las redes */}
        {lenguaje &&
          NIVELES_LENGUAJE.map((k) => {
            const hecha = lenguaje.hechos.includes(k)
            const actual = lenguaje.abierta && lenguaje.nivelActual === k
            const cerrada = !hecha && !actual
            return (
              <li
                key={`lenguaje-${k}`}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
                  hecha ? 'border-emerald-100 bg-emerald-50/50 text-slate-600' : cerrada ? 'border-slate-100 bg-slate-50 text-slate-500' : 'border-indigo-300 bg-indigo-50/60'
                }`}
              >
                <span className={actual ? 'font-medium text-indigo-800' : ''}>
                  {cerrada && '🔒 '}
                  {t.lenguaje.fase} · {t.lenguaje.niveles[k]}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${hecha ? 'bg-emerald-50 text-emerald-700' : 'bg-white text-indigo-700'}`}>
                    {hecha ? H.estados.generalizado : cerrada ? H.seAbreAlTerminar : H.estados.generalizando}
                  </span>
                  {actual && !soloLectura && (
                    <Link href={`/dashboard/tomar-datos/rft/${programaAlumnoId}`} className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700">
                      {H.empezar}
                    </Link>
                  )}
                </span>
              </li>
            )
          })}
        {/* Programas con muchos grupos «<fase> · Grupo N»: una fila por fase con sus grupos dentro */}
        {porFases
          ? porFases.map((f) => {
              const hecha = f.etapas.every((e) => e.estado === 'hecha')
              const actual = f.etapas.some((e) => e.estado === 'actual')
              const abiertaFase = actual || fasesAbiertas.includes(f.nombre)
              return (
                <li key={f.nombre} className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setFasesAbiertas((a) => (a.includes(f.nombre) ? a.filter((x) => x !== f.nombre) : [...a, f.nombre]))}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm ${
                      hecha ? 'border-emerald-100 bg-emerald-50/50 text-slate-600' : actual ? 'border-indigo-300 bg-indigo-50/60 font-medium text-indigo-800' : 'border-slate-100 bg-slate-50 text-slate-500'
                    }`}
                  >
                    <span className="min-w-0">{!hecha && !actual && '🔒 '}{f.nombre}</span>
                    <span className="shrink-0 text-xs">
                      {hecha ? '✓ Terminada' : H.gruposHechos(f.etapas.filter((e) => e.estado === 'hecha').length, f.etapas.length)}
                      <span className="ml-2 text-slate-400">{abiertaFase ? '▲' : '▼'}</span>
                    </span>
                  </button>
                  {abiertaFase && <ol className="space-y-2 border-l-2 border-slate-100 pl-3">{f.etapas.map(etapa)}</ol>}
                </li>
              )
            })
          : etapas.map(etapa)}
        {filasFinales && filasFinales.map(filaFase)}
      </ol>
    </Panel>
  )
}
