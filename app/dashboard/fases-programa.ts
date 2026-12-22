import type { Json } from '@/database.types'
import { esSetClave, estadoClave, etapasClave } from './clave-generada'
import { esGrupoVinculo, estadoVinculo } from './vinculo-generado'
import { esGrupoRed, estadoRed } from './red-generada'
import { esGrupoInternoNaming, usaNamingGenerado } from './naming-generado'
import { esGrupoSet, estadoSet, FASES_SET, leerSet, type FaseSet } from './naming-sets'
import { esGrupoOposicion, estadoOposicion, usaOposicionGenerada } from './oposicion-generada'
import { esGrupoComparacion, estadoComparacion, usaComparacionGenerada } from './comparacion-generada'
import { esGrupoDistincion, estadoDistincion, usaDistincionGenerada } from './distincion-generada'
import { esGrupoEspacial, estadoEspaciales, usaEspacialesGenerada } from './espaciales-generada'
import { esGrupoTemporal, estadoTemporales, usaTemporalesGenerada } from './temporales-generada'
import { esGrupoCausal, estadoCausales, usaCausalesGenerada } from './causales-generada'
import { esGrupoJer, estadoJerarquia, usaJerarquiaGenerada } from './jerarquia-generada'
import { esGrupoDeictico, estadoDeicticos, PARTES_FASE1, PARTES_FASE2, usaDeicticosGenerada } from './deicticos-generada'
import { esGrupoLenguaje, estadoLenguaje, NIVELES_LENGUAJE, usaLenguajeGenerado } from './lenguaje-generado'
import { esGrupoFlex, estadoFlex, FASES_FLEX, usaFlexGenerada } from './flexibilidad-generada'
import { esGrupoComprension, estadoComprension, FASES_COMPRENSION } from './comprension-generada'
import { secuenciaDelGrupo } from './secuencia-rft'
import { coerceNivelRft } from './niveles-rft'

// Fases superadas de un programa RFT, para el progreso de la ficha (usuario, 2026-12-18: los
// círculos cuentan fases, no programas enteros). Usa las mismas funciones de estado que la hoja
// de ruta de cada programa, así que lo que se cuenta aquí es lo que ve el terapeuta allí:
// - cada generador aporta sus fases (clave, vincular, redes; las tres de cada set de Naming; las tres de cada
//   marco; las dos de deícticos; los niveles del lenguaje; las de flexibilidad y comprensión);
// - los grupos de clases fijas cuentan por fase: «<fase> · Grupo N» es una fase (Leer, las finales
//   de Coordinación o Temporales) y cualquier otro grupo, la suya; está hecha cuando todos sus
//   pasos están dominados.

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null; forma_respuesta?: string | null }
export type ClaseGrupo = { grupo: string; posiciones: string[] }
// partes: el avance de cada fase, en su orden (100 superada, 0 sin empezar), para la barra partida
// de las tarjetas de programa (usuario, 2026-12-19)
// naming: en el Naming la categoría la da por aprendida el terapeuta (usuario, 2026-12-22), nunca las
// fases; las tarjetas muestran los ítems aprendidos y el set en curso
export type ResumenNaming = { aprendidos: number; set: number | null; fase: FaseSet | null }
export type ResumenFases = { hechas: number; total: number; partes: number[]; naming?: ResumenNaming }

const usa = (secuencia: Json | null, patron: RegExp) =>
  Array.isArray(secuencia) && secuencia.some((p) => !!p && typeof p === 'object' && !Array.isArray(p) && typeof (p as { grupo?: unknown }).grupo === 'string' && patron.test((p as { grupo: string }).grupo))

