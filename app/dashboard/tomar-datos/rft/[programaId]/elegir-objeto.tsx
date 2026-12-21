'use client'

import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '../../../../providers/toast-provider'
import ContenidoEstimulo from '../../../contenido-estimulo'
import { parsearEstimuloPantalla } from '../../../estimulo-pantalla'
import RecorteCuadrado, { archivoDeRecorte } from '../../../recorte-cuadrado'
import { anadirObjetoAlumno } from '../../../programas-rft/[id]/objetos-alumno-actions'
import { buscarBibliotecaNaming, elegirObjetoNaming, opcionesSetNaming, type Eleccion, type ImagenBiblioteca, type OpcionSet } from './elegir-objeto-actions'
import { useTextos } from '../../../textos/cliente'
import type { Json } from '@/database.types'

// Selector para cambiar un objeto de una prueba de Naming por otro que elige el terapeuta
// (usuario, 2026-12-21; maqueta «Naming: elegir el set y banco del centro»): del banco de la
// categoría, de la biblioteca de la app o con una foto suya, recortada en cuadrado.
type Pestana = 'banco' | 'biblioteca' | 'subir'
type Filtro = 'todos' | 'app' | 'alumno'

function Miniatura({ url, pantalla, lado = '5rem' }: { url: string | null; pantalla?: Json | null; lado?: string }) {
  const p = parsearEstimuloPantalla(pantalla ?? null)
  if (p) return <ContenidoEstimulo estimulo={p} lado={lado} urlImagen={() => url} />
  // eslint-disable-next-line @next/next/no-img-element
  if (url) return <img src={url} alt="" className="h-full w-full object-contain" />
  return <span className="text-xs text-slate-400">—</span>
}

