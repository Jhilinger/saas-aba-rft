'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  crearEstimuloAlumno,
  eliminarEstimuloAlumno,
  eliminarEstimuloAlumnoForzado,
  eliminarConjuntoAlumno,
  eliminarConjuntoAlumnoForzado,
  iniciarIntervencion,
  guardarActividadConjunto,
} from './actions'
import ImagenEstimulo from '../../imagen-estimulo'
import { urlImagen, type ImagenesBanco } from '../../tomar-datos/rft/[programaId]/pantalla-tablet'
import { MAX_INTERCAMBIOS, NOMBRE_VELOCIDAD, describirActividad, leerActividad, type ActividadVasos, type Velocidad } from '../../vasos'
import { MAX_OBJETOS, NOMBRE_DISPOSICION, describirContar, leerContar, type ActividadContar, type Disposicion } from '../../contar'
import { NOMBRE_BANDA, NOMBRE_LETRA, NOMBRE_PASO, NOMBRE_TAMANO, describirTrazo, leerTrazo, type ActividadTrazo, type Banda, type PasoEscritura, type Tamano, type TipoLetra } from '../../escritura/actividad'
import { plantillaDeConcepto } from '../../escritura/trazos'
import type { Json } from '@/database.types'
import { useConfirm } from '../../../providers/confirm-provider'
import { useToast } from '../../../providers/toast-provider'
import HistorialBloques from './historial-bloques'
import { Button, Panel } from '../../../ui'

type Estimulo = { id: string; nombre: string; descripcion: string | null; concepto_imagen?: string | null }
type Conjunto = { id: string; nombre: string; estado: string; actividad_tablet?: Json; estimulos_alumno: Estimulo[] }

// Nivel del juego de los vasos (actividad en tableta del conjunto)
function EditorActividad({
  conjuntoId,
  programaAlumnoId,
  actividad,
  soloLectura,
}: {
  conjuntoId: string
  programaAlumnoId: string
  actividad: ActividadVasos | null
  soloLectura: boolean
}) {
  const [valor, setValor] = useState<ActividadVasos>(actividad ?? { tipo: 'vasos', vasos: 2, intercambios: 0, velocidad: 'lenta' })
  const [editando, setEditando] = useState(false)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const toast = useToast()

  const guardar = (siguiente: ActividadVasos | null) =>
    startTransition(async () => {
      const res = await guardarActividadConjunto(conjuntoId, programaAlumnoId, siguiente)
      if (res.error) {
        toast(res.error, 'error')
        return
      }
      setEditando(false)
      router.refresh()
    })

  const select = 'rounded border border-slate-300 px-2 py-1 text-sm'
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-slate-600">
          Juego de los vasos en la tableta: <strong className="text-slate-800">{actividad ? describirActividad(actividad) : 'sin configurar'}</strong>
        </span>
        {!soloLectura && !editando && (
          <button onClick={() => setEditando(true)} className="text-xs font-medium text-indigo-600 hover:underline">
            {actividad ? 'Cambiar' : 'Configurar'}
          </button>
        )}
      </div>
      {editando && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <select value={valor.vasos} onChange={(e) => setValor({ ...valor, vasos: Number(e.target.value) as 2 | 3 })} className={select}>
            <option value={2}>2 vasos</option>
            <option value={3}>3 vasos</option>
          </select>
          <select value={valor.intercambios} onChange={(e) => setValor({ ...valor, intercambios: Number(e.target.value) })} className={select}>
            {Array.from({ length: MAX_INTERCAMBIOS + 1 }, (_, n) => (
              <option key={n} value={n}>
                {n === 0 ? 'Sin intercambios' : `${n} intercambio${n === 1 ? '' : 's'}`}
              </option>
            ))}
          </select>
          <select value={valor.velocidad} onChange={(e) => setValor({ ...valor, velocidad: e.target.value as Velocidad })} className={select}>
            {(Object.keys(NOMBRE_VELOCIDAD) as Velocidad[]).map((v) => (
              <option key={v} value={v}>
                Velocidad {NOMBRE_VELOCIDAD[v]}
              </option>
            ))}
          </select>
          <Button disabled={isPending} onClick={() => guardar(valor)} className="py-1 text-sm">
            Guardar
          </Button>
          {actividad && (
            <button disabled={isPending} onClick={() => guardar(null)} className="text-xs text-rose-700 hover:underline">
              Quitar de la tableta
            </button>
          )}
          <button onClick={() => setEditando(false)} className="text-xs text-slate-500 hover:underline">
            Cancelar
          </button>
        </div>
      )}
    </div>
  )
}

