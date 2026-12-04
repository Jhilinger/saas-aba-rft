import type { Json } from '@/database.types'
import { secuenciaDelGrupo } from '../../../secuencia-rft'
import type { NivelRft } from '../../../niveles-rft'
import { estadoClave, esSetClave, etapasClave } from '../../../clave-generada'
import { estadoVinculo, esGrupoVinculo } from '../../../vinculo-generado'
import { estadoRed, esGrupoRed } from '../../../red-generada'
// Lógica compartida (cliente y servidor) para saber qué combinaciones de
// posiciones se pueden probar en un grupo, según lo que ya esté dominado en
// entrenamiento. Un test de vínculo mutuo o combinatorio (y la
// transformación de funciones) solo tiene sentido clínico una vez que la
// relación directa que lo produciría ya se ha enseñado y dominado — si no,
// no se está probando nada emergente, solo adivinando.
//
// Se modela como un grafo NO dirigido: cada par entrenado y dominado
// (origen, destino) conecta esas dos posiciones. Dos posiciones son
// "probables" (test_mutuo/test_combinatorio/transformacion_funciones) en
// cuanto existe un camino entre ellas por relaciones dominadas — un salto
// es el caso de vínculo mutuo (A-B entrenado → B-A probable), y dos o más
// saltos es vínculo combinatorio (A-B y B-C entrenados → A-C y C-A
// probables, además de B-A y C-B).

export const FASES_QUE_REQUIEREN_CONEXION = ['test_mutuo', 'test_combinatorio', 'transformacion_funciones'] as const

export type ParEntrenado = { grupo: string; posicion_origen: string; posicion_destino: string }

export function construirGrafoEntrenado(pares: ParEntrenado[], grupo: string): Map<string, Set<string>> {
  const grafo = new Map<string, Set<string>>()
  const anadirArista = (a: string, b: string) => {
    if (!grafo.has(a)) grafo.set(a, new Set())
    if (!grafo.has(b)) grafo.set(b, new Set())
    grafo.get(a)!.add(b)
    grafo.get(b)!.add(a)
  }
  for (const p of pares) {
    if (p.grupo !== grupo) continue
    anadirArista(p.posicion_origen, p.posicion_destino)
  }
  return grafo
}

export function estanConectadas(grafo: Map<string, Set<string>>, origen: string, destino: string): boolean {
  if (!origen || !destino) return false
  if (origen === destino) return true
  if (!grafo.has(origen) || !grafo.has(destino)) return false

  const visitados = new Set([origen])
  const cola = [origen]
  while (cola.length > 0) {
    const actual = cola.shift()!
    if (actual === destino) return true
    for (const vecino of grafo.get(actual) ?? []) {
      if (!visitados.has(vecino)) {
        visitados.add(vecino)
        cola.push(vecino)
      }
    }
  }
  return false
}

export function relacionesDominadasTexto(pares: ParEntrenado[], grupo: string): string[] {
  return pares.filter((p) => p.grupo === grupo).map((p) => `${p.posicion_origen}→${p.posicion_destino}`)
}

// Un test que el propio programa pone en su secuencia (p. ej. en las deícticas,
// la escena A y las respuestas B, C, D: la transformación A → D) se puede pasar
// en cuanto están dominados los entrenamientos que la secuencia pone antes,
// aunque ninguna relación entrenada una sus dos posiciones
export function pasoDeSecuenciaHabilitado(
  pasos: { fase: string; origen: string; destino: string }[],
  entrenados: ParEntrenado[],
  grupo: string,
  fase: string,
  origen: string,
  destino: string
): boolean {
  const i = pasos.findIndex((p) => p.fase === fase && p.origen === origen && p.destino === destino)
  if (i <= 0) return false
  const previos = pasos.slice(0, i).filter((p) => p.fase === 'entrenamiento')
  return (
    previos.length > 0 &&
    previos.every((p) => entrenados.some((d) => d.grupo === grupo && d.posicion_origen === p.origen && d.posicion_destino === p.destino))
  )
}

// Paso 0 de los programas por marco: abstraer la clave (Luciano et al., 2009,
// 6.1.1). Un grupo de abstracción es el que solo tiene clases de un miembro
// (igualar, A → A). Si el programa tiene además grupos relacionales (A, B, C…),
// esos grupos no se abren hasta que la clave esté abstraída: sin ella no se
// puede aplicar arbitrariamente. La clave está abstraída cuando un set que no se
// ha entrenado (su secuencia no tiene entrenamiento, solo el test sin refuerzo)
// supera el test a la primera, sin ayudas (DERIVADO). En programas cuya
// abstracción solo tiene entrenamiento, basta con dominarla.
export type ClaseGrupo = { grupo: string; posiciones: string[] }
export type DominioGrupo = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null }

