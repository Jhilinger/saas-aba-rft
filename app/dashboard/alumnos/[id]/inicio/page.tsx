import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { cargarMantenimientoPendiente } from '../mantenimiento'
import { cargarAlertas } from '../../../cargar-alertas'
import { ALERTA } from '../../../alertas-progreso'
import { puedeDisenar } from '../../../permisos'
import { cargarModulos, rutaModulo } from '../modulos/cargar-modulos'
import { textoUltimoDato } from '../modulos/presentacion'

// La ficha del alumno (decidido con el usuario el 2026-12-17): sin PEI, solo los cuatro módulos
// (Naming, Operantes Relacionales, Lectura, Escritura), cada uno con lo que toca y su progreso.
// Encima, lo pendiente (sondas de mantenimiento y alertas de estancamiento); debajo, los enlaces a
// Progreso (general, con los informes) y a las preferencias del alumno
const COLOR_MODULO: Record<string, string> = { N: '#56a0ad', R: '#16566a', L: '#E07A5F', E: '#c2573d' }

export default async function InicioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: alumnoId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: alumno } = await supabase.from('alumnos').select('id, clinica_id').eq('id', alumnoId).single()
  if (!alumno) notFound()

  const disena = await puedeDisenar(supabase)
  const [modulos, { data: copias }, alertas] = await Promise.all([
    cargarModulos(supabase, alumno),
    supabase.from('programas_alumno').select('id, nombre, tipo, estado').eq('alumno_id', alumnoId),
    disena ? cargarAlertas(supabase, [alumnoId]) : Promise.resolve([]),
  ])
  const mantenimiento = await cargarMantenimientoPendiente(supabase, copias ?? [])
  const pendientes = [
    ...mantenimiento.map((m) => ({ texto: `Sonda de mantenimiento de las ${m.semanas} semanas: ${m.nombre}`, href: `/dashboard/tomar-datos/rft/${m.id}` })),
    ...alertas.map((u) => ({
      texto: `${u.alertas.map((a) => ALERTA[a.tipo].titulo).join(', ')}: ${u.programaNombre} (${u.unidad})`,
      href: u.tipo === 'rft' ? `/dashboard/programas-rft/${u.programaId}` : `/dashboard/programas/${u.programaId}`,
    })),
  ]
  const base = `/dashboard/alumnos/${alumnoId}`

  return (
    <div className="space-y-6">
      {pendientes.length > 0 && (
        <ul className="space-y-1">
          {pendientes.slice(0, 3).map((a) => (
            <li key={`${a.href}-${a.texto}`}>
              <Link href={a.href} className="block rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 hover:bg-amber-100">
                {a.texto}
              </Link>
            </li>
          ))}
          {pendientes.length > 3 && <li className="px-3 text-xs text-slate-500">y {pendientes.length - 3} avisos más</li>}
        </ul>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {modulos.map((m) => {
          const total = m.programas.length
          const pct = total ? Math.round((m.dominados / total) * 100) : 0
          const color = COLOR_MODULO[m.letra] ?? 'var(--brand-primary)'
          return (
            <Link
              key={m.letra}
              href={rutaModulo(alumnoId, m.letra)}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 border-t-4 bg-white p-5 shadow-sm hover:border-[var(--brand-primary)]"
              style={{ borderTopColor: color }}
            >
              <div>
                <p className="text-lg font-semibold text-slate-800">{m.nombre}</p>
                {m.subtitulo && <p className="text-xs text-slate-500">{m.subtitulo}</p>}
              </div>
              <div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${m.dominados} de ${total} superados`}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                </div>
                <p className="mt-1 text-xs text-slate-500 tabular-nums">
                  {m.dominados} de {total} {m.letra === 'N' ? 'etapas superadas' : total === 1 ? 'superado' : 'superados'}
                  {m.enCurso > 0 && ` · ${m.enCurso} en curso`}
                </p>
              </div>
              <div className="mt-auto text-sm">
                {m.actual ? (
                  <p className="text-slate-700">
                    <span className="text-slate-400">{m.actual.estado === 'adquisicion' ? 'En curso: ' : 'Siguiente: '}</span>
                    {m.actual.nombre}
                  </p>
                ) : (
                  <p className="text-emerald-700">Módulo completado</p>
                )}
                <p className="text-xs text-slate-400">{textoUltimoDato(m.ultimoDato)}</p>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <Link href={`${base}/progreso`} className="font-medium text-indigo-600 hover:underline">
          📈 Progreso e informes
        </Link>
        <Link href={`${base}/preferencias`} className="font-medium text-indigo-600 hover:underline">
          ⭐ Preferencias del alumno
        </Link>
      </div>
    </div>
  )
}
