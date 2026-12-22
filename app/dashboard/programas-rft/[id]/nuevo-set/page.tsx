import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Breadcrumb } from '../../../../ui'
import { bancoSet } from '../../../naming-sets-servidor'
import { textosServidor } from '../../../textos/servidor'
import NuevoSet from './nuevo-set'
import { puedeDisenar } from '../../../permisos'
import { AREA_RUTA } from '../../../tono-area'

// Crear un set de Naming: el terapeuta elige de 3 a 10 ítems del banco de la categoría o sube
// los suyos con sus 4 fotos (naming-sets.ts)
export default async function NuevoSetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: programa } = await supabase.from('programas_alumno').select('id, nombre, alumno_id, alumnos(nombre_anonimizado)').eq('id', id).maybeSingle()
  if (!programa) notFound()
  const T = (await textosServidor()).setsNaming
  const alumno = (programa.alumnos as { nombre_anonimizado?: string } | null)?.nombre_anonimizado ?? ''
  const [{ items, sets, ocultas }, disena, { data: perfil }] = await Promise.all([
    bancoSet(supabase, id),
    puedeDisenar(supabase),
    supabase.from('perfiles').select('rol').eq('id', user.id).single(),
  ])
  return (
    <div className="mx-auto max-w-6xl space-y-4 p-4 sm:p-8">
      <Breadcrumb
        items={[
          // Como en la página de la categoría: Alumnos / alumno / Naming / categoría / Nuevo set
          perfil?.rol === 'terapeuta' ? { label: 'Mis alumnos', href: '/dashboard/mis-alumnos' } : { label: 'Alumnos', href: '/dashboard/alumnos' },
          { label: alumno, href: `/dashboard/alumnos/${programa.alumno_id}/inicio` },
          { label: AREA_RUTA.naming.nombre, href: `/dashboard/alumnos/${programa.alumno_id}/modulos/${AREA_RUTA.naming.letra}` },
          { label: programa.nombre.replace(/^Naming:\s*/, ''), href: `/dashboard/programas-rft/${id}` },
          { label: T.tituloNuevo },
        ]}
      />
      <NuevoSet programaAlumnoId={id} alumno={alumno} items={items} numero={Math.max(0, ...sets.map((s) => s.n)) + 1} disena={disena} usuarioId={user.id} ocultas={disena ? ocultas : []} />
    </div>
  )
}
