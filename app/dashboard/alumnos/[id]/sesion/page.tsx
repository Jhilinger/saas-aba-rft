import { notFound } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { cargarSesion, TarjetaSesion } from '../../../sesion-hoy'
import { puedeDisenar } from '../../../permisos'

// Sesión de hoy de un alumno: sus programas en curso con acceso directo a la toma
// de datos (lo mismo que el inicio del terapeuta, para un solo alumno)
export default async function SesionAlumnoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: alumno } = await supabase.from('alumnos').select('id, nombre_anonimizado').eq('id', id).single()
  if (!alumno) notFound()
  const [sesion] = await cargarSesion(supabase, [alumno], await puedeDisenar(supabase))
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">Sesión de hoy</h2>
      {sesion && <TarjetaSesion sesion={sesion} conEnlacePei={false} />}
    </div>
  )
}
