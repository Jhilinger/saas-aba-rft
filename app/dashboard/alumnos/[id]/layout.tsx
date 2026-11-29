import { createClient } from '@/utils/supabase/server'
import { redirect, notFound } from 'next/navigation'
import AlumnoCabecera from './alumno-cabecera'

export default async function AlumnoLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = await params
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

  const { data: alumno } = await supabase
    .from('alumnos')
    .select('id, nombre_anonimizado, fecha_nacimiento')
    .eq('id', id)
    .single()

  if (!alumno) notFound()

  // Edad en años y meses (la fecha de nacimiento es el único dato personal)
  const nacimiento = new Date(alumno.fecha_nacimiento)
  const hoy = new Date()
  let meses = (hoy.getFullYear() - nacimiento.getFullYear()) * 12 + hoy.getMonth() - nacimiento.getMonth()
  if (hoy.getDate() < nacimiento.getDate()) meses--
  const edad = meses >= 24 ? `${Math.floor(meses / 12)} años${meses % 12 ? ` y ${meses % 12} meses` : ''}` : `${Math.max(0, meses)} meses`

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8 print:p-0">
      <AlumnoCabecera
        alumno={alumno}
        edad={edad}
        volver={perfil.rol === 'terapeuta' ? { href: '/dashboard/mis-alumnos', texto: 'Mis alumnos' } : { href: '/dashboard/alumnos', texto: 'Alumnos' }}
      />
      {children}
    </div>
  )
}
