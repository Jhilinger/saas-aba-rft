import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import ProgramaForm from './programa-form'
import CurriculoTabla from './curriculo-tabla'
import CurriculoTabs from './curriculo-tabs'
import { cargarEstructuraCurriculo } from './estructura-servidor'

export default async function CurriculoPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('rol, clinica_id, id')
    .eq('id', user.id)
    .single()

  // Editor del currículo global, solo para el superadmin. Los programas complementarios
  // de la clínica se retiraron el 2026-12-18: el resto del personal ve el currículo
  if (!perfil || perfil.rol !== 'superadmin') redirect('/dashboard/curriculo-base')

  const query = supabase
    .from('programas_base')
    .select('id, nombre, tipo, tipo_relacion, area, dominio_id, activo, orden, clinica_id, visibilidad, creado_por')
    .is('clinica_id', null)

  const [{ data: programas, error }, estructura] = await Promise.all([query, cargarEstructuraCurriculo(supabase)])

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:space-y-8 sm:p-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">Biblioteca clínica</p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">Currículo Base (global)</h1>
        <p className="mt-1 text-sm text-slate-500">Organiza el currículo por módulos.</p>
      </div>

      <CurriculoTabs
        tabla={<CurriculoTabla programas={programas ?? []} estructura={estructura} miPerfilId={perfil.id} miRol={perfil.rol} />}
        formulario={<ProgramaForm esGlobal estructura={estructura} />}
      />

      {error && (
        <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          Error cargando programas: {error.message}
        </p>
      )}
    </div>
  )
}