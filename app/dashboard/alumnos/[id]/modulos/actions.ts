'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { importarPrograma } from '../actions'

const hrefPrograma = (p: { id: string; tipo: string }) => (p.tipo === 'rft' ? `/dashboard/programas-rft/${p.id}` : `/dashboard/programas/${p.id}`)

// Sin PEI (decidido con el usuario el 2026-12-17): el terapeuta entra en un módulo y trabaja una
// fase. La copia del programa en el alumno (programas_alumno) se crea la primera vez que se entra;
// después se va directamente a ella. Los permisos son los de importar (quien diseña la intervención)
export async function empezarPrograma(alumnoId: string, programaBaseId: string): Promise<{ error: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const buscar = () =>
    supabase.from('programas_alumno').select('id, tipo').eq('alumno_id', alumnoId).eq('programa_base_id', programaBaseId).maybeSingle()

  let { data: programa } = await buscar()
  if (!programa) {
    const r = await importarPrograma(alumnoId, programaBaseId)
    if ('error' in r && r.error) return { error: r.error }
    ;({ data: programa } = await buscar())
    if (!programa) return { error: 'No se ha podido empezar el programa' }
  }
  redirect(hrefPrograma(programa))
}
