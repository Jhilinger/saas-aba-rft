import { redirect } from 'next/navigation'

// Los informes están ahora al final de «Progreso»
export default async function InformesAlumnoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  redirect(`/dashboard/alumnos/${id}/progreso#informes`)
}
