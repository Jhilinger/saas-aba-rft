'use client'

import MiniaturaEstimulo from './miniatura-estimulo'
import { urlImagen, type ImagenesBanco } from './tomar-datos/rft/[programaId]/pantalla-tablet'
import { useTextos } from './textos/cliente'
import { esEstimuloDesconocido, nombreEstimulo } from './nombres-grupos'

// Vista de revisión de las clases RFT: cada grupo es una tabla con las
// clases en filas y las posiciones en columnas (A, B, C…), con la imagen o
// figura de cada estímulo. Se usa en el currículo y en el PEI.

type EstimuloTabla = { posicion: string | null; nombre: string; concepto_imagen: string | null; pantalla?: unknown }
export type ClaseTabla = { id: string; nombre: string; grupo: string; estimulos: EstimuloTabla[] }

const natural = (a: string, b: string) => a.localeCompare(b, 'es', { numeric: true })

export default function TablaGruposClases({
  clases,
  imagenes,
  titulos,
  orden,
}: {
  clases: ClaseTabla[]
  imagenes: ImagenesBanco
  // Nombre que ve el terapeuta de cada grupo (por defecto, el del grupo)
  titulos?: Record<string, string>
  // Orden de los grupos (por defecto, alfabético)
  orden?: string[]
}) {
  const t = useTextos()
  const grupos = [...new Set(clases.map((c) => c.grupo))].sort((a, b) =>
    orden ? (orden.indexOf(a) + 1 || 1e9) - (orden.indexOf(b) + 1 || 1e9) || natural(a, b) : natural(a, b)
  )
  const posiciones = [...new Set(clases.flatMap((c) => c.estimulos.map((e) => e.posicion).filter((p): p is string => !!p)))].sort()

  return (
    <div className="space-y-5">
      {grupos.map((g) => {
        // Columnas: las posiciones que tiene este grupo. Un grupo solo de A (los sets de la
        // clave) no tiene clases: es una lista de estímulos
        const posicionesGrupo = posiciones.filter((p) => clases.some((c) => c.grupo === g && c.estimulos.some((e) => e.posicion === p)))
        const soloEstimulos = posicionesGrupo.length === 1
        return (
        <div key={g} className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <p className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700">{titulos?.[g] ?? g}</p>
          <table className="w-full text-left text-xs">
            <thead className="text-slate-500">
              <tr>
                {!soloEstimulos && <th className="w-20 px-3 py-2 font-medium">{t.estimulosGrupo.clase}</th>}
                {posicionesGrupo.map((p) => (
                  <th key={p} className="px-3 py-2 font-medium">
                    {soloEstimulos ? t.estimulosGrupo.estimulos : p}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clases
                .filter((c) => c.grupo === g)
                .sort((a, b) => natural(a.nombre, b.nombre))
                .map((c) => (
                  <tr key={c.id}>
                    {!soloEstimulos && <td className="px-3 py-2 font-medium text-slate-700">{c.nombre}</td>}
                    {posicionesGrupo.map((p) => {
                      const e = c.estimulos.find((x) => x.posicion === p)
                      const foto = e ? urlImagen(imagenes, e.concepto_imagen, 'entrenamiento', 0) : null
                      return (
                        <td key={p} className="px-3 py-2 align-middle">
                          {e ? (
                            <span className="flex items-center gap-2">
                              {foto ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={foto} alt="" className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-contain" />
                              ) : (
                                <MiniaturaEstimulo pantalla={e.pantalla} imagenes={imagenes} />
                              )}
                              {!esEstimuloDesconocido(e.nombre) && <span className="text-slate-700">{nombreEstimulo(e.nombre)}</span>}
                            </span>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        )
      })}
    </div>
  )
}
