// Refuerzo en la tableta (enseñanza): economía de fichas en la pantalla (una estrella por
// acierto y una pantalla de premio al acabar el bloque, cuando el alumno canjea las
// estrellas por el reforzador acordado con él) y un sonido breve en CADA acierto. Se
// recuerda en el dispositivo. En los tests no hay refuerzo diferencial: ni fichas ni sonido.
// Decidido con el usuario el 2026-12-03: sin elogio hablado en la tableta (monótono y
// molesto; el elogio lo da el terapeuta) y sin refuerzo intermitente (el alumno tiene que
// saber siempre cuándo responde bien).

export type PreferenciasRefuerzo = { fichas: boolean; sonido: boolean }

const CLAVE = 'abacontext:refuerzo'
const POR_DEFECTO: PreferenciasRefuerzo = { fichas: true, sonido: true }

export function leerRefuerzo(): PreferenciasRefuerzo {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as Partial<PreferenciasRefuerzo> | null
    return { fichas: guardado?.fichas ?? POR_DEFECTO.fichas, sonido: guardado?.sonido ?? POR_DEFECTO.sonido }
  } catch {
    return POR_DEFECTO
  }
}

export function guardarRefuerzo(preferencias: PreferenciasRefuerzo) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(preferencias))
  } catch {
    // Sin almacenamiento: se usan las de por defecto
  }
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
