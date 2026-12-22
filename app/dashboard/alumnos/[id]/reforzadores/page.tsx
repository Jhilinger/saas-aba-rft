import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import AjustesRefuerzo from '../../../ajustes-refuerzo'
import { leerRefuerzoAlumno } from '../../../refuerzo-tablet'
import { textosServidor } from '../../../textos/servidor'

// Reforzadores de la tableta del alumno (economía de fichas, feedback y voz). Salieron de la página
// de cada programa (usuario, 2026-12-22); de momento van aquí, junto a Preferencias y Progreso,
// hasta decidir su sitio en la interfaz
export default async function ReforzadoresAlumnoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: alumno } = await supabase.from('alumnos').select('id, refuerzo_tableta').eq('id', id).single()
  if (!alumno) notFound()
  const T = (await textosServidor()).refuerzo

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">{T.tituloConVoz}</h2>
      <div className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <AjustesRefuerzo alumnoId={id} inicial={leerRefuerzoAlumno(alumno.refuerzo_tableta)} />
      </div>
    </div>
  )
}
