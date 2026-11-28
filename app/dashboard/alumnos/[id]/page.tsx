import { redirect } from 'next/navigation'

// La ficha del alumno se abre en «Inicio» (lo aprendido del currículo, de un
// vistazo, con la forma del logo); el acceso lo comprueba el layout
export default async function AlumnoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  redirect(`/dashboard/alumnos/${id}/inicio`)
}
