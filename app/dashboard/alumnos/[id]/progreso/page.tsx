import { createClient } from '@/utils/supabase/server'
import { redirect, notFound } from 'next/navigation'
import ProgresoCurriculo from './progreso-curriculo'
import { cargarProgresoAlumno } from './cargar-progreso'
import { calcularIndicadores } from './indicadores'
import IndicadoresAlumno from './indicadores-alumno'
import ResumenClient from '../resumen/resumen-client'
import { cargarResumen } from '../resumen/cargar-resumen'
import InformesSection from '../informes-section'
import { listarInformes } from '../informes/actions'
import { puedeDisenar } from '../../../permisos'

export default async function ProgresoPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id: alumnoId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('rol')
    .eq('id', user.id)
    .single()

  if (!perfil || !['superadmin', 'clinica_admin', 'terapeuta'].includes(perfil.rol)) {
    redirect('/dashboard')
  }

  const { data: alumno } = await supabase.from('alumnos').select('id, clinica_id, nombre_anonimizado').eq('id', alumnoId).single()
  if (!alumno) notFound()

  const [{ niveles, fueraDelCurriculo }, { indicadores, estancados }, resumen, informes, { data: clinica }, disena] = await Promise.all([
    cargarProgresoAlumno(supabase, alumno),
    calcularIndicadores(supabase, alumno.id),
    cargarResumen(supabase, alumno),
    listarInformes(alumno.id),
    alumno.clinica_id ? supabase.from('clinicas').select('nombre').eq('id', alumno.clinica_id).single() : Promise.resolve({ data: null }),
    puedeDisenar(supabase),
  ])

  // Resumen (tarjetas, rejilla y evolución), cómo aprende, complementarios y
  // exportación, e informes; al imprimir sale solo el resumen
  return (
    <div className="space-y-6">
      <ResumenClient {...resumen} />
      <div className="space-y-6 print:hidden">
        <IndicadoresAlumno indicadores={indicadores} estancados={estancados} />
        <ProgresoCurriculo niveles={niveles} fueraDelCurriculo={fueraDelCurriculo} soloExtras />
        <section id="informes" className="scroll-mt-4 space-y-3">
          <h3 className="text-base font-semibold text-slate-800">Informes</h3>
          <InformesSection
            alumnoId={alumno.id}
            nombreAlumno={alumno.nombre_anonimizado}
            nombreClinica={clinica?.nombre ?? 'Centro de terapia'}
            informesIniciales={informes}
            soloLectura={!disena}
          />
        </section>
      </div>
    </div>
  )
}
