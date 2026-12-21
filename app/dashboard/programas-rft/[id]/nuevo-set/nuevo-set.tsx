'use client'

import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '../../../../providers/toast-provider'
import { useTextos } from '../../../textos/cliente'
import { Miniatura } from '../../../naming-imagenes'
import { MAX_SET, MIN_SET, VERSIONES } from '../../../naming-sets'
import type { ItemBanco } from '../../../naming-sets-servidor'
import { crearSet } from '../sets-actions'
import SubirItem from './subir-item'

const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// Elegir los ítems del set: se pulsan en el banco (de 3 a 10) y la app crea el set y lo empieza
export default function NuevoSet({ programaAlumnoId, alumno, items, numero }: { programaAlumnoId: string; alumno: string; items: ItemBanco[]; numero: number }) {
  const T = useTextos().setsNaming
  const router = useRouter()
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [elegidos, setElegidos] = useState<string[]>([])
  const [buscar, setBuscar] = useState('')
  // Subir un ítem nuevo (null) o completar las versiones de uno (su clave)
  const [subiendo, setSubiendo] = useState<{ item: ItemBanco | null } | null>(null)

  const visibles = useMemo(() => {
    const b = normalizar(buscar.trim())
    const orden = { libre: 0, conocido: 1, enCurso: 2, aprendido: 3 }
    return items
      .filter((i) => !b || normalizar(i.palabra).includes(b))
      .sort((x, y) => orden[x.estado] - orden[y.estado] || Number(y.versiones >= VERSIONES) - Number(x.versiones >= VERSIONES) || x.palabra.localeCompare(y.palabra, 'es'))
  }, [items, buscar])

  const elegible = (i: ItemBanco) => i.versiones >= VERSIONES && (i.estado === 'libre' || i.estado === 'conocido')
  const alternar = (i: ItemBanco) => {
    if (!elegible(i)) return
    setElegidos((l) => (l.includes(i.clave) ? l.filter((c) => c !== i.clave) : l.length >= MAX_SET ? l : [...l, i.clave]))
  }
  const n = elegidos.length
  const crear = () =>
    startTransition(async () => {
      const r = await crearSet(programaAlumnoId, elegidos)
      if (r.error || !r.grupo) {
        toast(r.error ?? T.noSePudo, 'error')
        return
      }
      router.push(`/dashboard/tomar-datos/rft/${programaAlumnoId}?grupo=${encodeURIComponent(r.grupo)}`)
    })

  return (
    <div className="flex flex-col gap-5 lg:flex-row">
      <div className="min-w-0 flex-1 space-y-3">
        <h1 className="text-2xl font-bold text-slate-800">{T.tituloNuevo}</h1>
        <p className="text-sm text-slate-600">{T.ayudaNuevo}</p>
        <div className="flex gap-2">
          <input
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
            placeholder={T.buscar}
            aria-label={T.buscar}
            className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <button type="button" onClick={() => setSubiendo({ item: null })} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            {T.subirItem}
          </button>
        </div>
        {!items.length && <p className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-600">{T.sinItems}</p>}
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {visibles.map((i) => {
            const elegido = elegidos.includes(i.clave)
            const faltan = VERSIONES - i.versiones
            const bloqueado = i.estado === 'enCurso' || i.estado === 'aprendido'
            // Solo se completan las fotos propias (del centro o del alumno), no las de la biblioteca
            const completable = faltan > 0 && !!i.concepto_imagen?.startsWith('propias/')
            return (
              <li key={i.clave}>
                <button
                  type="button"
                  aria-pressed={elegido}
                  disabled={bloqueado || (faltan > 0 && !completable)}
                  onClick={() => (faltan > 0 ? setSubiendo({ item: i }) : alternar(i))}
                  className={`flex w-full flex-col items-center gap-1.5 rounded-xl border-2 p-2 text-center transition ${
                    elegido ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 bg-white hover:border-indigo-300'
                  } ${bloqueado ? 'opacity-45' : ''}`}
                >
                  <span className="grid grid-cols-2 gap-1">
                    {[1, 2, 3, 4].map((v) => (
                      <span key={v} className={`flex h-10 w-10 items-center justify-center overflow-hidden rounded-md ${v === 4 ? 'ring-1 ring-amber-300' : ''} bg-slate-50`}>
                        {i.pantalla && !i.concepto_imagen ? (
                          <Miniatura url={null} pantalla={i.pantalla} lado="2.2rem" />
                        ) : i.urls[String(v)] ? (
                          <Miniatura url={i.urls[String(v)]} lado="2.5rem" />
                        ) : (
                          <span className="text-sm font-bold text-amber-600">+</span>
                        )}
                      </span>
                    ))}
                  </span>
                  <span className="text-sm font-semibold text-slate-800">{i.palabra}</span>
                  <span className={`text-[11px] ${faltan > 0 ? 'font-semibold text-amber-700' : 'text-slate-500'}`}>
                    {faltan > 0 ? (completable ? `${T.faltan(faltan)} · ${T.completar}` : T.faltan(faltan)) : bloqueado || i.estado === 'conocido' ? T.estado[i.estado] : T.origen[i.origen]}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <aside className="h-fit space-y-3 rounded-2xl border border-slate-200 bg-white p-4 lg:sticky lg:top-4 lg:mt-12 lg:w-72">
        <p className="font-bold text-slate-800">
          {T.set(numero)} · {T.elegidos(n)}
        </p>
        {n === 0 ? (
          <p className="text-sm text-slate-500">{T.nada}</p>
        ) : (
          <ol className="space-y-1.5">
            {elegidos.map((c) => {
              // Recién subido: aparece al refrescar el banco
              const i = items.find((x) => x.clave === c)
              if (!i) return null
              return (
                <li key={c} className="flex items-center gap-2 text-sm text-slate-700">
                  <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-md bg-slate-50">
                    <Miniatura url={i.urls['1'] ?? null} pantalla={i.concepto_imagen ? null : i.pantalla} lado="1.8rem" />
                  </span>
                  <span className="flex-1">{i.palabra}</span>
                  <button type="button" aria-label={`${T.borrar} ${i.palabra}`} className="text-slate-400 hover:text-rose-600" onClick={() => alternar(i)}>
                    ✕
                  </button>
                </li>
              )
            })}
          </ol>
        )}
        <p className="text-xs text-slate-500">{n < MIN_SET ? T.alMenos(MIN_SET) : n >= MAX_SET ? T.maximo(MAX_SET) : T.puedeMas(MAX_SET - n)}</p>
        <button
          type="button"
          disabled={n < MIN_SET || pendiente}
          onClick={crear}
          className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:bg-slate-300"
        >
          {pendiente ? T.creando : T.crear}
        </button>
        <p className="text-xs text-slate-500">{T.laApp}</p>
      </aside>

      {subiendo && (
        <SubirItem
          key={subiendo.item?.clave ?? 'nuevo'}
          programaAlumnoId={programaAlumnoId}
          alumno={alumno}
          item={subiendo.item}
          onCerrar={() => setSubiendo(null)}
          onListo={(clave) => {
            setSubiendo(null)
            // El ítem nuevo (o completado) queda elegido
            setElegidos((l) => (l.includes(clave) || l.length >= MAX_SET ? l : [...l, clave]))
            router.refresh()
          }}
        />
      )}
    </div>
  )
}
