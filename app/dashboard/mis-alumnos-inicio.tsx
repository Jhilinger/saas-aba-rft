import Link from 'next/link'
import type { createClient } from '@/utils/supabase/server'
import { Panel } from '../ui'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Inicio del terapeuta: sus alumnos, cada uno con acceso a su ficha (los cuatro módulos). Sin el
// «qué toca hoy» (retirado con el PEI el 2026-12-17): lo que toca se ve en cada módulo
export default async function MisAlumnosInicio({ supabase, terapeutaId }: { supabase: Supabase; terapeutaId: string }) {
  const { data: vinculos } = await supabase
    .from('alumno_terapeuta')
    .select('alumnos(id, nombre_anonimizado, activo)')
    .eq('terapeuta_id', terapeutaId)

  const alumnos = (vinculos ?? [])
    .map((v) => v.alumnos)
    .filter((a): a is NonNullable<typeof a> => !!a && a.activo)
    .sort((a, b) => a.nombre_anonimizado.localeCompare(b.nombre_anonimizado))

  if (alumnos.length === 0) {
    return (
      <Panel className="p-6 text-center text-sm text-slate-500">
        Todavía no tienes alumnos asignados. Pídeselo al administrador de tu clínica.
      </Panel>
    )
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {alumnos.map((a) => (
        <li key={a.id}>
          <Link
            href={`/dashboard/alumnos/${a.id}/inicio`}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 text-base font-semibold text-slate-800 shadow-sm hover:border-[var(--brand-primary)]"
          >
            {a.nombre_anonimizado}
            <span aria-hidden className="text-slate-400">→</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
