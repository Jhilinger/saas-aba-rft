'use client'

import { useTransition } from 'react'
import { useToast } from '../../../../providers/toast-provider'
import { empezarPrograma } from './actions'

// Empieza un programa del módulo (crea su copia en el alumno) y abre su página
export default function BotonEmpezar({ alumnoId, programaBaseId, texto = 'Empezar' }: { alumnoId: string; programaBaseId: string; texto?: string }) {
  const toast = useToast()
  const [pendiente, startTransition] = useTransition()
  return (
    <button
      type="button"
      disabled={pendiente}
      onClick={() =>
        startTransition(async () => {
          const r = await empezarPrograma(alumnoId, programaBaseId)
          if (r?.error) toast(r.error, 'error')
        })
      }
      className="rounded-lg border border-[var(--brand-primary)] px-3 py-1.5 text-sm font-medium text-[var(--brand-primary)] hover:bg-[var(--brand-primary)] hover:text-white disabled:opacity-50"
    >
      {pendiente ? 'Preparando…' : texto}
    </button>
  )
}
