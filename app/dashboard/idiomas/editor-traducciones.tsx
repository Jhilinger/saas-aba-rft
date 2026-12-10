'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../ui'
import { useToast } from '../../providers/toast-provider'
import { useTextos } from '../textos/cliente'
import { guardarTraduccion, marcarProgramaRevisado, traducirAutomaticamente } from './actions'
import type { EstadoTexto, ItemRevision, SeccionRevision } from './datos'

const COLOR_ESTADO: Record<EstadoTexto, string> = {
  falta: 'bg-slate-100 text-slate-600',
  automatica: 'bg-amber-50 text-amber-800',
  revisada: 'bg-emerald-50 text-emerald-800',
  desactualizada: 'bg-rose-50 text-rose-700',
}

const clave = (i: ItemRevision) => `${i.tabla}|${i.filaId}|${i.campo}`

function Fila({ item, idioma, alGuardar }: { item: ItemRevision; idioma: string; alGuardar: (i: ItemRevision, texto: string) => void }) {
  const t = useTextos()
  const T = t.idiomas
  const [texto, setTexto] = useState(item.traduccion ?? '')
  const [guardando, iniciar] = useTransition()
  const toast = useToast()
  const cambiado = texto.trim() !== (item.traduccion ?? '').trim()
  const largo = item.castellano.length > 70
  const guardar = () =>
    iniciar(async () => {
      const r = await guardarTraduccion({ tabla: item.tabla, filaId: item.filaId, campo: item.campo, idioma, texto, original: item.castellano })
      if (r.error) toast(r.error, 'error')
      else alGuardar(item, texto.trim())
    })
  const puedeConfirmar = !cambiado && !!texto.trim() && (item.estado === 'automatica' || item.estado === 'desactualizada')

  return (
    <li className="grid gap-2 px-4 py-3 sm:grid-cols-2 sm:gap-4">
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{item.etiqueta}</p>
        <p className="mt-0.5 whitespace-pre-wrap break-words text-sm text-slate-700">{item.castellano}</p>
      </div>
      <div className="min-w-0 space-y-1.5">
        {largo ? (
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            rows={Math.min(8, Math.ceil(item.castellano.length / 60) + 1)}
            aria-label={`${T.traduccion}: ${item.castellano.slice(0, 60)}`}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        ) : (
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && cambiado && guardar()}
            aria-label={`${T.traduccion}: ${item.castellano.slice(0, 60)}`}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        )}
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${COLOR_ESTADO[item.estado]}`}>{T.estados[item.estado]}</span>
          {cambiado && (
            <Button onClick={guardar} disabled={guardando} className="px-3 py-1 text-xs">
              {T.guardar}
            </Button>
          )}
          {puedeConfirmar && (
            <Button variant="secondary" onClick={guardar} disabled={guardando} className="px-3 py-1 text-xs">
              ✓ {T.confirmar}
            </Button>
          )}
        </div>
      </div>
    </li>
  )
}

export default function EditorTraducciones({
  destino,
  idioma,
  secciones: inicial,
  revisado,
  conRevision,
}: {
  // Id del programa o «generales»
  destino: string
  idioma: string
  secciones: SeccionRevision[]
  revisado: boolean
  // Los programas se dan por revisados; los nombres generales no
  conRevision: boolean
}) {
  const t = useTextos()
  const T = t.idiomas
  const router = useRouter()
  const toast = useToast()
  const [secciones, setSecciones] = useState(inicial)
  const [ocupado, iniciar] = useTransition()
  const items = secciones.flatMap((s) => s.items)
  const faltan = items.filter((i) => i.estado === 'falta' || i.estado === 'desactualizada').length

  const alGuardar = (item: ItemRevision, texto: string) =>
    setSecciones((ss) =>
      ss.map((s) => ({
        ...s,
        items: s.items.map((i) => (clave(i) === clave(item) ? { ...i, traduccion: texto || null, estado: texto ? 'revisada' : 'falta' } : i)),
      }))
    )

  const traducir = () =>
    iniciar(async () => {
      const r = await traducirAutomaticamente(destino, idioma)
      if (r.error) return toast(r.error, 'error')
      toast(r.traducidos ? T.traducidosAuto(r.traducidos) : T.nadaQueTraducir, 'exito')
      router.refresh()
    })
  const revisar = (valor: boolean) =>
    iniciar(async () => {
      const r = await marcarProgramaRevisado(destino, idioma, valor)
      if (r.error) return toast(r.error, 'error')
      router.refresh()
    })

  return (
    <div className="space-y-4">
      <Panel className="flex flex-wrap items-center gap-3 p-4">
        <p className="text-sm text-slate-600">
          {T.progreso(items.filter((i) => i.estado === 'automatica' || i.estado === 'revisada').length, items.length)}
          {faltan > 0 && <span className="ml-2 text-amber-700">{T.faltanTextos(faltan)}</span>}
        </p>
        <div className="ml-auto flex flex-wrap gap-2">
          {faltan > 0 && (
            <Button variant="secondary" onClick={traducir} disabled={ocupado} className="px-3 py-1.5 text-xs">
              {ocupado ? T.traduciendo : T.traducirAuto}
            </Button>
          )}
          {conRevision &&
            (revisado ? (
              <>
                <span className="self-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">✓ {T.programaRevisado}</span>
                <Button variant="secondary" onClick={() => revisar(false)} disabled={ocupado} className="px-3 py-1.5 text-xs">
                  {T.quitarRevisado}
                </Button>
              </>
            ) : (
              <Button onClick={() => revisar(true)} disabled={ocupado || faltan > 0} title={faltan > 0 ? T.faltanTextos(faltan) : T.revisadoAviso} className="px-3 py-1.5 text-xs">
                {T.marcarRevisado}
              </Button>
            ))}
        </div>
      </Panel>

      {secciones.map((s, n) => (
        <details key={s.clave} open={n === 0} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-slate-700">
            {s.titulo}
            <span className="ml-2 text-xs font-normal text-slate-400">
              {T.progreso(s.items.filter((i) => i.estado === 'automatica' || i.estado === 'revisada').length, s.items.length)}
            </span>
          </summary>
          <div className="hidden border-t border-slate-100 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:grid sm:grid-cols-2 sm:gap-4">
            <span>{T.castellano}</span>
            <span>{T.traduccion}</span>
          </div>
          <ul className="divide-y divide-slate-100 border-t border-slate-100">
            {s.items.map((i) => (
              <Fila key={`${clave(i)}|${i.traduccion ?? ''}`} item={i} idioma={idioma} alGuardar={alGuardar} />
            ))}
          </ul>
        </details>
      ))}
    </div>
  )
}
