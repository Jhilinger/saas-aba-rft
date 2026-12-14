'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '../../../../ui'
import { useToast } from '../../../../providers/toast-provider'
import { ampliarNaming } from './actions'
import { CATEGORIA_PROPIOS, TAMANOS_LOTE, type OpcionesAmpliacion } from '../../../naming-generado'
import { useTextos } from '../../../textos/cliente'

// Ampliar vocabulario (usuario, 2026-12-14): superado el naming, el terapeuta elige qué
// categorías, cuántos nombres a la vez y la prueba; debajo, el vocabulario por categoría.
export type CategoriaVocabulario = { id: string; nombre: string; aprendidas: number; conocidas: number; total: number; sinUsar: number }

export default function AmpliarVocabulario({
  programaAlumnoId,
  categorias,
  opciones,
  conCategorias,
}: {
  programaAlumnoId: string
  categorias: CategoriaVocabulario[]
  opciones: OpcionesAmpliacion
  // «Aprender a Nombrar»: banco con categorías; los demás programas, una sola
  conCategorias: boolean
}) {
  const t = useTextos()
  const V = t.naming.vocabulario
  const router = useRouter()
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const validas = new Set(categorias.map((c) => c.id))
  const [elegidas, setElegidas] = useState<string[]>(opciones.categorias.filter((c) => validas.has(c)))
  const [tamano, setTamano] = useState(opciones.tamano)
  const [soloOyente, setSoloOyente] = useState(opciones.soloOyente)

  const nombre = (c: CategoriaVocabulario) => (c.id === CATEGORIA_PROPIOS ? V.propios : c.nombre || V.estaCategoria)
  const quedan = categorias.filter((c) => !elegidas.length || elegidas.includes(c.id)).reduce((n, c) => n + c.sinUsar, 0)
  const alternar = (id: string) => setElegidas((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))
  const chip = (activa: boolean) =>
    `rounded-full border px-3 py-1 text-sm ${activa ? 'border-indigo-500 bg-indigo-50 font-semibold text-indigo-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'} disabled:opacity-40`

  const preparar = () =>
    startTransition(async () => {
      const r = await ampliarNaming(programaAlumnoId, { categorias: elegidas, tamano, soloOyente })
      if (r.error) toast(r.error, 'error')
      else router.refresh()
    })

  const conVocabulario = categorias.filter((c) => c.aprendidas || c.conocidas)

  return (
    <div className="space-y-5">
      <div>
        <p className="text-lg font-semibold text-slate-800">{V.titulo}</p>
        <p className="text-sm text-slate-600">{V.ayuda}</p>
      </div>

      {conCategorias && (
        <fieldset>
          <legend className="text-sm font-medium text-slate-700">{V.que}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" aria-pressed={!elegidas.length} className={chip(!elegidas.length)} onClick={() => setElegidas([])}>
              {V.variado}
            </button>
            {categorias.map((c) => (
              <button key={c.id} type="button" aria-pressed={elegidas.includes(c.id)} disabled={!c.sinUsar} className={chip(elegidas.includes(c.id))} onClick={() => alternar(c.id)}>
                {nombre(c)} <span className="text-xs font-normal text-slate-500">{c.sinUsar}</span>
              </button>
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-500">{V.queAyuda}</p>
        </fieldset>
      )}

      <div className="flex flex-wrap gap-6">
        <fieldset>
          <legend className="text-sm font-medium text-slate-700">{V.cuantos}</legend>
          <div className="mt-2 flex gap-2">
            {TAMANOS_LOTE.map((n) => (
              <button key={n} type="button" aria-pressed={tamano === n} className={chip(tamano === n)} onClick={() => setTamano(n)}>
                {n}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-sm font-medium text-slate-700">{V.prueba}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" aria-pressed={!soloOyente} className={chip(!soloOyente)} onClick={() => setSoloOyente(false)}>
              {V.ambas}
            </button>
            <button type="button" aria-pressed={soloOyente} className={chip(soloOyente)} onClick={() => setSoloOyente(true)}>
              {V.soloOyente}
            </button>
          </div>
        </fieldset>
      </div>
      {tamano === 10 && <p className="text-xs text-slate-500">{V.loteGrande}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={preparar} disabled={pendiente || quedan < 3}>
          {pendiente ? t.naming.ampliando : V.preparar}
        </Button>
        <span className="text-sm text-slate-600">{quedan < 3 ? t.naming.sinMasEstimulos : V.quedan(Math.min(quedan, tamano), quedan)}</span>
      </div>

      {conVocabulario.length > 0 && (
        <details className="rounded-lg border border-slate-200 p-3">
          <summary className="cursor-pointer text-sm font-medium text-slate-700">{V.registro(conVocabulario.reduce((n, c) => n + c.aprendidas, 0))}</summary>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-1 pr-3 font-semibold">{V.categoria}</th>
                  <th className="py-1 pr-3 text-right font-semibold">{V.aprendidos}</th>
                  <th className="py-1 pr-3 text-right font-semibold">{V.conocidos}</th>
                  <th className="py-1 text-right font-semibold">{V.enBanco}</th>
                </tr>
              </thead>
              <tbody>
                {conVocabulario.map((c) => (
                  <tr key={c.id} className="border-t border-slate-100">
                    <td className="py-1.5 pr-3">{nombre(c)}</td>
                    <td className="py-1.5 pr-3 text-right tabular-nums">{c.aprendidas}</td>
                    <td className="py-1.5 pr-3 text-right tabular-nums">{c.conocidas}</td>
                    <td className="py-1.5 text-right tabular-nums">{c.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </div>
  )
}