// Escalón de «Contar Objetos» en la tableta (actividad del conjunto)
function EditorContar({
  conjuntoId,
  programaAlumnoId,
  actividad,
  soloLectura,
}: {
  conjuntoId: string
  programaAlumnoId: string
  actividad: ActividadContar | null
  soloLectura: boolean
}) {
  const [valor, setValor] = useState<ActividadContar>(actividad ?? { tipo: 'contar', min: 1, max: 3, disposicion: 'fila' })
  const [editando, setEditando] = useState(false)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const toast = useToast()

  const guardar = (siguiente: ActividadContar | null) =>
    startTransition(async () => {
      const res = await guardarActividadConjunto(conjuntoId, programaAlumnoId, siguiente)
      if (res.error) {
        toast(res.error, 'error')
        return
      }
      setEditando(false)
      router.refresh()
    })

  const select = 'rounded border border-slate-300 px-2 py-1 text-sm'
  const numeros = Array.from({ length: MAX_OBJETOS }, (_, i) => i + 1)
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-slate-600">
          Contar en la tableta: <strong className="text-slate-800">{actividad ? describirContar(actividad) : 'sin configurar'}</strong>
        </span>
        {!soloLectura && !editando && (
          <button onClick={() => setEditando(true)} className="text-xs font-medium text-indigo-600 hover:underline">
            {actividad ? 'Cambiar' : 'Configurar'}
          </button>
        )}
      </div>
      {editando && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-slate-600">De</span>
          <select value={valor.min} onChange={(e) => { const min = Number(e.target.value); setValor({ ...valor, min, max: Math.max(min, valor.max) }) }} className={select}>
            {numeros.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          <span className="text-slate-600">a</span>
          <select value={valor.max} onChange={(e) => setValor({ ...valor, max: Number(e.target.value) })} className={select}>
            {numeros.filter((n) => n >= valor.min).map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          <span className="text-slate-600">objetos,</span>
          <select value={valor.disposicion} onChange={(e) => setValor({ ...valor, disposicion: e.target.value as Disposicion })} className={select}>
            {(Object.keys(NOMBRE_DISPOSICION) as Disposicion[]).map((d) => (
              <option key={d} value={d}>{NOMBRE_DISPOSICION[d]}</option>
            ))}
          </select>
          <Button disabled={isPending} onClick={() => guardar(valor)} className="py-1 text-sm">
            Guardar
          </Button>
          {actividad && (
            <button disabled={isPending} onClick={() => guardar(null)} className="text-xs text-rose-700 hover:underline">
              Quitar de la tableta
            </button>
          )}
          <button onClick={() => setEditando(false)} className="text-xs text-slate-500 hover:underline">
            Cancelar
          </button>
        </div>
      )}
    </div>
  )
}

