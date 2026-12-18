import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { puedeDisenar } from '../../../../permisos'
import { cargarModulos, type Modulo } from '../cargar-modulos'
import BotonEmpezar from '../boton-empezar'
import { ESTADO_MODULO, textoUltimoDato } from '../presentacion'

// Un área del alumno, a la que se entra desde su círculo de la ficha: su camino de programas,
// con el que toca marcado. En Naming, los programas son las cuatro etapas hacia una sola meta
// (imitación motora, vocal, oyente y naming); en AARRing (los operantes relacionales),
// Coordinación va primero y los demás marcos pueden ir en paralelo; Lectoescritura reúne los
// módulos de Lectura y de Escritura. Los avisos de secuencia y requisitos no bloquean. Cada
// programa lleva a su página, con sus fases
const AREAS: Record<string, { letras: string[]; titulo?: string; subtitulo?: string }> = {
  n: { letras: ['N'] },
  r: { letras: ['R'], titulo: 'AARRing', subtitulo: 'Operantes relacionales' },
  le: { letras: ['L', 'E'], titulo: 'Lectoescritura', subtitulo: 'Lectura y escritura' },
  l: { letras: ['L'] },
  e: { letras: ['E'] },
}

export default async function ModuloPage({ params }: { params: Promise<{ id: string; letra: string }> }) {
  const { id: alumnoId, letra } = await params
  const area = AREAS[letra.toLowerCase()]
  if (!area) notFound()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: alumno } = await supabase.from('alumnos').select('id, clinica_id').eq('id', alumnoId).single()
  if (!alumno) notFound()

  const [modulos, disena] = await Promise.all([cargarModulos(supabase, alumno), puedeDisenar(supabase)])
  const deArea = area.letras.flatMap((l) => modulos.filter((m) => m.letra === l))
  if (!deArea.length) notFound()
  const titulo = area.titulo ?? deArea[0].nombre
  const subtitulo = area.subtitulo ?? deArea[0].subtitulo

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">{titulo}</h1>
        {subtitulo && <p className="text-sm text-slate-500">{subtitulo}</p>}
      </div>
      {deArea.map((m) => (
        <Camino key={m.letra} modulo={m} alumnoId={alumnoId} disena={disena} conTitulo={deArea.length > 1} />
      ))}
    </div>
  )
}

function Camino({ modulo, alumnoId, disena, conTitulo }: { modulo: Modulo; alumnoId: string; disena: boolean; conTitulo: boolean }) {
  const esNaming = modulo.letra === 'N'
  return (
    <section className="space-y-3">
      <div>
        {conTitulo && <h2 className="text-lg font-bold text-slate-800">{modulo.nombre}</h2>}
        <p className="text-sm text-slate-600">
          <span className="font-semibold tabular-nums">{modulo.dominados}</span> de {modulo.programas.length}{' '}
          {esNaming ? 'etapas superadas' : modulo.programas.length === 1 ? 'programa superado' : 'programas superados'}
          {modulo.enCurso > 0 && (
            <>
              {' '}
              · <span className="tabular-nums">{modulo.enCurso}</span> en curso
            </>
          )}{' '}
          · <span className="font-semibold tabular-nums">{modulo.pct}%</span> del camino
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
                    {p.fases && p.estado !== 'dominado' && (
                      <span className="font-medium text-slate-700 tabular-nums">
                        {p.fases.hechas} de {p.fases.total} fases · {p.pct}%
                      </span>
                    )}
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
    </section>
  )
}
