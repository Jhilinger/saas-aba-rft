import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Breadcrumb } from '../../../ui'
import { IDIOMA_BASE, textosDe } from '../../textos'
import { accesoRevision, revisionGenerales, revisionPrograma } from '../datos'
import EditorTraducciones from '../editor-traducciones'

// La traducción automática puede tardar (varios lotes a Claude)
export const maxDuration = 300

export default async function RevisionProgramaPage({ params, searchParams }: { params: Promise<{ programaId: string }>; searchParams: Promise<{ idioma?: string }> }) {
  const { programaId } = await params
  const { idioma: pedido } = await searchParams
  const supabase = await createClient()
  const acceso = await accesoRevision(supabase, pedido)
  if (!acceso?.idioma) redirect('/dashboard/idiomas')
  const T = textosDe(IDIOMA_BASE).idiomas
  const volver = { label: T.titulo, href: `/dashboard/idiomas?idioma=${acceso.idioma}` }

  if (programaId === 'generales') {
    const secciones = await revisionGenerales(supabase, acceso.idioma)
    return (
      <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
        <Breadcrumb items={[volver, { label: T.generales }]} />
        <h1 className="text-xl font-bold tracking-tight text-slate-800">{T.generales}</h1>
        <EditorTraducciones destino="generales" idioma={acceso.idioma} secciones={secciones} revisado={false} conRevision={false} />
      </div>
    )
  }

  const datos = await revisionPrograma(supabase, programaId, acceso.idioma)
  if (!datos || datos.programa.clinicaId !== null) notFound()
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      <Breadcrumb items={[volver, { label: datos.programa.nombre }]} />
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-800">{datos.programa.nombre}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {T.nombres[acceso.idioma] ?? acceso.idioma}
          {datos.programa.requiereAdaptacion && <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">{T.adaptar}</span>}
        </p>
      </div>
      <EditorTraducciones destino={programaId} idioma={acceso.idioma} secciones={datos.secciones} revisado={datos.revisado} conRevision />
    </div>
  )
}
