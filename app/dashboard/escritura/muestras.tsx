import { plantillaDeConcepto } from './trazos'
import type { TrazoGuardado } from './actividad'

// Muestras de escritura de un programa: para cada trazo, lo primero y lo
// último que escribió el alumno en la tableta, sobre el modelo en gris claro.
// Los puntos están en centésimas de la altura del modelo, relativos a su caja.

export type Muestra = { trazo: TrazoGuardado; fecha: string; correcto: boolean }

function Dibujo({ trazo, correcto }: { trazo: TrazoGuardado; correcto: boolean }) {
  const plantilla = plantillaDeConcepto(trazo.k)
  const modelo = plantilla?.trazos.map((t) => t.map(([x, y]) => [x * 100, y * 100])) ?? []
  const lineas = trazo.s.map((t) => Array.from({ length: Math.floor(t.length / 2) }, (_, i) => [t[i * 2], t[i * 2 + 1]]))
  const todos = [...modelo.flat(), ...lineas.flat()]
  if (!todos.length) return null
  const xs = todos.map((p) => p[0])
  const ys = todos.map((p) => p[1])
  const m = 12
  const x0 = Math.min(...xs) - m
  const y0 = Math.min(...ys) - m
  const w = Math.max(...xs) - x0 + m
  const h = Math.max(...ys) - y0 + m
  const ruta = (t: number[][]) => t.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')
  return (
    <svg viewBox={`${x0} ${y0} ${w} ${h}`} className="h-20 w-full" aria-hidden>
      {trazo.p <= 3 && modelo.map((t, i) => <path key={`m${i}`} d={ruta(t)} fill="none" stroke="#dbe4e6" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />)}
      {lineas.map((t, i) => (
        <path key={i} d={ruta(t)} fill="none" stroke={correcto ? '#0F4C5C' : '#E07A5F'} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  )
}

export default function MuestrasEscritura({ muestras, nombres }: { muestras: Muestra[]; nombres: Record<string, string> }) {
  const porTrazo = new Map<string, Muestra[]>()
  for (const m of [...muestras].sort((a, b) => a.fecha.localeCompare(b.fecha))) porTrazo.set(m.trazo.k, [...(porTrazo.get(m.trazo.k) ?? []), m])
  if (!porTrazo.size) return <p className="text-sm text-slate-500">Todavía no hay nada escrito en la tableta.</p>
  const fecha = (f: string) => new Date(f).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {[...porTrazo.entries()].map(([k, lista]) => {
        const primera = lista[0]
        const ultima = lista[lista.length - 1]
        return (
          <div key={k} className="rounded-lg border border-slate-200 p-2">
            <p className="mb-1 text-xs font-medium text-slate-700">{nombres[k] ?? k}</p>
            <div className="grid grid-cols-2 gap-2">
              {[primera, ultima].map((m, i) => (
                <div key={i} className="min-w-0">
                  <Dibujo trazo={m.trazo} correcto={m.correcto} />
                  <p className="text-center text-[11px] text-slate-500">
                    {i === 0 ? 'Primera' : 'Última'} · {fecha(m.fecha)} · paso {m.trazo.p}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
