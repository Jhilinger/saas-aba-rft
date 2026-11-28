import { redirect } from 'next/navigation'

// El resumen (tarjetas, barras, rejilla y evolución) está ahora arriba de «Progreso»
export default async function ResumenPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  redirect(`/dashboard/alumnos/${id}/progreso`)
}