export function resumenFasesRft(programa: { secuencia_rft: Json | null; nivel_rft: string | null }, clases: ClaseGrupo[], dominio: Dominio[]): ResumenFases {
  const sec = programa.secuencia_rft
  const grupos = [...new Set(clases.map((c) => c.grupo))]
  const fases: boolean[] = []
  let naming: ResumenNaming | undefined
  const marco = (e: { clave: boolean; vinculo: boolean; redes: boolean }) => fases.push(e.clave, e.vinculo, e.redes)

  const sets = grupos.filter(esSetClave)
  if (sets.length || usa(sec, /^Clave \*/)) fases.push(sets.length ? estadoClave(sets, dominio, etapasClave(sec)).abstraida : false)
  const vinculos = grupos.filter(esGrupoVinculo)
  if (vinculos.length || usa(sec, /^Vínculo \*/)) fases.push(vinculos.length ? estadoVinculo(vinculos, dominio).aprendida : false)
  const redes = grupos.filter(esGrupoRed)
  if (redes.length || usa(sec, /^Red \*/)) fases.push(redes.length ? estadoRed(redes, dominio).derivada : false)
  // Naming: las tres fases del set en curso (o del último, si están todos aprendidos)
  if (usaNamingGenerado(sec)) {
    const setsN = grupos.filter(esGrupoSet).sort((a, b) => leerSet(a)! - leerSet(b)!)
    const actual = setsN.find((g) => !estadoSet(g, dominio).aprendido) ?? setsN.at(-1)
    const hechas = actual ? estadoSet(actual, dominio).hechas : []
    for (const f of FASES_SET) fases.push(hechas.includes(f))
    const enCurso = setsN.find((g) => !estadoSet(g, dominio).aprendido) ?? null
    naming = {
      aprendidos: setsN.filter((g) => estadoSet(g, dominio).aprendido).reduce((s, g) => s + clases.filter((c) => c.grupo === g).length, 0),
      set: enCurso ? leerSet(enCurso) : null,
      fase: enCurso ? estadoSet(enCurso, dominio).fase : null,
    }
  }
  if (usaOposicionGenerada(sec)) marco(estadoOposicion(grupos, dominio))
  if (usaComparacionGenerada(sec)) marco(estadoComparacion(grupos, dominio))
  if (usaDistincionGenerada(sec)) marco(estadoDistincion(grupos, dominio))
  if (usaEspacialesGenerada(sec)) marco(estadoEspaciales(grupos, dominio))
  if (usaTemporalesGenerada(sec)) marco(estadoTemporales(grupos, dominio))
  if (usaCausalesGenerada(sec)) marco(estadoCausales(grupos, dominio))
  if (usaJerarquiaGenerada(sec)) marco(estadoJerarquia(grupos, dominio))
  if (usaDeicticosGenerada(sec)) {
    const hechas = estadoDeicticos(grupos, dominio).hechas as readonly string[]
    fases.push(PARTES_FASE1.every((p) => hechas.includes(p)), PARTES_FASE2.every((p) => hechas.includes(p)))
  }
  if (usaFlexGenerada(sec)) {
    const e = estadoFlex(grupos, dominio)
    for (const f of FASES_FLEX) fases.push(e.faseHecha(f))
  }
  if (usaLenguajeGenerado(sec)) {
    const hechos = estadoLenguaje(grupos, dominio).hechos as readonly number[]
    for (const n of NIVELES_LENGUAJE) fases.push(hechos.includes(n))
  }
  if (usa(sec, /^Comprensión \*/) || grupos.some(esGrupoComprension)) {
    const hechas = estadoComprension(grupos, dominio).hechas as readonly string[]
    for (const f of FASES_COMPRENSION) fases.push(hechas.includes(f))
  }

  // Grupos de clases fijas, agrupados por fase
  const generado = (g: string) =>
    esSetClave(g) || esGrupoVinculo(g) || esGrupoRed(g) || esGrupoInternoNaming(g) || esGrupoSet(g) || esGrupoOposicion(g) || esGrupoComparacion(g) || esGrupoDistincion(g) ||
    esGrupoEspacial(g) || esGrupoTemporal(g) || esGrupoCausal(g) || esGrupoJer(g) || esGrupoDeictico(g) || esGrupoLenguaje(g) || esGrupoFlex(g) || esGrupoComprension(g)
  const nivel = coerceNivelRft(programa.nivel_rft)
  const porFase = new Map<string, boolean>()
  for (const g of grupos) {
    if (generado(g)) continue
    const posiciones = [...new Set(clases.filter((c) => c.grupo === g).flatMap((c) => c.posiciones))]
    const pasos = secuenciaDelGrupo(sec, nivel, posiciones, g)
    if (!pasos.length) continue
    const hecho = pasos.every((p) => dominio.some((d) => d.dominado && d.grupo === g && d.fase === p.fase && d.posicion_origen === p.origen && d.posicion_destino === p.destino))
    const fase = /^(.+) · Grupo \d+$/.exec(g)?.[1] ?? g
    porFase.set(fase, (porFase.get(fase) ?? true) && hecho)
  }
  fases.push(...porFase.values())

  return { hechas: fases.filter(Boolean).length, total: fases.length, partes: fases.map((f) => (f ? 100 : 0)), ...(naming ? { naming } : {}) }
}
