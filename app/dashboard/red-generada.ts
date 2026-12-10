// Fase «Vincular combinatoriamente» de los programas por marco, con grupos que genera la
// app (decidido con el usuario el 2026-12-03, siguiendo a Luciano et al., 2009). Serie
// lineal con el conocido como A: A–B y B–C, sin transformación de funciones hasta el
// final. Para el terapeuta es un solo paso con estados.
//   «Red NN · nueva»: 3 conocidos que contrastan y dos símbolos para cada uno (B y C).
//     Pasos: valoración (A→A), aprendiendo A–B, test mutuo B–A, aprendiendo B–C, test
//     mutuo C–B, test combinatorio A–C y C–A, test de transformación (elección entre las C).
//   Si un test no se supera a la primera, ese grupo se enseña y se empieza un grupo nuevo:
//     test mutuo B–A → «Red NN · repaso A–B» (enseña B→A);
//     test mutuo C–B → «Red NN · repaso B–C» (enseña C→B);
//     combinatorio → puente de lo físico a lo arbitrario (Luciano, 6.2.1: «comience con A
//       y C siendo físicamente iguales» y luego manipule sus diferencias): «Red NN · puente 1»
//       con C igual que A (se enseñan B–C y A–C) y «Red NN · puente 2» con C otra foto del
//       mismo objeto (se enseña B–C y se prueba A–C);
//     transformación → «Red NN · funciones» (enseña las preguntas «¿cuál…?» con las C).
//   La valoración no se corrige: si no es consistente, el grupo se descarta y se valora otro.
//   La fase está derivada cuando un grupo nuevo supera a la primera todos los tests.

import type { Textos } from './textos'

export type RolRed = 'nueva' | 'repaso A–B' | 'repaso B–C' | 'funciones' | 'puente 1' | 'puente 2'

const ROLES: RolRed[] = ['nueva', 'repaso A–B', 'repaso B–C', 'funciones', 'puente 1', 'puente 2']

export function nombreRed(n: number, rol: RolRed) {
  return `Red ${String(n).padStart(2, '0')} · ${rol}`
}

export function leerRed(grupo: string): { n: number; rol: RolRed } | null {
  const m = /^Red (\d{2,}) · (.+)$/.exec(grupo)
  return m && (ROLES as string[]).includes(m[2]) ? { n: Number(m[1]), rol: m[2] as RolRed } : null
}

export const esGrupoRed = (grupo: string) => leerRed(grupo) !== null

// Grupo cuya valoración vale para este (los repasos y puentes usan la de su red nueva)
export function redDeValoracion(grupo: string) {
  const r = leerRed(grupo)
  return r && r.rol !== 'nueva' ? nombreRed(r.n, 'nueva') : grupo
}

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null }

export type EstadoRed =
  | 'valoracion'
  | 'aprendiendo_ab'
  | 'test_ba'
  | 'aprendiendo_bc'
  | 'test_cb'
  | 'test_combinatorio'
  | 'test_transformacion'
  | 'superado'
  | 'fallado'
  | 'descartado'

// Nombre de cada estado, en el idioma de la clínica
export const nombresEstadoRed = (t: Textos): Record<EstadoRed, string> => {
  const E = t.hojaDeRuta.estados
  return {
    valoracion: E.valoracion,
    aprendiendo_ab: E.aprendiendoAB,
    test_ba: E.testBA,
    aprendiendo_bc: E.aprendiendoBC,
    test_cb: E.testCB,
    test_combinatorio: E.testCombinatorio,
    test_transformacion: E.testTransformacion,
    superado: E.superado,
    fallado: E.fallado,
    descartado: E.valoracion,
  }
}

const fila = (dominio: Dominio[], g: string, fase: string, o: string, d: string) =>
  dominio.find((x) => x.grupo === g && x.fase === fase && x.posicion_origen === o && x.posicion_destino === d)

// Un test: pendiente, superado a la primera o fallado
function test(dominio: Dominio[], g: string, fase: string, o: string, d: string) {
  const f = fila(dominio, g, fase, o, d)
  return !f ? 'pendiente' : f.dominado && !f.via_entrenamiento ? 'superado' : 'fallado'
}

