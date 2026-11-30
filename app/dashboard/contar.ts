import type { Json } from '@/database.types'

// «Contar Objetos» en la tableta. Cada conjunto de estímulos es un escalón
// (conjuntos_estimulos_*.actividad_tablet): entre cuántos objetos y cómo se
// colocan. La pantalla muestra varios dibujos iguales del estímulo, el alumno
// cuenta en voz alta tocándolos y el terapeuta anota si lo hace.

export type Disposicion = 'fila' | 'desordenados'
export type ActividadContar = { tipo: 'contar'; min: number; max: number; disposicion: Disposicion }

export const MAX_OBJETOS = 10
export const NOMBRE_DISPOSICION: Record<Disposicion, string> = { fila: 'en fila', desordenados: 'desordenados' }

export function leerContar(valor: Json | null | undefined): ActividadContar | null {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return null
  const o = valor as Record<string, unknown>
  if (o.tipo !== 'contar') return null
  const acotar = (v: unknown, d: number) => (typeof v === 'number' ? Math.min(MAX_OBJETOS, Math.max(1, Math.round(v))) : d)
  const min = acotar(o.min, 1)
  const max = Math.max(min, acotar(o.max, 3))
  return { tipo: 'contar', min, max, disposicion: o.disposicion === 'desordenados' ? 'desordenados' : 'fila' }
}

export function describirContar(a: ActividadContar): string {
  const cuantos = a.min === a.max ? `${a.min} objeto${a.min === 1 ? '' : 's'}` : `de ${a.min} a ${a.max} objetos`
  return `${cuantos}, ${NOMBRE_DISPOSICION[a.disposicion]}`
}

// Cantidad de cada ensayo: al azar dentro del escalón, sin repetir la anterior
export function cantidadEnsayo(a: ActividadContar, anterior: number | null, azar = Math.random): number {
  const opciones = Array.from({ length: a.max - a.min + 1 }, (_, i) => a.min + i).filter((n) => n !== anterior || a.min === a.max)
  return opciones[Math.floor(azar() * opciones.length)]
}

// Posiciones (en % del área) sin solaparse: en fila, repartidas en una o dos
// filas; desordenados, en huecos al azar de una cuadrícula con un pequeño desvío
export function posiciones(n: number, disposicion: Disposicion, azar = Math.random): { x: number; y: number }[] {
  if (disposicion === 'fila') {
    const filas = n > 5 ? 2 : 1
    const porFila = Math.ceil(n / filas)
    return Array.from({ length: n }, (_, i) => {
      const fila = Math.floor(i / porFila)
      const enFila = Math.min(porFila, n - fila * porFila)
      return { x: ((i % porFila) + 0.5) * (100 / enFila), y: ((fila + 0.5) * 100) / filas }
    })
  }
  const columnas = 4
  const filas = 3
  const huecos = Array.from({ length: columnas * filas }, (_, i) => i)
  for (let i = huecos.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1))
    ;[huecos[i], huecos[j]] = [huecos[j], huecos[i]]
  }
  return huecos.slice(0, n).map((h) => ({
    x: ((h % columnas) + 0.5 + (azar() - 0.5) * 0.4) * (100 / columnas),
    y: (Math.floor(h / columnas) + 0.5 + (azar() - 0.5) * 0.4) * (100 / filas),
  }))
}
