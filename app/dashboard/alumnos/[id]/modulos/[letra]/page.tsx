import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { puedeDisenar } from '../../../../permisos'
import { cargarModulos } from '../cargar-modulos'
import BotonEmpezar from '../boton-empezar'
import { ESTADO_MODULO, textoUltimoDato } from '../presentacion'

// Un módulo del alumno: su camino de programas, con el que toca marcado. En Naming, los programas
// son las cuatro etapas hacia una sola meta (imitación motora, vocal, oyente y naming); en
// Operantes Relacionales, Coordinación va primero y los demás marcos pueden ir en paralelo. Los
// avisos de secuencia y requisitos no bloquean. Cada programa lleva a su página, con sus fases
export default async function ModuloPage({ params }: { params: Promise<{ id: string; letra: string }> }) {
  const { id: alumnoId, letra } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: alumno } = await supabase.from('alumnos').select('id, clinica_id').eq('id', alumnoId).single()
  if (!alumno) notFound()

  const [modulos, disena] = await Promise.all([cargarModulos(supabase, alumno), puedeDisenar(supabase)])
  const modulo = modulos.find((m) => m.letra.toLowerCase() === letra.toLowerCase())
  if (!modulo) notFound()
  const esNaming = modulo.letra === 'N'

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">{modulo.nombre}</h1>
        {modulo.subtitulo && <p className="text-sm text-slate-500">{modulo.subtitulo}</p>}
        <p className="mt-2 text-sm text-slate-600">
          <span className="font-semibold tabular-nums">{modulo.dominados}</span> de {modulo.programas.length} {esNaming ? 'etapas superadas' : 'programas superados'}
          {modulo.enCurso > 0 && <> · <span className="tabular-nums">{modulo.enCurso}</span> en curso</>}
        </p>
      </div>

      <ol className="space-y-3">
        {modulo.programas.map((p, i) => {
          const esActual = modulo.actual?.baseId === p.baseId
          const estado = ESTADO_MODULO[p.estado]
          return (
            <li
              key={p.baseId}
              className={`rounded-2xl border bg-white p-4 shadow-sm sm:p-5 ${esActual ? 'border-[var(--brand-primary)] ring-1 ring-[var(--brand-primary)]' : 'border-slate-200'}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {esNaming ? `Etapa ${i + 1}` : p.codigo}
                    {esActual && <span className="ml-2 text-[var(--brand-primary)]">· toca ahora</span>}
                  </p>
                  <p className="text-base font-semibold text-slate-800">{p.nombre}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className={`rounded-full px-2 py-0.5 font-medium ${estado.color}`}>{estado.texto}</span>
                    {p.href && <span>{textoUltimoDato(p.ultimoDato)}</span>}
                  </p>
                </div>
                <div className="shrink-0">
                  {p.href ? (
                    <Link
                      href={p.href}
                      className="inline-block rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 text-sm font-medium text-white hover:bg-[var(--brand-primary-dark)]"
                    >
                      {p.estado === 'dominado' ? 'Ver' : 'Trabajar'}
                    </Link>
                  ) : disena ? (
                    <BotonEmpezar alumnoId={alumnoId} programaBaseId={p.baseId} />
                  ) : (
                    <span className="text-xs text-slate-400">Lo empieza quien supervisa</span>
                  )}
                </div>
              </div>
              {p.avisos.length > 0 && (
                <ul className="mt-3 space-y-1">
                  {p.avisos.map((a) => (
                    <li key={a} className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
                      {a}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