// Paso de escritura en la tableta (actividad del conjunto)
function EditorTrazo({
  conjuntoId,
  programaAlumnoId,
  actividad,
  soloLectura,
  conLetra,
}: {
  conjuntoId: string
  programaAlumnoId: string
  actividad: ActividadTrazo | null
  soloLectura: boolean
  conLetra: boolean
}) {
  const [valor, setValor] = useState<ActividadTrazo>(actividad ?? { tipo: 'trazo', paso: 1, tamano: 'grande', banda: 'ancha', feedback: true })
  const [editando, setEditando] = useState(false)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const toast = useToast()

  const guardar = (siguiente: ActividadTrazo | null) =>
    startTransition(async () => {
      const res = await guardarActividadConjunto(conjuntoId, programaAlumnoId, siguiente)
      if (res.error) {
        toast(res.error, 'error')
        return
      }
      setEditando(false)
      router.refresh()
    })

  const select = 'rounded border border-slate-300 px-2 py-1 text-sm'
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-slate-600">
          Escribir en la tableta: <strong className="text-slate-800">{actividad ? describirTrazo(actividad) : 'sin configurar'}</strong>
        </span>
        {!soloLectura && !editando && (
          <button onClick={() => setEditando(true)} className="text-xs font-medium text-indigo-600 hover:underline">
            {actividad ? 'Cambiar' : 'Configurar'}
          </button>
        )}
      </div>
      {editando && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <select value={valor.paso} onChange={(e) => setValor({ ...valor, paso: Number(e.target.value) as PasoEscritura })} className={select}>
            {([1, 2, 3, 4, 5] as PasoEscritura[]).map((p) => (
              <option key={p} value={p}>
                Paso {p}: {NOMBRE_PASO[p].toLowerCase()}
              </option>
            ))}
          </select>
          <select value={valor.tamano} onChange={(e) => setValor({ ...valor, tamano: e.target.value as Tamano })} className={select}>
            {(Object.keys(NOMBRE_TAMANO) as Tamano[]).map((t) => (
              <option key={t} value={t}>
                Tamaño {NOMBRE_TAMANO[t]}
              </option>
            ))}
          </select>
          <select value={valor.banda} onChange={(e) => setValor({ ...valor, banda: e.target.value as Banda })} className={select}>
            {(Object.keys(NOMBRE_BANDA) as Banda[]).map((b) => (
              <option key={b} value={b}>
                {NOMBRE_BANDA[b][0].toUpperCase() + NOMBRE_BANDA[b].slice(1)}
              </option>
            ))}
          </select>
          {conLetra && (
            <select value={valor.letra ?? 'palo'} onChange={(e) => setValor({ ...valor, letra: e.target.value as TipoLetra })} className={select}>
              {(Object.keys(NOMBRE_LETRA) as TipoLetra[]).map((l) => (
                <option key={l} value={l}>
                  Letra {NOMBRE_LETRA[l]}
                </option>
              ))}
            </select>
          )}
          <label className="flex items-center gap-1 text-slate-600">
            <input type="checkbox" checked={valor.feedback} onChange={(e) => setValor({ ...valor, feedback: e.target.checked })} />
            Color al trazar
          </label>
          <Button disabled={isPending} onClick={() => guardar(valor)} className="py-1 text-sm">
            Guardar
          </Button>
          {actividad && (
            <button disabled={isPending} onClick={() => guardar(null)} className="text-xs text-rose-700 hover:underline">
              Quitar de la tableta
            </button>
          )}
          <button onClick={() => setEditando(false)} className="text-xs text-slate-500 hover:underline">
            Cancelar
          </button>
        </div>
      )}
    </div>
  )
}

const ETIQUETA_ESTADO: Record<string, { label: string; color: string }> = {
  linea_base: { label: 'Línea base', color: 'bg-sky-50 text-sky-700' },
  adquisicion: { label: 'En adquisición', color: 'bg-amber-50 text-amber-700' },
  mantenimiento: { label: 'Mantenimiento', color: 'bg-blue-50 text-blue-700' },
  dominado: { label: 'Dominado', color: 'bg-emerald-50 text-emerald-700' },
  pausado: { label: 'Pausado', color: 'bg-slate-100 text-slate-500' },
}

