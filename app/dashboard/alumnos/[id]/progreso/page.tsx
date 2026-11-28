import { createClient } from '@/utils/supabase/server'
import { redirect, notFound } from 'next/navigation'
import ProgresoCurriculo from './progreso-curriculo'
import { cargarProgresoAlumno } from './cargar-progreso'
import { calcularIndicadores } from './indicadores'
import IndicadoresAlumno from './indicadores-alumno'
import ResumenClient from '../resumen/resumen-client'
import { cargarResumen } from '../resumen/cargar-resumen'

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

  const [{ niveles, fueraDelCurriculo }, { indicadores, estancados }, resumen] = await Promise.all([
    cargarProgresoAlumno(supabase, alumno),
    calcularIndicadores(supabase, alumno.id),
    cargarResumen(supabase, alumno),
  ])

  return (
    <div className="space-y-6">
      {/* Resumen de un vistazo (tarjetas, barras, rejilla y evolución); debajo, el detalle */}
      <ResumenClient {...resumen} />
      {/* Al imprimir sale solo el resumen */}
      <div className="space-y-6 print:hidden">
      <h2 className="text-lg font-semibold text-slate-800">Detalle del progreso</h2>
      <IndicadoresAlumno indicadores={indicadores} estancados={estancados} />
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-800">Qué ha aprendido</h3>
          <p className="text-xs text-slate-500">Progreso en el currículo por nivel y dominio</p>
        </div>
        <ProgresoCurriculo niveles={niveles} fueraDelCurriculo={fueraDelCurriculo} />
      </section>
      </div>
    </div>
  )
}
