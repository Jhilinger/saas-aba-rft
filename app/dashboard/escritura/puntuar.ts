import { remuestrear, type Punto } from './trazos'

// Puntuación automática de un trazo (funciones puras). Correcto si el alumno
// recorre casi todo el modelo, casi toda su tinta queda dentro de la banda,
// empieza cerca del inicio, acaba cerca del final (no sigue de largo) y avanza
// en la dirección del modelo. Al copiar
// (sin el modelo debajo) se alinea primero lo dibujado con el modelo: cuenta
// la forma, no dónde lo haya hecho.

export const UMBRAL_RECORRIDO = 0.9
export const UMBRAL_DENTRO = 0.85
const UMBRAL_DIRECCION = 0.6

export type Puntuacion = {
  correcto: boolean
  recorrido: number // parte del modelo cubierta (0-1)
  dentro: number // parte de la tinta dentro de la banda (0-1)
  inicio: boolean
  final: boolean
  direccion: boolean
}

const distancia = (a: Punto, b: Punto) => Math.hypot(a[0] - b[0], a[1] - b[1])

function cercano(p: Punto, puntos: Punto[]): { d: number; i: number } {
  let d = Infinity
  let i = -1
  for (let k = 0; k < puntos.length; k++) {
    const dk = distancia(p, puntos[k])
    if (dk < d) {
      d = dk
      i = k
    }
  }
  return { d, i }
}

function caja(puntos: Punto[]) {
  const xs = puntos.map((p) => p[0])
  const ys = puntos.map((p) => p[1])
  const x0 = Math.min(...xs)
  const y0 = Math.min(...ys)
  const x1 = Math.max(...xs)
  const y1 = Math.max(...ys)
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, lado: Math.max(x1 - x0, y1 - y0, 1) }
}

// Lleva lo dibujado al tamaño y centro del modelo
export function alinear(dibujo: Punto[][], modelo: Punto[][]): Punto[][] {
  const a = caja(dibujo.flat())
  const b = caja(modelo.flat())
  const k = b.lado / a.lado
  return dibujo.map((t) => t.map(([x, y]) => [b.cx + (x - a.cx) * k, b.cy + (y - a.cy) * k] as Punto))
}

// ¿Avanza el trazo dibujado en el sentido del modelo? Se mira, paso a paso, si
// el punto más cercano del modelo va hacia delante (en un trazo cerrado, dando
// la vuelta)
function avanza(dibujo: Punto[], modelo: Punto[]): boolean {
  if (dibujo.length < 3 || modelo.length < 3) return true
  const cerrado = distancia(modelo[0], modelo[modelo.length - 1]) < distancia(modelo[0], modelo[Math.floor(modelo.length / 2)]) * 0.25
  const n = modelo.length
  const indices = dibujo.map((p) => cercano(p, modelo).i)
  let delante = 0
  let detras = 0
  for (let k = 1; k < indices.length; k++) {
    let paso = indices[k] - indices[k - 1]
    if (cerrado) {
      if (paso > n / 2) paso -= n
      if (paso < -n / 2) paso += n
    }
    if (paso > 0) delante++
    else if (paso < 0) detras++
  }
  return delante + detras === 0 || delante / (delante + detras) >= UMBRAL_DIRECCION
}

export function puntuar(modeloPx: Punto[][], dibujoPx: Punto[][], banda: number, copiar: boolean): Puntuacion {
  const trazos = dibujoPx.filter((t) => t.length > 0)
  if (!trazos.length) return { correcto: false, recorrido: 0, dentro: 0, inicio: false, final: false, direccion: false }
  const paso = Math.max(2, banda / 4)
  const modelo = modeloPx.map((t) => remuestrear(t, paso))
  const dibujo = (copiar ? alinear(trazos, modeloPx) : trazos).map((t) => remuestrear(t, paso))
  const todosModelo = modelo.flat()
  const todosDibujo = dibujo.flat()

  const recorrido = todosModelo.filter((p) => cercano(p, todosDibujo).d <= banda).length / todosModelo.length
  const dentro = todosDibujo.filter((p) => cercano(p, todosModelo).d <= banda).length / todosDibujo.length
  const inicio = distancia(dibujo[0][0], modelo[0][0]) <= banda * 2
  const ultimoModelo = modelo[modelo.length - 1]
  const ultimoDibujo = dibujo[dibujo.length - 1]
  const final = distancia(ultimoDibujo[ultimoDibujo.length - 1], ultimoModelo[ultimoModelo.length - 1]) <= banda * 2

  // Cada trazo dibujado se compara con el trazo del modelo al que más se acerca
  const direccion = dibujo.every((t) => {
    let mejor = modelo[0]
    let suma = Infinity
    for (const m of modelo) {
      const s = t.reduce((acc, p) => acc + cercano(p, m).d, 0)
      if (s < suma) {
        suma = s
        mejor = m
      }
    }
    return avanza(t, mejor)
  })

  return {
    correcto: recorrido >= UMBRAL_RECORRIDO && dentro >= UMBRAL_DENTRO && inicio && final && direccion,
    recorrido,
    dentro,
    inicio,
    final,
    direccion,
  }
}
