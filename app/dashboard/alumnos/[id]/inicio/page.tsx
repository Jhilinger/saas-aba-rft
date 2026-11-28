import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { cargarProgresoAlumno } from '../progreso/cargar-progreso'

// «Inicio» del alumno: lo aprendido del currículo de un vistazo, con la forma del
// logo. Entre los dos corchetes, un cuadrado por programa del currículo: el nivel 1
// en las filas de abajo, de izquierda a derecha, y encima los niveles 2, 3 y 4.
// Solo se rellenan los dominados, en intervención o en el punto de partida; el
// detalle está en «Progreso»

// Un tono del color del logo por nivel (más oscuro cuanto más alto)
const TONO_NIVEL: Record<number, string> = { 1: '#7fb7c1', 2: '#3f8f9e', 3: '#1a6677', 4: '#0b3a47' }
const VACIO = '#e2e8f0'

export default async function InicioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: alumnoId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: alumno } = await supabase.from('alumnos').select('id, clinica_id, nombre_anonimizado').eq('id', alumnoId).single()
  if (!alumno) notFound()

  const { niveles } = await cargarProgresoAlumno(supabase, alumno)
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
              Nivel {n.numero}: <span className="tabular-nums">{n.aprendidos}/{n.total}</span>
            </li>
          ))}
        </ul>
        <p className="max-w-md text-center text-xs text-slate-500">
          Un cuadrado por programa del currículo: el nivel 1 abajo y el 4 arriba. Están rellenos los aprendidos, en la intervención o ya en el punto de partida.
        </p>
      </div>
      <p className="text-center">
        <Link href={`/dashboard/alumnos/${alumnoId}/progreso`} className="text-sm font-medium text-[var(--brand-primary)] hover:underline">
          Ver el detalle en Progreso →
        </Link>
      </p>
    </div>
  )
}
