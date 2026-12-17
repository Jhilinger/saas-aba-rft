import type { NivelProgreso } from '../alumnos/[id]/progreso/progreso-curriculo'

// Secuencia del currículo en el PEI: AVISA (no bloquea) cuando se asigna un
// programa de un apartado y
// - el bloque anterior no alcanza UMBRAL_NIVEL (media de sus apartados), o
// - el apartado anterior del mismo bloque no alcanza UMBRAL_DOMINIO.
// Desde el 2026-12-17 el currículo va en módulos (en la base de datos, «nivel»; cada dominio es el
// hueco de un programa): Naming → Operantes Relacionales, y Lectura y Escritura en paralelo según
// el avance (avisan por fase de lo que les falta, no por módulo).
// - Naming: sus programas van en orden.
// - Operantes Relacionales: esperan al naming y a Coordinación (R1); los demás marcos no van uno
//   detrás de otro (los que dependen de otros lo dicen con sus requisitos).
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
        ? `${nivelPrevio.nombre} está al ${nivelPrevio.porcentaje}%: se recomienda consolidarlo antes (${UMBRAL_NIVEL}%)`
        : null

    nivel.dominios.forEach((dominio, j) => {
      if (avisoNivel) {
        avisos.set(dominio.id, avisoNivel)
        return
      }
      // En los marcos, el que cuenta es el primero (Coordinación); en el naming, el anterior
      const anteriores = nivel.dominios.slice(0, j)
      const dominioPrevio = (nivel.numero === 3 ? anteriores.slice(0, 1) : anteriores.reverse()).find((d) => d.porcentaje !== null)
      if (dominioPrevio && dominioPrevio.porcentaje! < UMBRAL_DOMINIO) {
        avisos.set(
          dominio.id,
          `${dominioPrevio.codigo} ${dominioPrevio.nombre} está al ${dominioPrevio.porcentaje}%: se recomienda consolidarlo antes (${UMBRAL_DOMINIO}%)`
        )
      }
    })
  })

  return avisos
}
