'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Panel } from '../../../../../ui'
import { useToast } from '../../../../../providers/toast-provider'
import { crearConjuntoFase, marcarFaseSuperada } from '../../fases-manual-actions'

// Dar la fase por superada (o reabrirla): lo decide quien supervisa
export function BotonSuperada({ programaAlumnoId, fase, superada }: { programaAlumnoId: string; fase: string; superada: boolean }) {
  const [pendiente, startTransition] = useTransition()
  const router = useRouter()
  const toast = useToast()
  return (
    <Button
      variant={superada ? 'secondary' : 'primary'}
      disabled={pendiente}
      onClick={() =>
        startTransition(async () => {
          const r = await marcarFaseSuperada(programaAlumnoId, fase, !superada)
          if (r.error) {
            toast(r.error, 'error')
            return
          }
          toast(superada ? 'Fase reabierta.' : 'Fase superada.', 'exito')
          router.refresh()
        })
      }
    >
      {pendiente ? '…' : superada ? 'Reabrir la fase' : 'Dar la fase por superada'}
    </Button>
  )
}

// Nuevo conjunto de la fase: nombre, modelos del banco que propone la app (sin los ya usados con
// el alumno) y modelos propios, uno por línea
export function NuevoConjuntoFase({
  programaAlumnoId,
  fase,
  nombreSugerido,
  banco,
}: {
  programaAlumnoId: string
  fase: string
  nombreSugerido: string
  banco: { id: string; nombre: string }[]
}) {
  const [abierto, setAbierto] = useState(false)
  const [nombre, setNombre] = useState(nombreSugerido)
  const [elegidos, setElegidos] = useState<string[]>([])
  const [propios, setPropios] = useState('')
  const [pendiente, startTransition] = useTransition()
  const router = useRouter()
  const toast = useToast()

  if (!abierto)
    return (
      <Button onClick={() => setAbierto(true)} className="w-full sm:w-auto">
        + Nuevo conjunto
      </Button>
    )

  const alternar = (id: string) => setElegidos((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]))
  const lineas = propios.split('\n').map((l) => l.trim()).filter(Boolean)
  const total = elegidos.length + lineas.length

  const crear = () =>
    startTransition(async () => {
      const modelos = [
        ...banco.filter((m) => elegidos.includes(m.id)).map((m) => ({ nombre: m.nombre, modelo_id: m.id })),
        ...lineas.map((l) => ({ nombre: l, modelo_id: null })),
      ]
      const r = await crearConjuntoFase(programaAlumnoId, fase, nombre, modelos)
      if (r.error) {
        toast(r.error, 'error')
        return
      }
      toast('Conjunto creado.', 'exito')
      setAbierto(false)
      setElegidos([])
      setPropios('')
      router.refresh()
    })

  return (
    <Panel className="space-y-4 p-4 sm:p-5">
      <div className="space-y-1">
        <label className="text-sm font-semibold text-slate-700" htmlFor="nombre-conjunto">
          Nombre del conjunto
        </label>
        <input
          id="nombre-conjunto"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm"
        />
      </div>
      {banco.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-700">
            Modelos que propone la app <span className="font-normal text-slate-500">(toque los que quiera)</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {banco.map((m) => {
              const si = elegidos.includes(m.id)
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => alternar(m.id)}
                  aria-pressed={si}
                  className={`rounded-full border px-3 py-1.5 text-sm ${si ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'}`}
                >
                  {m.nombre}
                </button>
              )
            })}
          </div>
        </div>
      )}
      <div className="space-y-1">
        <label className="text-sm font-semibold text-slate-700" htmlFor="propios">
          Modelos propios <span className="font-normal text-slate-500">(uno por línea)</span>
        </label>
        <textarea
          id="propios"
          value={propios}
          onChange={(e) => setPropios(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base sm:text-sm"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={crear} disabled={pendiente || !nombre.trim()}>
          {pendiente ? 'Creando…' : total ? `Crear con ${total} ${total === 1 ? 'modelo' : 'modelos'}` : 'Crear vacío'}
        </Button>
        <Button variant="secondary" onClick={() => setAbierto(false)} disabled={pendiente}>
          Cancelar
        </Button>
      </div>
    </Panel>
  )
}
