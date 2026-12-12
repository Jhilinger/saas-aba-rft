import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { cargarProgresoAlumno } from '../progreso/cargar-progreso'
import { cargarSesion } from '../../../sesion-hoy'
import { cargarMantenimientoPendiente } from '../mantenimiento'
import PuestaEnMarcha from '../puesta-en-marcha'
import { puedeDisenar } from '../../../permisos'

// «Inicio» del alumno (la ficha): lo pendiente, la sesión de hoy y los accesos a
// PEI, punto de partida, progreso y preferencias; debajo, lo aprendido del
// currículo de un vistazo, con la forma del logo. Entre los dos corchetes, un cuadrado por programa del currículo: el nivel 1
// en las filas de abajo, de izquierda a derecha, y encima los niveles 2, 3 y 4.
// Solo se rellenan los dominados, en intervención o en el punto de partida; el
// detalle está en «Progreso»

// Un tono del color del logo por nivel (más oscuro cuanto más alto)
const TONO_NIVEL: Record<number, string> = { 1: '#8fc3cc', 2: '#56a0ad', 3: '#2a7a8a', 4: '#16566a', 5: '#0b3442' }
const VACIO = '#e2e8f0'

export default async function InicioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: alumnoId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: alumno } = await supabase.from('alumnos').select('id, clinica_id, nombre_anonimizado').eq('id', alumnoId).single()
  if (!alumno) notFound()

  const disena = await puedeDisenar(supabase)
  const [{ niveles }, [sesion], { data: delPei }] = await Promise.all([
    cargarProgresoAlumno(supabase, alumno),
    cargarSesion(supabase, [{ id: alumno.id, nombre_anonimizado: alumno.nombre_anonimizado }], disena),
    supabase.from('programas_alumno').select('id, nombre, tipo, estado').eq('alumno_id', alumnoId),
  ])
  const mantenimiento = await cargarMantenimientoPendiente(supabase, delPei ?? [])
  // Lo pendiente, como mucho tres avisos: primero las sondas de mantenimiento
  const pendientes = [
    ...mantenimiento.map((m) => ({ texto: `Sonda de mantenimiento de las ${m.semanas} semanas: ${m.nombre}`, href: `/dashboard/tomar-datos/rft/${m.id}` })),
    ...(sesion?.avisos ?? []),
  ]
  const enCurso = (sesion?.activos.length ?? 0) + (sesion?.mantenimiento.length ?? 0)
  const base = `/dashboard/alumnos/${alumnoId}`
  const ACCESOS = [
    { href: `${base}/pei`, titulo: 'PEI', texto: 'Programas que se trabajan', icono: '📋' },
    { href: `${base}/valoracion`, titulo: 'Punto de partida', texto: 'Entrevista inicial y valoración', icono: '🧭' },
    { href: `${base}/progreso`, titulo: 'Progreso', texto: 'Resumen, evolución e informes', icono: '📈' },
    { href: `${base}/preferencias`, titulo: 'Preferencias', texto: 'Reforzadores e intereses', icono: '⭐' },
  ]
  const programas = niveles.flatMap((n) =>
    n.dominios.flatMap((d) => d.programas.map((p) => ({ nivel: n.numero, codigo: p.codigo, nombre: p.nombre, aprendido: p.estado === 'dominado' })))
  )
  const total = programas.length
  const aprendidos = programas.filter((p) => p.aprendido).length

  // Cuadrícula casi cuadrada (156 programas → 13 × 12), llenada desde abajo
  const columnas = Math.max(1, Math.ceil(Math.sqrt(total)))
  const filas = Math.max(1, Math.ceil(total / columnas))
  const celdas: ((typeof programas)[number] | null)[] = Array.from({ length: filas * columnas }, () => null)
  programas.forEach((p, i) => {
    const fila = filas - 1 - Math.floor(i / columnas)
    celdas[fila * columnas + (i % columnas)] = p
  })

  const porNivel = niveles
    .map((n) => {
      const del = programas.filter((p) => p.nivel === n.numero)
      return { numero: n.numero, nombre: n.nombre, total: del.length, aprendidos: del.filter((p) => p.aprendido).length }
    })
    .filter((n) => n.total > 0)

  return (
    <div className="space-y-6">
      {disena && <PuestaEnMarcha supabase={supabase} alumnoId={alumnoId} />}

      {pendientes.length > 0 && (
        <ul className="space-y-1">
          {pendientes.slice(0, 3).map((a) => (
            <li key={`${a.href}-${a.texto}`}>
              <Link href={a.href} className="block rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 hover:bg-amber-100">
                {a.texto}
              </Link>
            </li>
          ))}
          {pendientes.length > 3 && <li className="px-3 text-xs text-slate-500">y {pendientes.length - 3} avisos más en el PEI</li>}
        </ul>
      )}

      <div className="flex flex-col items-center gap-6 rounded-2xl border border-slate-200 bg-white px-4 py-8 sm:px-8">
        <div className="text-center">
          <p className="text-3xl font-bold text-[var(--brand-primary)] tabular-nums">
            {aprendidos} <span className="text-lg font-medium text-slate-500">de {total} programas aprendidos</span>
          </p>
        </div>

        {/* Los corchetes del logo y, dentro, el currículo */}
        <div className="flex w-full max-w-md items-stretch gap-2 sm:gap-3" role="img" aria-label={`${aprendidos} de ${total} programas del currículo aprendidos`}>
          <span aria-hidden className="w-[7%] shrink-0 rounded-l-lg border-y-[9px] border-l-[9px] border-[#0F4C5C] sm:border-y-[12px] sm:border-l-[12px]" />
          <div className="grid flex-1 gap-[3px] py-[10px] sm:gap-1 sm:py-3" style={{ gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))` }}>
            {celdas.map((c, i) =>
              c ? (
                <span
                  key={i}
                  title={`${c.codigo ? `${c.codigo} · ` : ''}${c.nombre}${c.aprendido ? ' · aprendido' : ''}`}
                  className="aspect-square rounded-[3px]"
                  style={{ background: c.aprendido ? TONO_NIVEL[c.nivel] ?? TONO_NIVEL[4] : VACIO }}
                />
              ) : (
                <span key={i} className="aspect-square" />
              )
            )}
          </div>
          <span aria-hidden className="w-[7%] shrink-0 rounded-r-lg border-y-[9px] border-r-[9px] border-[#E07A5F] sm:border-y-[12px] sm:border-r-[12px]" />
        </div>

        <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-slate-600">
          {[...porNivel].reverse().map((n) => (
            <li key={n.numero} className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm" style={{ background: TONO_NIVEL[n.numero] ?? TONO_NIVEL[4] }} />
              Bloque {n.numero}: <span className="tabular-nums">{n.aprendidos}/{n.total}</span>
            </li>
          ))}
        </ul>
        <p className="max-w-md text-center text-xs text-slate-500">
          Un cuadrado por programa del currículo: el bloque 1 abajo y el 5 arriba. Están rellenos los aprendidos, en la intervención o ya en el punto de partida.
        </p>
      </div>

      <Link
        href={`${base}/sesion`}
        className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--brand-primary)] px-5 py-4 text-white shadow-sm hover:bg-[var(--brand-primary-dark)]"
      >
        <span>
          <span className="block text-lg font-semibold">▶ Tomar datos</span>
          <span className="block text-sm text-white/80">{enCurso ? `${enCurso} programas en curso` : 'Sin programas en curso todavía'}</span>
        </span>
        <span aria-hidden className="text-2xl">→</span>
      </Link>

      <div className="grid grid-cols-2 gap-3">
        {ACCESOS.map((a) => (
          <Link key={a.href} href={a.href} className="flex flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-[var(--brand-primary)] sm:p-5">
            <span aria-hidden className="text-2xl">{a.icono}</span>
            <span className="text-base font-semibold text-slate-800">{a.titulo}</span>
            <span className="text-xs text-slate-500">{a.texto}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
