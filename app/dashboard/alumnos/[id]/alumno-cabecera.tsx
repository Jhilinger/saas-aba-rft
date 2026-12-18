'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Button, Panel } from '../../../ui'
import { useToast } from '../../../providers/toast-provider'
import { editarAlumno } from './actions'

// Cabecera de la ficha del alumno. En «Inicio» (la ficha), el nombre, la edad y
// «Editar»; en las demás páginas, solo la vuelta a la ficha y el nombre de la
// sección (sin pestañas: la ficha hace de menú)

const SECCIONES: [string, string][] = [
  ['/modulos/n', 'Naming'],
  ['/modulos/r', 'AARRing'],
  ['/modulos/le', 'Lectoescritura'],
  ['/modulos/l', 'Lectura'],
  ['/modulos/e', 'Escritura'],
  ['/pei', 'PEI'],
  ['/valoracion', 'Punto de partida'],
  ['/progreso', 'Progreso'],
  ['/preferencias', 'Preferencias del alumno'],
  ['/sesion', 'Sesión de hoy'],
  ['/conducta', 'Registro de conducta'],
]

const inputClase = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base sm:text-sm'

export default function AlumnoCabecera({
  alumno,
  edad,
  volver,
}: {
  alumno: { id: string; nombre_anonimizado: string; fecha_nacimiento: string }
  edad: string
  volver: { href: string; texto: string }
}) {
  const pathname = usePathname()
  const base = `/dashboard/alumnos/${alumno.id}`
  const resto = pathname.startsWith(base) ? pathname.slice(base.length) : ''
  const enFicha = resto === '' || resto === '/' || resto.startsWith('/inicio')
  const seccion = SECCIONES.find(([ruta]) => resto.startsWith(ruta))?.[1] ?? null

  const router = useRouter()
  const toast = useToast()
  const [editando, setEditando] = useState(false)
  const [isPending, startTransition] = useTransition()

  if (!enFicha) {
    return (
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 print:hidden">
        <Link href={`${base}/inicio`} className="text-sm font-medium text-indigo-600 hover:underline">
          ← {alumno.nombre_anonimizado}
        </Link>
        {seccion && <span className="text-sm text-slate-400">/ {seccion}</span>}
      </div>
    )
  }

  return (
    <Panel className="p-4 sm:p-5 print:hidden">
      <Link href={volver.href} className="text-sm font-medium text-indigo-600 hover:underline">
        ← {volver.texto}
      </Link>
      {editando ? (
        <form
          className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end"
          onSubmit={(e) => {
            e.preventDefault()
            const datos = new FormData(e.currentTarget)
            startTransition(async () => {
              const res = await editarAlumno(alumno.id, datos)
              if (res.error) toast(res.error, 'error')
              else {
                toast('Datos guardados', 'exito')
                setEditando(false)
                router.refresh()
              }
            })
          }}
        >
          <label className="block space-y-1 text-sm">
            <span className="text-slate-600">Iniciales o nombre corto</span>
            <input name="nombre_anonimizado" defaultValue={alumno.nombre_anonimizado} required maxLength={40} className={inputClase} />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="text-slate-600">Fecha de nacimiento</span>
            <input name="fecha_nacimiento" type="date" defaultValue={alumno.fecha_nacimiento} required className={inputClase} />
          </label>
          <span className="flex gap-2">
            <Button type="submit" disabled={isPending} className="px-4 py-2">
              {isPending ? 'Guardando…' : 'Guardar'}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setEditando(false)} className="px-4 py-2">
              Cancelar
            </Button>
          </span>
          <p className="text-xs text-slate-500 sm:col-span-3">
            Solo se guardan las iniciales y la fecha de nacimiento: los datos clínicos o personales, cada centro los gestiona por su cuenta.
          </p>
        </form>
      ) : (
        <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">{alumno.nombre_anonimizado}</h1>
            <p className="text-sm text-slate-500">{edad}</p>
          </div>
          <Button variant="secondary" onClick={() => setEditando(true)} className="px-3 py-1.5 text-xs font-medium">
            Editar
          </Button>
        </div>
      )}
    </Panel>
  )
}
