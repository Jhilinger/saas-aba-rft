import { redirect } from 'next/navigation'

// Los datos clínicos ya no se guardan (2026-11-29): las iniciales y la fecha de
// nacimiento se editan en la cabecera de la ficha
export default async function DatosClinicosPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  redirect(`/dashboard/alumnos/${id}/inicio`)
}
