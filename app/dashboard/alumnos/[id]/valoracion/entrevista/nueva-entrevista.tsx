'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '../../../../../ui'
import { useToast } from '../../../../../providers/toast-provider'
import { crearEntrevista } from './actions'

// Empezar una entrevista: desde el principio o, si es evidente, desde un nivel
// más alto (lo anterior se da por «Sí» salvo que se conteste)
export default function NuevaEntrevista({ alumnoId }: { alumnoId: string }) {
  const [nivel, setNivel] = useState(1)
  const [modalidad, setModalidad] = useState<'vocal' | 'no_vocal'>('vocal')
  const [isPending, startTransition] = useTransition()
  const router = useRouter()
  const toast = useToast()
  const empezar = () =>
    startTransition(async () => {
      const r = await crearEntrevista(alumnoId, nivel, modalidad)
      if ('error' in r) {
        toast(r.error ?? 'No se ha podido crear la entrevista', 'error')
        return
      }
      router.push(`/dashboard/alumnos/${alumnoId}/valoracion/entrevista/${r.id}`)
    })
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Empezar por</span>
          <select value={nivel} onChange={(e) => setNivel(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2">
            <option value={1}>El principio (bloque 1, habilidades previas)</option>
            <option value={2}>Lenguaje básico (se da por adquirido el bloque 1)</option>
            <option value={3}>Operantes relacionales (se dan por adquiridos los bloques 1 y 2)</option>
            <option value={4}>Académico y social (se dan por adquiridos los bloques 1 a 3)</option>
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Lenguaje</span>
          <select value={modalidad} onChange={(e) => setModalidad(e.target.value as 'vocal' | 'no_vocal')} className="w-full rounded-lg border border-slate-300 px-3 py-2">
            <option value="vocal">Con lenguaje vocal</option>
            <option value="no_vocal">Sin lenguaje vocal (comprobaciones por selección)</option>
          </select>
        </label>
      </div>
      <p className="text-xs text-slate-500">
        Empiece por un bloque más alto solo si es evidente (por ejemplo, un niño de 8 años que conversa con fluidez puede empezar por las operantes relacionales).
      </p>
      <Button onClick={empezar} disabled={isPending}>
        {isPending ? 'Creando…' : 'Empezar la entrevista'}
      </Button>
    </div>
  )
}
