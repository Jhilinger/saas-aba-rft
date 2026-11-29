import Link from 'next/link'
import type { createClient } from '@/utils/supabase/server'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Pasos para poner en marcha a un alumno nuevo, en orden. Se muestra a quien
// diseña la intervención hasta que el alumno tiene su primera sesión
// registrada; los pasos anteriores son recomendaciones, no requisitos.
export default async function PuestaEnMarcha({ supabase, alumnoId }: { supabase: Supabase; alumnoId: string }) {
  const [
    { count: preferencias },
    { count: evaluacionesPref },
    { data: evaluaciones },
    { count: valoraciones },
    { count: programas },
    { data: bloquesAba },
    { data: bloquesRft },
  ] = await Promise.all([
    supabase.from('preferencias_alumno').select('id', { count: 'exact', head: true }).eq('alumno_id', alumnoId),
    supabase.from('evaluaciones_preferencia').select('id', { count: 'exact', head: true }).eq('alumno_id', alumnoId),
    supabase.from('entrevistas_iniciales').select('estado').eq('alumno_id', alumnoId).eq('estado', 'finalizada'),
    supabase.from('evaluaciones_iniciales').select('id', { count: 'exact', head: true }).eq('alumno_id', alumnoId),
    supabase
      .from('programas_alumno')
      .select('id', { count: 'exact', head: true })
      .eq('alumno_id', alumnoId)
      .in('estado', ['linea_base', 'adquisicion', 'mantenimiento']),
    supabase
      .from('bloques_ensayo')
      .select('id, conjuntos_estimulos_alumno!inner(programas_alumno!inner(alumno_id))')
      .eq('conjuntos_estimulos_alumno.programas_alumno.alumno_id', alumnoId)
      .limit(1),
    supabase
      .from('bloques_ensayo_rft')
      .select('id, programas_alumno!inner(alumno_id)')
      .eq('programas_alumno.alumno_id', alumnoId)
      .limit(1),
  ])

  const conSesiones = (bloquesAba?.length ?? 0) + (bloquesRft?.length ?? 0) > 0
  if (conSesiones) return null

  const base = `/dashboard/alumnos/${alumnoId}`
  const evaluada = (evaluaciones ?? []).length > 0
  const pasos = [
    { label: 'Preferencias', hecho: (preferencias ?? 0) + (evaluacionesPref ?? 0) > 0, href: `${base}/preferencias` },
    { label: 'Entrevista inicial', hecho: evaluada, href: `${base}/valoracion/entrevista` },
    {
      label: 'Punto de partida',
      hecho: (valoraciones ?? 0) > 0,
      href: `${base}/valoracion`,
    },
    { label: 'Programas en el PEI', hecho: (programas ?? 0) > 0, href: `${base}/pei` },
    { label: 'Primera sesión', hecho: false, href: `${base}/sesion` },
  ]
  const siguiente = pasos.findIndex((p) => !p.hecho)

  return (
    <nav aria-label="Puesta en marcha del alumno" className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-3 print:hidden">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-700">Puesta en marcha</p>
      <ol className="flex flex-wrap gap-2">
        {pasos.map((p, i) => (
          <li key={p.label}>
            <Link
              href={p.href}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                p.hecho
                  ? 'border-emerald-200 bg-white text-emerald-700'
                  : i === siguiente
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-white text-slate-500'
              }`}
            >
              <span>{p.hecho ? '✓' : i + 1}</span>
              {p.label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}