export function gruposDeAbstraccion(clases: ClaseGrupo[]): string[] {
  const grupos = [...new Set(clases.map((c) => c.grupo))]
  // Los sets de la clave que genera la app también en sus fases A–B (otra foto, una dimensión)
  return grupos.filter((g) => esSetClave(g) || clases.filter((c) => c.grupo === g).every((c) => c.posiciones.every((p) => p === 'A')))
}

// Grupos de abstracción que quedan por hacer mientras la clave no esté abstraída
// (vacío si el programa no tiene grupos relacionales o si ya lo está)
export function abstraccionPendiente(clases: ClaseGrupo[], dominio: DominioGrupo[], secuencia: Json | null | undefined, nivel: NivelRft): string[] {
  const abstraccion = gruposDeAbstraccion(clases)
  const relacionales = [...new Set(clases.map((c) => c.grupo))].filter((g) => !abstraccion.includes(g))
  // Sets que genera la app: la clave está abstraída con dos pruebas seguidas superadas en
  // cada fase. Cuenta aunque no haya grupos relacionales (el programa «Igualar Imágenes»
  // solo tiene sets): así solo se ofrece el set que toca
  if (abstraccion.some(esSetClave)) {
    const estado = estadoClave(abstraccion, dominio, etapasClave(secuencia))
    return estado.abstraida ? [] : [estado.actual ?? estado.sets.at(-1)?.grupo ?? abstraccion[0]]
  }
  if (abstraccion.length === 0 || relacionales.length === 0) return []
  const pasos = (g: string) => secuenciaDelGrupo(secuencia, nivel, ['A'], g)
  const hecho = (g: string, fase: string) => dominio.some((d) => d.grupo === g && d.fase === fase && d.posicion_origen === 'A' && d.posicion_destino === 'A' && d.dominado)
  const sinEntrenar = abstraccion.filter((g) => !pasos(g).some((p) => p.fase === 'entrenamiento'))
  if (sinEntrenar.length === 0) return abstraccion.filter((g) => !hecho(g, 'entrenamiento'))
  const abstraida = sinEntrenar.some((g) =>
    dominio.some((d) => d.grupo === g && d.fase === 'generalizacion' && d.posicion_origen === 'A' && d.posicion_destino === 'A' && d.dominado && !d.via_entrenamiento)
  )
  if (abstraida) return []
  return abstraccion.filter((g) => !pasos(g).every((p) => hecho(g, p.fase)))
}

export function grupoCerrado(grupo: string, clases: ClaseGrupo[], dominio: DominioGrupo[], secuencia: Json | null | undefined, nivel: NivelRft): boolean {
  if (gruposDeAbstraccion(clases).includes(grupo)) return false
  if (abstraccionPendiente(clases, dominio, secuencia, nivel).length > 0) return true
  return vinculoCierra(grupo, clases, dominio) || redCierra(grupo, clases, dominio)
}

// «Vincular mutuamente» va antes que el resto de grupos relacionales: mientras no esté
// aprendida, solo se trabaja el grupo de vínculo que toca
export function vinculoCierra(grupo: string, clases: ClaseGrupo[], dominio: DominioGrupo[]): boolean {
  const vinculos = [...new Set(clases.map((c) => c.grupo))].filter(esGrupoVinculo)
  if (!vinculos.length) return false
  const estado = estadoVinculo(vinculos, dominio)
  // Derivada la fase, sus grupos (incluidos los que sobraron) quedan cerrados
  if (estado.aprendida) return esGrupoVinculo(grupo)
  return esGrupoVinculo(grupo) ? grupo !== estado.actual : true
}

// «Vincular combinatoriamente» va después de «Vincular mutuamente» (vinculoCierra ya la
// cierra mientras tanto): solo se trabaja la red que toca y, hasta derivarla, ningún otro
// grupo relacional
export function redCierra(grupo: string, clases: ClaseGrupo[], dominio: DominioGrupo[]): boolean {
  const redes = [...new Set(clases.map((c) => c.grupo))].filter(esGrupoRed)
  if (!redes.length || esGrupoVinculo(grupo)) return false
  const estado = estadoRed(redes, dominio)
  if (estado.derivada) return esGrupoRed(grupo)
  return esGrupoRed(grupo) ? grupo !== estado.actual : true
}