// Estado de una red «nueva» y, si falló, qué hay que repasar
function estadoNueva(g: string, dominio: Dominio[]): { estado: EstadoRed; repaso?: RolRed } {
  const valoracion = fila(dominio, g, 'entrenamiento', 'A', 'A')
  if (valoracion && !valoracion.dominado && valoracion.via_entrenamiento) return { estado: 'descartado' }
  if (!valoracion?.dominado) return { estado: 'valoracion' }
  if (!fila(dominio, g, 'entrenamiento', 'A', 'B')?.dominado) return { estado: 'aprendiendo_ab' }
  const ba = test(dominio, g, 'test_mutuo', 'B', 'A')
  if (ba === 'pendiente') return { estado: 'test_ba' }
  if (ba === 'fallado') return { estado: 'fallado', repaso: 'repaso A–B' }
  if (!fila(dominio, g, 'entrenamiento', 'B', 'C')?.dominado) return { estado: 'aprendiendo_bc' }
  const cb = test(dominio, g, 'test_mutuo', 'C', 'B')
  if (cb === 'pendiente') return { estado: 'test_cb' }
  if (cb === 'fallado') return { estado: 'fallado', repaso: 'repaso B–C' }
  const ac = test(dominio, g, 'test_combinatorio', 'A', 'C')
  const ca = test(dominio, g, 'test_combinatorio', 'C', 'A')
  if (ac === 'fallado' || ca === 'fallado') return { estado: 'fallado', repaso: 'puente 1' }
  if (ac === 'pendiente' || ca === 'pendiente') return { estado: 'test_combinatorio' }
  const tf = test(dominio, g, 'transformacion_funciones', 'A', 'C')
  if (tf === 'pendiente') return { estado: 'test_transformacion' }
  return tf === 'superado' ? { estado: 'superado' } : { estado: 'fallado', repaso: 'funciones' }
}

// Un repaso o puente está hecho cuando se domina lo que enseña (el puente 2, cuando se
// ha hecho su test A–C, con cualquier resultado: después viene un grupo nuevo)
function repasoHecho(g: string, rol: RolRed, dominio: Dominio[]) {
  const dominado = (fase: string, o: string, d: string) => !!fila(dominio, g, fase, o, d)?.dominado
  switch (rol) {
    case 'repaso A–B':
      return dominado('entrenamiento', 'B', 'A')
    case 'repaso B–C':
      return dominado('entrenamiento', 'C', 'B')
    case 'funciones':
    case 'puente 1':
      return dominado('entrenamiento', 'A', 'C')
    case 'puente 2':
      return !!fila(dominio, g, 'test_combinatorio', 'A', 'C')
    default:
      return true
  }
}

export function estadoRed(grupos: string[], dominio: Dominio[]) {
  const lista = [...new Set(grupos)]
    .flatMap((g) => {
      const r = leerRed(g)
      return r ? [{ grupo: g, ...r }] : []
    })
    // Por número y, dentro de cada número, en el orden de ROLES (el puente 1 antes que el 2)
    .sort((a, b) => a.n - b.n || ROLES.indexOf(a.rol) - ROLES.indexOf(b.rol))
  const nuevas = lista.filter((x) => x.rol === 'nueva').map((x) => ({ ...x, ...estadoNueva(x.grupo, dominio) }))
  const derivada = nuevas.some((x) => x.estado === 'superado')
  const pendiente = lista.find((x) => x.rol !== 'nueva' && !repasoHecho(x.grupo, x.rol, dominio))
  const ultima = nuevas.at(-1)
  const abierta = !!ultima && ultima.estado !== 'fallado' && ultima.estado !== 'descartado'
  const actual = derivada ? null : pendiente?.grupo ?? (abierta ? ultima!.grupo : null)
  const estadoActual: EstadoRed | null = derivada ? 'superado' : pendiente ? 'fallado' : abierta ? ultima!.estado : ultima ? 'valoracion' : null
  // Qué crear: la primera red; tras un fallo, sus repasos (o puentes) y una red nueva
  const yaRepasada = (n: number) => lista.some((x) => x.rol !== 'nueva' && x.n === n)
  const crear: { nueva: boolean; repasosDe?: string; repasos?: RolRed[] } | null = derivada
    ? null
    : !ultima
      ? { nueva: true }
      : ultima.estado === 'descartado'
        ? { nueva: true }
        : ultima.estado === 'fallado'
          ? yaRepasada(ultima.n)
            ? { nueva: true }
            : { nueva: true, repasosDe: ultima.grupo, repasos: ultima.repaso === 'puente 1' ? ['puente 1', 'puente 2'] : [ultima.repaso!] }
          : null
  return { nuevas, derivada, actual, estadoActual, crear, siguienteN: (ultima?.n ?? 0) + 1 }
}
