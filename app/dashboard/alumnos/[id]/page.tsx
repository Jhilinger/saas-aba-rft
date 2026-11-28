import { redirect } from 'next/navigation'

// La ficha del alumno se abre en el Resumen (avance respecto al currículo, de
// un vistazo); el acceso lo comprueba el layout
export default async function AlumnoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  redirect(`/dashboard/alumnos/${id}/resumen`)
}
