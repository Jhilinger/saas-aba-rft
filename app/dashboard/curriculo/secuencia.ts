import type { NivelProgreso } from '../alumnos/[id]/progreso/progreso-curriculo'

// Secuencia del currículo en el PEI: AVISA (no bloquea) cuando se asigna un
// programa de un apartado y
// - el bloque anterior no alcanza UMBRAL_NIVEL (media de sus apartados), o
// - el apartado anterior del mismo bloque no alcanza UMBRAL_DOMINIO.
// Desde el 2026-12-12 el currículo va en cinco bloques y solo los tres primeros
// (habilidades previas, lenguaje básico y operantes relacionales) van en orden.
// Los bloques académico y social y emocional son aplicaciones: sus apartados no
// van uno detrás de otro ni esperan al bloque anterior, sino a los marcos que
// piden sus programas (requisitos).
// (En la base de datos, el bloque sigue en la columna «nivel» y el apartado es el dominio.)
// Los porcentajes son los mismos de la página de progreso. Los niveles y
// dominios sin programas se saltan (cuenta el anterior que sí tenga).
// Antes era un bloqueo; desde el 2026-11-26 es solo un aviso: la app es para
// cualquier niño (también con desarrollo típico, que puede empezar en el nivel 3)
export const UMBRAL_NIVEL = 80
export const UMBRAL_DOMINIO = 80
export const PRIMER_BLOQUE_APLICACIONES = 4

// dominio_id → aviso (los dominios sin aviso no aparecen)
export function calcularAvisosSecuencia(niveles: NivelProgreso[]): Map<string, string> {
  const avisos = new Map<string, string>()
  // Alumno sin ningún progreso todavía (todo al 0 % o sin datos): no se avisa,
  // porque saldría el mismo aviso en casi todos los programas
  if (niveles.every((n) => !n.porcentaje && n.dominios.every((d) => !d.porcentaje))) return avisos

  niveles.forEach((nivel, i) => {
    if (nivel.numero >= PRIMER_BLOQUE_APLICACIONES) return
    const nivelPrevio = niveles.slice(0, i).reverse().find((n) => n.porcentaje !== null)
    const avisoNivel =
      nivelPrevio && nivelPrevio.porcentaje! < UMBRAL_NIVEL
        ? `El bloque ${nivelPrevio.numero} está al ${nivelPrevio.porcentaje}%: se recomienda consolidarlo antes (${UMBRAL_NIVEL}%)`
        : null

    nivel.dominios.forEach((dominio, j) => {
      if (avisoNivel) {
        avisos.set(dominio.id, avisoNivel)
        return
      }
      const dominioPrevio = nivel.dominios.slice(0, j).reverse().find((d) => d.porcentaje !== null)
      if (dominioPrevio && dominioPrevio.porcentaje! < UMBRAL_DOMINIO) {
        avisos.set(
          dominio.id,
          `El dominio ${dominioPrevio.codigo} está al ${dominioPrevio.porcentaje}%: se recomienda consolidarlo antes (${UMBRAL_DOMINIO}%)`
        )
      }
    })
  })

  return avisos
}