export default function ElegirObjeto({
  programaAlumnoId,
  claseIds,
  palabra,
  onCerrar,
}: {
  programaAlumnoId: string
  // Clases que se cambian: una («Cambiar…») o las tres del set («Elegir los tres»), por orden
  claseIds: string[]
  // Objeto que se cambia (solo con una clase)
  palabra: string | null
  onCerrar: () => void
}) {
  const T = useTextos().elegirSet
  const router = useRouter()
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  const [pestana, setPestana] = useState<Pestana>('banco')
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [opciones, setOpciones] = useState<OpcionSet[] | null>(null)
  const [texto, setTexto] = useState('')
  const [resultados, setResultados] = useState<ImagenBiblioteca[] | null>(null)
  const [deBiblioteca, setDeBiblioteca] = useState<ImagenBiblioteca | null>(null)
  const [nombre, setNombre] = useState('')
  const [foto, setFoto] = useState<File | null>(null)
  // Elegidos hasta ahora (al elegir los tres)
  const [elegidos, setElegidos] = useState<{ eleccion: Eleccion; palabra: string }[]>([])
  const varios = claseIds.length > 1

  useEffect(() => {
    opcionesSetNaming(programaAlumnoId).then((r) => (r.error ? toast(r.error, 'error') : setOpciones(r.opciones ?? [])))
  }, [programaAlumnoId, toast])

  // Búsqueda en la biblioteca, con una pausa al escribir
  useEffect(() => {
    if (pestana !== 'biblioteca') return
    const q = texto.trim()
    const id = setTimeout(() => {
      if (q.length < 2) setResultados(null)
      else buscarBibliotecaNaming(q).then(setResultados)
    }, 300)
    return () => clearTimeout(id)
  }, [texto, pestana])

  // Aplica las elecciones a las clases, en orden
  const aplicar = (lista: { eleccion: Eleccion; palabra: string }[]) =>
    startTransition(async () => {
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
    })

  const elegir = (eleccion: Eleccion, p: string) => {
    if (elegidos.some((e) => e.palabra.toLowerCase() === p.toLowerCase())) return toast(T.yaElegido, 'error')
    const lista = [...elegidos, { eleccion, palabra: p }]
    if (lista.length >= claseIds.length) aplicar(lista)
    else setElegidos(lista)
  }

  // Foto subida: entra en los objetos del alumno y se elige desde ahí
  const subirYElegir = (recorte: Blob) =>
    startTransition(async () => {
      const n = nombre.trim()
      const fd = new FormData()
      fd.set('programa_alumno_id', programaAlumnoId)
      fd.set('nombre', n)
      fd.set('archivo', archivoDeRecorte(recorte))
      const r = await anadirObjetoAlumno(fd)
      if (r.error) return toast(r.error, 'error')
      setFoto(null)
      setNombre('')
      elegir({ tipo: 'banco', palabra: n }, n)
    })

  const visibles = (opciones ?? []).filter((o) => filtro === 'todos' || o.origen === filtro)
  const chip = (activo: boolean) =>
    `rounded-full border px-3 py-1 text-sm ${activo ? 'border-indigo-500 bg-indigo-50 font-semibold text-indigo-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`
  const tarjeta = 'flex flex-col items-center gap-1 rounded-xl border border-slate-200 bg-white p-2 text-center hover:border-indigo-400 disabled:opacity-40'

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
                {(['todos', 'app', 'alumno'] as Filtro[]).map((f) => (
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
                      <button type="button" disabled={pendiente} className={`${tarjeta} w-full ${o.usado ? 'opacity-40' : ''}`} onClick={() => elegir({ tipo: 'banco', palabra: o.palabra }, o.palabra)}>
                        <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                          <Miniatura url={o.url} pantalla={o.pantalla} />
                        </span>
                        <span className="text-sm font-medium text-slate-700">{o.palabra}</span>
                        <span className="text-[11px] text-slate-500">{o.origen === 'alumno' ? T.filtros.alumno : T.filtros.app}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-slate-500">{T.atenuados}</p>
            </div>
          )}

          {pestana === 'biblioteca' && (
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">
                {T.buscar}
                <input autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" />
              </label>
              {deBiblioteca ? (
                <div className="flex flex-wrap items-end gap-3 rounded-xl border border-indigo-200 bg-indigo-50/50 p-3">
                  <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg bg-white">
                    <Miniatura url={deBiblioteca.url} />
                  </span>
                  <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-medium text-slate-700">
                    {T.nombreEnsena}
                    <input value={nombre} maxLength={40} onChange={(e) => setNombre(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 font-normal" />
                  </label>
                  <button
                    type="button"
                    disabled={pendiente || !nombre.trim()}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    onClick={() => {
                      elegir({ tipo: 'biblioteca', concepto: deBiblioteca.concepto, nombre: nombre.trim() }, nombre.trim())
                      setDeBiblioteca(null)
                    }}
                  >
                    {T.usar}
                  </button>
                  <button type="button" className="text-sm text-slate-600 hover:underline" onClick={() => setDeBiblioteca(null)}>
                    {T.volver}
                  </button>
                </div>
              ) : resultados === null ? (
                <p className="text-sm text-slate-500">{T.buscarAyuda}</p>
              ) : !resultados.length ? (
                <p className="text-sm text-slate-500">{T.sinResultados}</p>
              ) : (
                <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {resultados.map((r) => (
                    <li key={r.concepto}>
                      <button
                        type="button"
                        className={`${tarjeta} w-full`}
                        onClick={() => {
                          setDeBiblioteca(r)
                          setNombre(r.nombre)
                        }}
                      >
                        <span className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                          <Miniatura url={r.url} />
                        </span>
                        <span className="text-sm font-medium text-slate-700">{r.nombre}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {pestana === 'subir' && (
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-700">
                {T.nombreEnsena}
                <input value={nombre} maxLength={40} onChange={(e) => setNombre(e.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 font-normal" />
              </label>
              {foto ? (
                <RecorteCuadrado
                  key={`${foto.name}-${foto.lastModified}-${foto.size}`}
                  archivo={foto}
                  onListo={(r) => {
                    if (!r) return setFoto(null)
                    if (!nombre.trim()) return toast(T.faltaNombre, 'error')
                    subirYElegir(r)
                  }}
                />
              ) : (
                <label className="block text-sm font-medium text-slate-700">
                  {T.foto}
                  <input type="file" accept="image/*" className="mt-1 block text-sm" onChange={(e) => setFoto(e.target.files?.[0] ?? null)} />
                </label>
              )}
              <p className="text-xs text-slate-500">{T.subirAyuda}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
