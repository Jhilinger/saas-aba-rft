// Abstracción de la clave con sets que genera la app (programas por marco, paso 0).
// Para el terapeuta es un solo paso, «Abstraer la clave»; por dentro, la app crea
// sets de tres imágenes del banco según hagan falta (Luciano et al., 2009, 6.1.1):
//   1. Enseñar un set hasta el criterio («Clave 01 · enseñar»).
//   2. Probar con un set de imágenes nuevas, sin ayudas ni refuerzo («Clave 02 · probar»).
//   3. Si lo supera a la primera, otro set nuevo; con dos seguidos, la clave está abstraída.
//   4. Si falla, ese set pasa a enseñarse (un set «enseñar» con las mismas imágenes) y
//      después se vuelve a probar con imágenes nuevas.

export const PREFIJO_CLAVE = 'Clave '
export type RolSet = 'enseñar' | 'probar'

export function nombreSet(n: number, rol: RolSet) {
  return `${PREFIJO_CLAVE}${String(n).padStart(2, '0')} · ${rol}`
}

export function leerSet(grupo: string): { n: number; rol: RolSet } | null {
  const m = /^Clave (\d+) · (enseñar|probar)$/.exec(grupo)
  return m ? { n: Number(m[1]), rol: m[2] as RolSet } : null
}

export const esSetClave = (grupo: string) => leerSet(grupo) !== null

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null }

export type SetClave = { grupo: string; n: number; rol: RolSet; resultado: 'pendiente' | 'aprendido' | 'superado' | 'fallado' }

// Estado de la abstracción: sets en orden, si la clave está abstraída, el set que toca y
// lo que hay que crear (si hace falta un set nuevo). «dominio» puede traer solo las filas
// dominadas: un fallo solo se detecta con todas las filas (lo necesita quien crea los sets)
export function estadoClave(grupos: string[], dominio: Dominio[]) {
  const fila = (g: string, fase: string) => dominio.find((d) => d.grupo === g && d.fase === fase && d.posicion_origen === 'A' && d.posicion_destino === 'A')
  const sets: SetClave[] = [...new Set(grupos)]
    .flatMap((g) => {
      const s = leerSet(g)
      return s ? [{ grupo: g, ...s }] : []
    })
    .sort((a, b) => a.n - b.n)
    .map((s) => {
      if (s.rol === 'enseñar') return { ...s, resultado: fila(s.grupo, 'entrenamiento')?.dominado ? ('aprendido' as const) : ('pendiente' as const) }
      const f = fila(s.grupo, 'generalizacion')
      const resultado = !f ? 'pendiente' : f.dominado && !f.via_entrenamiento ? 'superado' : 'fallado'
      return { ...s, resultado: resultado as SetClave['resultado'] }
    })
  const pruebas = sets.filter((s) => s.rol === 'probar')
  const ultimas = pruebas.slice(-2)
  const abstraida = ultimas.length === 2 && ultimas.every((s) => s.resultado === 'superado')
  const ultimo = sets.at(-1)
  const actual = !abstraida && ultimo && ultimo.resultado === 'pendiente' ? ultimo.grupo : null
  let crear: { rol: RolSet; mismasImagenesDe?: string } | null = null
  if (!abstraida) {
    if (!ultimo) crear = { rol: 'enseñar' }
    else if (ultimo.resultado === 'aprendido' || ultimo.resultado === 'superado') crear = { rol: 'probar' }
    else if (ultimo.resultado === 'fallado') crear = { rol: 'enseñar', mismasImagenesDe: ultimo.grupo }
  }
  const superadasSeguidas = (() => {
    let k = 0
    for (let i = pruebas.length - 1; i >= 0 && pruebas[i].resultado === 'superado'; i--) k++
    return k
  })()
  return { sets, abstraida, actual, crear, superadasSeguidas, siguienteN: (ultimo?.n ?? 0) + 1 }
}
