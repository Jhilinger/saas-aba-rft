// Fase «Vincular mutuamente» de los programas por marco, con grupos que genera la app.
// Para el terapeuta es un solo paso con estados: Valoración de prerrequisitos → Aprendiendo
// A–B → Test de vinculación mutua → Test de transformación de funciones → Aprendido.
// Por dentro:
//   «Vínculo NN · nuevo»: 3 conocidos que contrastan (apetitivo, aversivo, neutro) y un
//     símbolo arbitrario para cada uno. Pasos: valoración (elección entre los conocidos),
//     enseñar A–B, test B–A y test de transformación (elección entre los símbolos).
//   Si un test no se supera a la primera, ese grupo se enseña con retroalimentación
//   («Vínculo NN · repaso», mismos estímulos) y se empieza un grupo nuevo (Luciano et al.,
//   2009: entrenar y volver a probar con un set nuevo).
//   La fase está derivada cuando un grupo supera a la primera los dos tests.
//   La valoración no se corrige: si el niño no responde de forma consistente (ver
//   valoracionConsistente), el grupo se descarta y se valora uno nuevo, sin repaso. Se
//   marca con la fila de dominio A→A no dominada y via_entrenamiento = true.

export type RolVinculo = 'nuevo' | 'repaso'

export function nombreVinculo(n: number, rol: RolVinculo) {
  return `Vínculo ${String(n).padStart(2, '0')} · ${rol}`
}

export function leerVinculo(grupo: string): { n: number; rol: RolVinculo } | null {
  const m = /^Vínculo (\d+) · (nuevo|repaso)$/.exec(grupo)
  return m ? { n: Number(m[1]), rol: m[2] as RolVinculo } : null
}

export const esGrupoVinculo = (grupo: string) => leerVinculo(grupo) !== null

type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; via_entrenamiento?: boolean | null }

export type EstadoGrupoVinculo = 'valoracion' | 'aprendiendo' | 'test_mutuo' | 'test_transformacion' | 'superado' | 'fallado' | 'descartado'

export const NOMBRE_ESTADO_VINCULO: Record<EstadoGrupoVinculo, string> = {
  valoracion: 'Valoración de prerrequisitos',
  aprendiendo: 'Aprendiendo A–B',
  test_mutuo: 'Test de vinculación mutua',
  test_transformacion: 'Test de transformación de funciones',
  superado: 'Derivado',
  fallado: 'Enseñando con retroalimentación',
  descartado: 'Valoración de prerrequisitos',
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

export function estadoVinculo(grupos: string[], dominio: Dominio[]) {
  const lista = [...new Set(grupos)]
    .flatMap((g) => {
      const v = leerVinculo(g)
      return v ? [{ grupo: g, ...v }] : []
    })
    .sort((a, b) => a.n - b.n || (a.rol === 'repaso' ? -1 : 1))
  const nuevos = lista.filter((x) => x.rol === 'nuevo').map((x) => ({ ...x, estado: estadoGrupo(x.grupo, dominio) }))
  const aprendida = nuevos.some((x) => x.estado === 'superado')
  const repasoHecho = (g: string) => dominio.some((d) => d.grupo === g && d.fase === 'entrenamiento' && d.posicion_origen === 'B' && d.posicion_destino === 'A' && d.dominado)
  // Lo que toca: un repaso pendiente, o el último grupo nuevo sin terminar
  const repasoPendiente = lista.find((x) => x.rol === 'repaso' && !repasoHecho(x.grupo))
  const ultimo = nuevos.at(-1)
  const abierto = !!ultimo && ultimo.estado !== 'fallado' && ultimo.estado !== 'descartado'
  const actual = aprendida ? null : repasoPendiente?.grupo ?? (abierto ? ultimo!.grupo : null)
  const estadoActual: EstadoGrupoVinculo | null = aprendida ? 'superado' : repasoPendiente ? 'fallado' : abierto ? ultimo!.estado : ultimo ? 'valoracion' : null
  // Qué crear: el primer grupo; tras un fallo, su repaso y un grupo nuevo
  const crear: { nuevo: boolean; repasoDe?: string } | null = aprendida
    ? null
    : !ultimo
      ? { nuevo: true }
      : ultimo.estado === 'descartado'
        ? { nuevo: true }
        : ultimo.estado === 'fallado'
        ? { nuevo: true, repasoDe: lista.some((x) => x.rol === 'repaso' && x.n === ultimo.n) ? undefined : ultimo.grupo }
        : null
  return { nuevos, aprendida, actual, estadoActual, crear, siguienteN: (ultimo?.n ?? 0) + 1 }
}
