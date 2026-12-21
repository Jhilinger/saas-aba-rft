'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '../../../../providers/toast-provider'
import { archivoDeRecorte } from '../../../recorte-cuadrado'
import { BuscadorBiblioteca, claseTarjeta, Miniatura, SubirFoto } from '../../../naming-imagenes'
import { anadirObjetoAlumno } from '../../../programas-rft/[id]/objetos-alumno-actions'
import { anadirBancoCentro } from '../../../programas-rft/[id]/banco-centro-actions'
import { elegirObjetoNaming, opcionesSetNaming, type Eleccion, type OpcionSet } from './elegir-objeto-actions'
import { useTextos } from '../../../textos/cliente'

// Selector para cambiar un objeto de una prueba de Naming por otro que elige el terapeuta
// (usuario, 2026-12-21; maqueta «Naming: elegir el set y banco del centro»): del banco de la
// categoría (app, centro y alumno), de la biblioteca de la app o con una foto suya, recortada en
// cuadrado. Lo nuevo va a los objetos del alumno o, si diseña, al banco del centro.
type Pestana = 'banco' | 'biblioteca' | 'subir'
type Filtro = 'todos' | OpcionSet['origen']
type Destino = 'alumno' | 'centro'

export default function ElegirObjeto({
  programaAlumnoId,
  programaBaseId,
  disena,
  claseIds,
  palabra,
  onCerrar,
}: {
  programaAlumnoId: string
  programaBaseId: string | null
  // Puede añadir al banco del centro
  disena: boolean
  // Clases que se cambian: una («Cambiar…») o las tres del set («Elegir los tres»), por orden
  claseIds: string[]
  // Objeto que se cambia (solo con una clase)
  palabra: string | null
  onCerrar: () => void
}) {
  const t = useTextos()
  const T = t.elegirSet
  const router = useRouter()
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [pestana, setPestana] = useState<Pestana>('banco')
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [opciones, setOpciones] = useState<OpcionSet[] | null>(null)
  const [destino, setDestino] = useState<Destino>('alumno')
  const [alCentro, setAlCentro] = useState(false)
  // Elegidos hasta ahora (al elegir los tres)
  const [elegidos, setElegidos] = useState<{ eleccion: Eleccion; palabra: string }[]>([])
  const varios = claseIds.length > 1
  const puedeCentro = disena && !!programaBaseId

  useEffect(() => {
    opcionesSetNaming(programaAlumnoId).then((r) => (r.error ? toast(r.error, 'error') : setOpciones(r.opciones ?? [])))
  }, [programaAlumnoId, toast])

  // Aplica las elecciones a las clases, en orden
  const aplicar = async (lista: { eleccion: Eleccion; palabra: string }[]) => {
    for (const [i, e] of lista.entries()) {
      const r = await elegirObjetoNaming(programaAlumnoId, claseIds[i], e.eleccion)
      if (r.error) {
        toast(r.error, 'error')
        router.refresh()
        return
      }
    }
    router.refresh()
    onCerrar()
  }

  const elegir = async (eleccion: Eleccion, p: string) => {
    if (elegidos.some((e) => e.palabra.toLowerCase() === p.toLowerCase())) return toast(T.yaElegido, 'error')
    const lista = [...elegidos, { eleccion, palabra: p }]
    if (lista.length >= claseIds.length) await aplicar(lista)
    else setElegidos(lista)
  }

  // Lo nuevo se guarda primero (en el alumno o en el centro) y se elige desde el banco
  const guardarYElegir = (nombre: string, datos: { archivo?: Blob; concepto?: string }, aCentro: boolean) =>
    startTransition(async () => {
      const fd = new FormData()
      fd.set('nombre', nombre)
      if (datos.archivo) fd.set('archivo', archivoDeRecorte(datos.archivo))
      if (datos.concepto) fd.set('concepto', datos.concepto)
      let r: { error?: string }
      if (aCentro) {
        fd.set('programa_base_id', programaBaseId ?? '')
        r = await anadirBancoCentro(fd)
      } else {
        fd.set('programa_alumno_id', programaAlumnoId)
        r = await anadirObjetoAlumno(fd)
      }
      if (r.error) return toast(r.error, 'error')
      await elegir({ tipo: 'banco', palabra: nombre }, nombre)
    })

  const visibles = (opciones ?? []).filter((o) => filtro === 'todos' || o.origen === filtro)
  const filtros: Filtro[] = ['todos', 'app', ...(opciones?.some((o) => o.origen === 'centro') ? (['centro'] as const) : []), 'alumno']
  const chip = (activo: boolean) =>
    `rounded-full border px-3 py-1 text-sm ${activo ? 'border-indigo-500 bg-indigo-50 font-semibold text-indigo-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3" role="dialog" aria-modal="true" aria-label={T.titulo}>
      <div className="flex max-h-full w-full max-w-3xl flex-col gap-3 overflow-hidden rounded-2xl bg-white p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{varios ? T.eligiendo(elegidos.length + 1, claseIds.length) : T.cambiando(palabra ?? '')}</p>
            <p className="text-lg font-semibold text-slate-800">{varios ? T.tituloTres : T.titulo}</p>
            {elegidos.length > 0 && <p className="text-sm text-slate-600">{T.elegidos(elegidos.map((e) => e.palabra).join(', '))}</p>}
          </div>
          <button type="button" aria-label={T.cerrar} className="rounded-lg px-2 text-2xl leading-none text-slate-500 hover:bg-slate-100" onClick={onCerrar}>
            ×
          </button>
        </div>

        <div role="tablist" className="flex gap-1 border-b border-slate-200">
          {(['banco', 'biblioteca', 'subir'] as Pestana[]).map((p) => (
            <button
              key={p}
              role="tab"
              aria-selected={pestana === p}
              className={`-mb-px border-b-2 px-3 py-2 text-sm ${pestana === p ? 'border-indigo-600 font-semibold text-indigo-800' : 'border-transparent text-slate-600 hover:text-slate-800'}`}
              onClick={() => setPestana(p)}
            >
              {T.pestanas[p]}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {pestana === 'banco' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {filtros.map((f) => (
                  <button key={f} type="button" aria-pressed={filtro === f} className={chip(filtro === f)} onClick={() => setFiltro(f)}>
                    {T.filtros[f]}
                  </button>
                ))}
              </div>
              {!opciones ? (
                <p className="text-sm text-slate-500">{T.cargando}</p>
              ) : !visibles.length ? (
                <p className="text-sm text-slate-500">{T.vacio}</p>
              ) : (
                <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {visibles.map((o) => (
                    <li key={o.palabra}>
                      <button
                        type="button"
                        disabled={pendiente}
                        className={`${claseTarjeta} ${o.usado ? 'opacity-40' : ''}`}
                        onClick={() => startTransition(() => elegir({ tipo: 'banco', palabra: o.palabra }, o.palabra))}
                      >
                        <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                          <Miniatura url={o.url} pantalla={o.pantalla} />
                        </span>
                        <span className="text-sm font-medium text-slate-700">{o.palabra}</span>
                        <span className="text-[11px] text-slate-500">{T.filtros[o.origen]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-slate-500">{T.atenuados}</p>
            </div>
          )}

          {pestana === 'biblioteca' && (
            <BuscadorBiblioteca
              pendiente={pendiente}
              onElegir={(img, nombre) =>
                alCentro ? guardarYElegir(nombre, { concepto: img.concepto }, true) : startTransition(() => elegir({ tipo: 'biblioteca', concepto: img.concepto, nombre }, nombre))
              }
              extra={
                puedeCentro && (
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input type="checkbox" checked={alCentro} onChange={(e) => setAlCentro(e.target.checked)} />
                    {T.tambienAlCentro}
                  </label>
                )
              }
            />
          )}

          {pestana === 'subir' && (
            <SubirFoto
              onFaltaNombre={() => toast(T.faltaNombre, 'error')}
              onListo={(nombre, recorte) => guardarYElegir(nombre, { archivo: recorte }, puedeCentro && destino === 'centro')}
              ayuda={puedeCentro && destino === 'centro' ? T.subirAyudaCentro : T.subirAyuda}
              extra={
                puedeCentro && (
                  <fieldset className="flex flex-wrap gap-2">
                    <legend className="mb-1 text-sm font-medium text-slate-700">{T.destino}</legend>
                    {(['alumno', 'centro'] as Destino[]).map((d) => (
                      <label key={d} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${destino === d ? 'border-indigo-500 bg-indigo-50 font-semibold text-indigo-800' : 'border-slate-200 text-slate-700'}`}>
                        <input type="radio" name="destino" checked={destino === d} onChange={() => setDestino(d)} />
                        {T.destinos[d]}
                      </label>
                    ))}
                  </fieldset>
                )
              }
            />
          )}
        </div>
      </div>
    </div>
  )
}
