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

// Paso 0 de los programas por marco: abstraer la clave. Un grupo de abstracción
// es el que solo tiene clases de un miembro (igualar: «Toca el igual», A → A).
// Si el programa tiene además grupos relacionales (A, B, C…), esos grupos no se
// abren hasta dominar todos los de abstracción: sin la clave abstraída no se
// puede aplicar arbitrariamente.
export type ClaseGrupo = { grupo: string; posiciones: string[] }
export type DominioGrupo = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean }

export function gruposDeAbstraccion(clases: ClaseGrupo[]): string[] {
  const grupos = [...new Set(clases.map((c) => c.grupo))]
  return grupos.filter((g) => clases.filter((c) => c.grupo === g).every((c) => c.posiciones.every((p) => p === 'A')))
}

// Grupos de abstracción aún sin dominar (vacío si el programa no tiene grupos
// relacionales o si la clave ya está abstraída)
export function abstraccionPendiente(clases: ClaseGrupo[], dominio: DominioGrupo[]): string[] {
  const abstraccion = gruposDeAbstraccion(clases)
  const relacionales = [...new Set(clases.map((c) => c.grupo))].filter((g) => !abstraccion.includes(g))
  if (abstraccion.length === 0 || relacionales.length === 0) return []
  return abstraccion.filter(
    (g) => !dominio.some((d) => d.grupo === g && d.fase === 'entrenamiento' && d.posicion_origen === 'A' && d.posicion_destino === 'A' && d.dominado)
  )
}

export function grupoCerrado(grupo: string, clases: ClaseGrupo[], dominio: DominioGrupo[]): boolean {
  return abstraccionPendiente(clases, dominio).length > 0 && !gruposDeAbstraccion(clases).includes(grupo)
}
