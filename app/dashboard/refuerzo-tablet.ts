// Refuerzo en la tableta (enseñanza): economía de fichas en la pantalla (una estrella por
// acierto y una pantalla de premio al acabar el bloque, cuando el alumno canjea las
// estrellas por el reforzador acordado con él) y un sonido breve en CADA acierto. Se
// guarda en el alumno (vale en cualquier tableta). En los tests no hay refuerzo
// diferencial: ni fichas ni sonido.
// Decidido con el usuario el 2026-12-03: sin elogio hablado en la tableta (monótono y
// molesto; el elogio lo da el terapeuta) y sin refuerzo intermitente (el alumno tiene que
// saber siempre cuándo responde bien).

export type PreferenciasRefuerzo = { fichas: boolean; sonido: boolean }

const POR_DEFECTO: PreferenciasRefuerzo = { fichas: true, sonido: true }

// Lo guardado en el alumno (columna refuerzo_tableta); null o incompleto = por defecto
export function leerRefuerzoAlumno(valor: unknown): PreferenciasRefuerzo {
  const v = (valor && typeof valor === 'object' ? valor : {}) as Partial<PreferenciasRefuerzo>
  return { fichas: v.fichas ?? POR_DEFECTO.fichas, sonido: v.sonido ?? POR_DEFECTO.sonido }
}

// Sonido de acierto: dos notas cortas ascendentes, generadas (sin archivo)
let contexto: AudioContext | null = null
export function sonarAcierto() {
  try {
    contexto ??= new AudioContext()
    if (contexto.state === 'suspended') void contexto.resume()
    const ahora = contexto.currentTime
    ;[880, 1320].forEach((frecuencia, i) => {
      const oscilador = contexto!.createOscillator()
      const volumen = contexto!.createGain()
      oscilador.type = 'sine'
      oscilador.frequency.value = frecuencia
      const inicio = ahora + i * 0.11
      volumen.gain.setValueAtTime(0.0001, inicio)
      volumen.gain.exponentialRampToValueAtTime(0.25, inicio + 0.02)
      volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.16)
      oscilador.connect(volumen).connect(contexto!.destination)
      oscilador.start(inicio)
      oscilador.stop(inicio + 0.18)
    })
  } catch {
    // Sin audio: no suena
  }
}
