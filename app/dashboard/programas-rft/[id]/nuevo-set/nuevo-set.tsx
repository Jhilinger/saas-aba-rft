'use client'

import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '../../../../providers/toast-provider'
import { useTextos } from '../../../textos/cliente'
import { Miniatura } from '../../../naming-imagenes'
import { MAX_SET, MIN_SET, VERSIONES } from '../../../naming-sets'
import type { ItemBanco, ItemOculto } from '../../../naming-sets-servidor'
import { crearSet } from '../sets-actions'
import { ocultarImagenApp, quitarBancoCentro } from '../banco-centro-actions'
import SubirItem from './subir-item'
import TraerItems from './traer-items'

const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// Elegir los ítems del set: se pulsan en el banco (de 3 a 10) y la app crea el set y lo empieza.
// Aquí también se cuida el banco del centro (usuario, 2026-12-22): cada terapeuta edita y quita los
// ítems que subió; quien diseña, todos, y además oculta (o vuelve a mostrar) imágenes de la app
export default function NuevoSet({
  programaAlumnoId,
  alumno,
  items,
  numero,
  disena,
  usuarioId,
  ocultas,
}: {
  programaAlumnoId: string
  alumno: string
  items: ItemBanco[]
  numero: number
  disena: boolean
  usuarioId: string
  ocultas: ItemOculto[]
}) {
  const T = useTextos().setsNaming
  const router = useRouter()
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [elegidos, setElegidos] = useState<string[]>([])
  const [buscar, setBuscar] = useState('')
  // Subir un ítem nuevo (null) o completar las versiones de uno (su clave)
  const [subiendo, setSubiendo] = useState<{ item: ItemBanco | null; editar?: boolean } | null>(null)
  // Menú de opciones abierto (clave del ítem) y si está confirmando quitarlo
  const [trayendo, setTrayendo] = useState(false)
  const TC = useTextos().categoriasNaming
  const [menu, setMenu] = useState<{ clave: string; quitar: boolean } | null>(null)
  const gestionable = (i: ItemBanco) => (i.origen === 'centro' && (disena || i.autor === usuarioId)) || (i.origen === 'app' && disena)
  const accion = (fn: () => Promise<{ error?: string }>) =>
    startTransition(async () => {
      const r = await fn()
      if (r.error) toast(r.error, 'error')
      setMenu(null)
      router.refresh()
    })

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
          <button type="button" onClick={() => setTrayendo(true)} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            {TC.traer}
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
              <li key={i.clave} className="relative">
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
                {gestionable(i) && (
                  <button
                    type="button"
                    aria-label={T.opcionesItem(i.palabra)}
                    title={T.opcionesItem(i.palabra)}
                    aria-expanded={menu?.clave === i.clave}
                    onClick={() => setMenu(menu?.clave === i.clave ? null : { clave: i.clave, quitar: false })}
                    className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-base font-bold leading-none text-slate-500 shadow-sm hover:text-slate-800"
                  >
                    ⋯
                  </button>
                )}
                {menu?.clave === i.clave && (
                  <div className="absolute right-1 top-9 z-10 w-56 space-y-1 rounded-xl border border-slate-200 bg-white p-2 text-sm shadow-lg">
                    {i.origen === 'centro' ? (
                      menu.quitar ? (
                        <>
                          <p className="px-2 py-1 text-xs text-slate-600">{T.quitarAviso(i.palabra)}</p>
                          <div className="flex gap-2 px-2 pb-1">
                            <button type="button" disabled={pendiente} className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-50" onClick={() => accion(() => quitarBancoCentro(i.clave.replace(/^centro:/, ''), programaAlumnoId))}>
                              {T.quitarBanco}
                            </button>
                            <button type="button" className="rounded-lg border px-2 py-1 text-xs" onClick={() => setMenu(null)}>
                              ✕
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <button type="button" className="block w-full rounded-lg px-2 py-1.5 text-left hover:bg-slate-50" onClick={() => { setMenu(null); setSubiendo({ item: i, editar: true }) }}>
                            {T.editar}
                          </button>
                          <button type="button" className="block w-full rounded-lg px-2 py-1.5 text-left text-rose-700 hover:bg-rose-50" onClick={() => setMenu({ clave: i.clave, quitar: true })}>
                            {T.quitarBanco}
                          </button>
                        </>
                      )
                    ) : (
                      <button type="button" disabled={pendiente} className="block w-full rounded-lg px-2 py-1.5 text-left hover:bg-slate-50 disabled:opacity-50" onClick={() => accion(() => ocultarImagenApp(i.clave.replace(/^app:/, ''), true, programaAlumnoId))}>
                        {T.ocultarCentro}
                      </button>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        {disena && ocultas.length > 0 && (
          <details className="rounded-xl border border-slate-200 bg-white px-3 py-2">
            <summary className="cursor-pointer text-sm font-medium text-slate-600">{T.ocultas(ocultas.length)}</summary>
            <p className="pt-2 text-xs text-slate-500">{T.ocultasAyuda}</p>
            <ul className="flex flex-wrap gap-2 pt-2">
              {ocultas.map((o) => (
                <li key={o.claseBaseId} className="flex items-center gap-2 rounded-lg border border-slate-200 px-2 py-1 text-sm text-slate-700">
                  <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-md bg-slate-50 opacity-60">
                    <Miniatura url={o.url} pantalla={o.url ? null : o.pantalla} lado="1.8rem" />
                  </span>
                  {o.palabra}
                  <button type="button" disabled={pendiente} className="text-xs font-semibold text-indigo-700 hover:underline disabled:opacity-50" onClick={() => accion(() => ocultarImagenApp(o.claseBaseId, false, programaAlumnoId))}>
                    {T.mostrar}
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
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

      {trayendo && (
        <TraerItems
          programaAlumnoId={programaAlumnoId}
          onTraido={(clave) => setElegidos((l) => (l.includes(clave) || l.length >= MAX_SET ? l : [...l, clave]))}
          onCerrar={() => {
            setTrayendo(false)
            router.refresh()
          }}
        />
      )}
      {subiendo && (
        <SubirItem
          key={`${subiendo.item?.clave ?? 'nuevo'}-${subiendo.editar ? 'e' : ''}`}
          programaAlumnoId={programaAlumnoId}
          alumno={alumno}
          item={subiendo.item}
          editar={subiendo.editar}
          onCerrar={() => setSubiendo(null)}
          onListo={(clave) => {
            const editado = subiendo.editar
            setSubiendo(null)
            // El ítem nuevo (o completado) queda elegido; el editado, como estaba
            if (!editado) setElegidos((l) => (l.includes(clave) || l.length >= MAX_SET ? l : [...l, clave]))
            router.refresh()
          }}
        />
      )}
    </div>
  )
}
