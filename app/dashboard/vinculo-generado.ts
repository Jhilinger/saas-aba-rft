// Fase «Vincular mutuamente» de los programas por marco, con grupos que genera la app.
// Para el terapeuta es un solo paso con estados: Valoración de prerrequisitos → Aprendiendo
// A–B → Test de vinculación mutua → Test de transformación de funciones → Aprendido.
// Por dentro:
//   «Vínculo NN · nuevo»: 3 conocidos que contrastan (apetitivo, aversivo, neutro) y un
//     símbolo arbitrario para cada uno. Pasos: valoración (elección entre los conocidos),
//     enseñar A–B, test B–A y test de transformación (elección entre los símbolos).
//   Si un test no se supera a la primera, ese grupo se enseña con retroalimentación y se
//   empieza un grupo nuevo (Luciano et al., 2009: entrenar y volver a probar con un set
//   nuevo). Si falla el test mutuo, «Vínculo NN · repaso» enseña B→A; si falla el de
//   transformación, «Vínculo NN · funciones» enseña las funciones (las preguntas «¿cuál…?»
//   con los símbolos, esperando lo que eligió el niño en la valoración del grupo).
//   La fase está derivada cuando un grupo supera a la primera los dos tests.
//   La valoración no se corrige: si el niño no responde de forma consistente (ver
//   valoracionConsistente), el grupo se descarta y se valora uno nuevo, sin repaso. Se
//   marca con la fila de dominio A→A no dominada y via_entrenamiento = true.

import type { Textos } from './textos'

export type RolVinculo = 'nuevo' | 'repaso' | 'funciones'

export function nombreVinculo(n: number, rol: RolVinculo) {
  return `Vínculo ${String(n).padStart(2, '0')} · ${rol}`
}

export function leerVinculo(grupo: string): { n: number; rol: RolVinculo } | null {
  const m = /^Vínculo (\d+) · (nuevo|repaso|funciones)$/.exec(grupo)
  return m ? { n: Number(m[1]), rol: m[2] as RolVinculo } : null
}

export const esGrupoVinculo = (grupo: string) => leerVinculo(grupo) !== null

// Grupo cuya valoración vale para este (el repaso de funciones usa la de su grupo nuevo)
export function grupoDeValoracion(grupo: string) {
  const v = leerVinculo(grupo)
  return v && v.rol !== 'nuevo' ? nombreVinculo(v.n, 'nuevo') : grupo
}

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null }

export type EstadoGrupoVinculo = 'valoracion' | 'aprendiendo' | 'test_mutuo' | 'test_transformacion' | 'superado' | 'fallado' | 'descartado'

// Nombre de cada estado, en el idioma de la clínica
export const nombresEstadoVinculo = (t: Textos): Record<EstadoGrupoVinculo, string> => {
  const E = t.hojaDeRuta.estados
  return {
    valoracion: E.valoracion,
    aprendiendo: E.aprendiendoAB,
    test_mutuo: E.testMutuo,
    test_transformacion: E.testTransformacion,
    superado: E.superado,
    fallado: E.fallado,
    descartado: E.valoracion,
  }
}

// Estado de un grupo «nuevo» según su dominio
function estadoGrupo(g: string, dominio: Dominio[]): EstadoGrupoVinculo {
  const fila = (fase: string, o: string, d: string) =>
    dominio.find((x) => x.grupo === g && x.fase === fase && x.posicion_origen === o && x.posicion_destino === d)
  const test = (fase: string, o: string, d: string) => {
    const f = fila(fase, o, d)
    return !f ? 'pendiente' : f.dominado && !f.via_entrenamiento ? 'superado' : 'fallado'
  }
  const valoracion = fila('entrenamiento', 'A', 'A')
  if (valoracion && !valoracion.dominado && valoracion.via_entrenamiento) return 'descartado'
  if (!valoracion?.dominado) return 'valoracion'
  if (!fila('entrenamiento', 'A', 'B')?.dominado) return 'aprendiendo'
  const mutuo = test('test_mutuo', 'B', 'A')
  if (mutuo === 'pendiente') return 'test_mutuo'
  if (mutuo === 'fallado') return 'fallado'
  const tf = test('transformacion_funciones', 'A', 'B')
  if (tf === 'pendiente') return 'test_transformacion'
  return tf === 'superado' ? 'superado' : 'fallado'
}

// Qué test falló en un grupo «nuevo» fallado: el mutuo o el de transformación
function fallo(g: string, dominio: Dominio[]): 'repaso' | 'funciones' {
  const mutuo = dominio.find((x) => x.grupo === g && x.fase === 'test_mutuo' && x.posicion_origen === 'B' && x.posicion_destino === 'A')
  return mutuo && mutuo.dominado && !mutuo.via_entrenamiento ? 'funciones' : 'repaso'
}

export function estadoVinculo(grupos: string[], dominio: Dominio[]) {
  const lista = [...new Set(grupos)]
    .flatMap((g) => {
      const v = leerVinculo(g)
      return v ? [{ grupo: g, ...v }] : []
    })
    .sort((a, b) => a.n - b.n || (a.rol !== 'nuevo' ? -1 : 1))
  const nuevos = lista.filter((x) => x.rol === 'nuevo').map((x) => ({ ...x, estado: estadoGrupo(x.grupo, dominio) }))
  const aprendida = nuevos.some((x) => x.estado === 'superado')
  // El repaso enseña B→A; el de funciones, las preguntas con los símbolos (A→B)
  const repasoHecho = (g: string) => {
    const [o, d] = leerVinculo(g)?.rol === 'funciones' ? ['A', 'B'] : ['B', 'A']
    return dominio.some((x) => x.grupo === g && x.fase === 'entrenamiento' && x.posicion_origen === o && x.posicion_destino === d && x.dominado)
  }
  // Lo que toca: un repaso pendiente, o el último grupo nuevo sin terminar
  const repasoPendiente = lista.find((x) => x.rol !== 'nuevo' && !repasoHecho(x.grupo))
  const ultimo = nuevos.at(-1)
  const abierto = !!ultimo && ultimo.estado !== 'fallado' && ultimo.estado !== 'descartado'
  const actual = aprendida ? null : repasoPendiente?.grupo ?? (abierto ? ultimo!.grupo : null)
  const estadoActual: EstadoGrupoVinculo | null = aprendida ? 'superado' : repasoPendiente ? 'fallado' : abierto ? ultimo!.estado : ultimo ? 'valoracion' : null
  // Qué crear: el primer grupo; tras un fallo, su repaso (de B→A o de funciones) y un grupo nuevo
  const crear: { nuevo: boolean; repasoDe?: string; rolRepaso?: RolVinculo } | null = aprendida
    ? null
    : !ultimo
      ? { nuevo: true }
      : ultimo.estado === 'descartado'
        ? { nuevo: true }
        : ultimo.estado === 'fallado'
        ? lista.some((x) => x.rol !== 'nuevo' && x.n === ultimo.n)
          ? { nuevo: true }
          : { nuevo: true, repasoDe: ultimo.grupo, rolRepaso: fallo(ultimo.grupo, dominio) }
        : null
  return { nuevos, aprendida, actual, estadoActual, crear, siguienteN: (ultimo?.n ?? 0) + 1 }
}