export default function ConjuntoCard({
  conjunto,
  programaAlumnoId,
  alumnoId,
  soloLectura = false,
  conActividad = false,
  tipoActividad = 'vasos',
  imagenes = {},
  conImagenes = false,
}: {
  conjunto: Conjunto
  programaAlumnoId: string
  alumnoId: string
  // Sin permiso de diseño: se toman datos, pero no se cambian estímulos ni estados
  soloLectura?: boolean
  // Programa con actividad en tableta: nivel por conjunto e imagen de cada objeto
  conActividad?: boolean
  // Qué actividad: juego de los vasos o contar en la pantalla
  tipoActividad?: 'vasos' | 'contar' | 'trazo'
  imagenes?: ImagenesBanco
  conImagenes?: boolean
}) {
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const confirmar = useConfirm()
  const toast = useToast()

  const infoEstado = ETIQUETA_ESTADO[conjunto.estado] ?? { label: conjunto.estado, color: 'bg-slate-100 text-slate-500' }

  return (
    <Panel className="p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 className="font-semibold text-slate-800">{conjunto.nombre}</h3>
          <span className={`inline-block mt-1 rounded-full px-2 py-0.5 text-xs font-medium ${infoEstado.color}`}>
            {infoEstado.label}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {!soloLectura && conjunto.estado === 'linea_base' && (
            <button
              onClick={async () => {
                const ok = await confirmar({
                  titulo: 'Iniciar intervención',
                  mensaje: `¿Dar por finalizada la línea base de "${conjunto.nombre}" y empezar la intervención? A partir de ahora se evaluará el criterio de dominio y se podrán registrar ayudas.`,
                  textoConfirmar: 'Iniciar intervención',
                })
                if (!ok) return
                startTransition(async () => {
                  const res = await iniciarIntervencion(conjunto.id, programaAlumnoId)
                  if (res?.error) {
                    toast(res.error, 'error')
                    return
                  }
                  toast('Intervención iniciada', 'exito')
                  router.refresh()
                })
              }}
              className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
            >
              Iniciar intervención
            </button>
          )}
          
                      
            <a href={`/dashboard/tomar-datos/aba/${conjunto.id}`}
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 text-center"
          >
            Tomar datos
          </a>
          {!soloLectura && (
          <button
            onClick={async () => {
              const ok = await confirmar({
                titulo: 'Eliminar conjunto',
                mensaje: `¿Eliminar "${conjunto.nombre}" y todos sus estímulos? No se puede deshacer.`,
                textoConfirmar: 'Eliminar',
                peligroso: true,
              })
              if (!ok) return
              startTransition(async () => {
                const res = await eliminarConjuntoAlumno(conjunto.id, programaAlumnoId)

                if (res?.error === 'tiene_datos') {
                  const confirmado = await confirmar({
                    titulo: 'Conjunto con datos registrados',
                    mensaje: `"${conjunto.nombre}" ya tiene bloques de ensayos registrados. Si lo eliminas, se perderán esos datos permanentemente. ¿Eliminar de todas formas?`,
                    textoConfirmar: 'Eliminar de todas formas',
                    peligroso: true,
                  })
                  if (confirmado) {
                    const res2 = await eliminarConjuntoAlumnoForzado(conjunto.id, programaAlumnoId)
                    if (res2?.error) {
                      toast(res2.error, 'error')
                      return
                    }
                    toast('Conjunto eliminado', 'exito')
                    router.refresh()
                  }
                  return
                }

                if (res?.error) {
                  toast(res.error, 'error')
                  return
                }
                toast('Conjunto eliminado', 'exito')
                router.refresh()
              })
            }}
            className="inline-flex items-center justify-center rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
          >
            Eliminar conjunto
          </button>
          )}
        </div>
      </div>

      {conActividad &&
        (tipoActividad === 'trazo' ? (
          <EditorTrazo
            conjuntoId={conjunto.id}
            programaAlumnoId={programaAlumnoId}
            actividad={leerTrazo(conjunto.actividad_tablet)}
            soloLectura={soloLectura}
            conLetra={!conjunto.estimulos_alumno.some((e) => plantillaDeConcepto(e.concepto_imagen))}
          />
        ) : tipoActividad === 'contar' ? (
          <EditorContar
            conjuntoId={conjunto.id}
            programaAlumnoId={programaAlumnoId}
            actividad={leerContar(conjunto.actividad_tablet)}
            soloLectura={soloLectura}
          />
        ) : (
          <EditorActividad
            conjuntoId={conjunto.id}
            programaAlumnoId={programaAlumnoId}
            actividad={leerActividad(conjunto.actividad_tablet)}
            soloLectura={soloLectura}
          />
        ))}

            <ul className="space-y-1">
        {conjunto.estimulos_alumno.map((e) => (
          <li
            key={e.id}
            className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm gap-2"
          >
            <span className="flex min-w-0 items-center gap-2 text-slate-800">
              {conActividad && tipoActividad !== 'trazo' && (
                <ImagenEstimulo
                  tabla="estimulos_alumno"
                  estimuloId={e.id}
                  url={urlImagen(imagenes, e.concepto_imagen ?? null, 'entrenamiento', 0)}
                  editable={conImagenes}
                />
              )}
              <span>
                <strong>{e.nombre}</strong>
                {e.descripcion ? ` — ${e.descripcion}` : ''}
              </span>
            </span>
            {!soloLectura && (
            <button
              onClick={async () => {
                const res = await eliminarEstimuloAlumno(e.id, programaAlumnoId)

                if (res?.error === 'tiene_datos') {
                  const confirmado = await confirmar({
                    titulo: 'Estímulo con datos registrados',
                    mensaje: `"${e.nombre}" ya tiene ensayos registrados. Si lo eliminas, se perderán esos datos permanentemente. ¿Eliminar de todas formas?`,
                    textoConfirmar: 'Eliminar de todas formas',
                    peligroso: true,
                  })
                  if (confirmado) {
                    startTransition(async () => {
                      const res2 = await eliminarEstimuloAlumnoForzado(e.id, programaAlumnoId)
                      if (res2?.error) {
                        toast(res2.error, 'error')
                        return
                      }
                      toast('Estímulo eliminado', 'exito')
                      router.refresh()
                    })
                  }
                  return
                }

                if (res?.error) {
                  toast('Error: ' + res.error, 'error')
                  return
                }

                toast('Estímulo eliminado', 'exito')
                router.refresh()
              }}
              className="text-xs text-rose-700 hover:text-rose-800 shrink-0"
            >
              Quitar
            </button>
            )}
          </li>
        ))}
        {conjunto.estimulos_alumno.length === 0 && (
          <li className="text-xs text-slate-500 italic">Sin estímulos todavía.</li>
        )}
      </ul>
      {!soloLectura && (
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!nombre.trim()) return
          startTransition(async () => {
            const res = await crearEstimuloAlumno(conjunto.id, programaAlumnoId, nombre, descripcion)
            if (res?.error) {
              toast(res.error, 'error')
              return
            }
            setNombre('')
            setDescripcion('')
            router.refresh()
          })
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
                <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Nombre del estímulo"
          className="w-full flex-1 min-w-0 rounded-lg border border-slate-300 px-3 py-1.5 text-base sm:text-sm"
        />
        <input
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Descripción (opcional)"
          className="w-full flex-1 min-w-0 rounded-lg border border-slate-300 px-3 py-1.5 text-base sm:text-sm"
        />
        <Button type="submit" disabled={isPending} className="py-1.5 text-base sm:text-sm">
          Añadir
        </Button>
      </form>
      )}

      <HistorialBloques conjuntoId={conjunto.id} programaAlumnoId={programaAlumnoId} alumnoId={alumnoId} />
    </Panel>
  )
}
