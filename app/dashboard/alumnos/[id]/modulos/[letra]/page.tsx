import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { puedeDisenar } from '../../../../permisos'
import { cargarModulos, type ProgramaModulo } from '../cargar-modulos'
import CirculoPrograma, { type DatosCirculoPrograma } from '../circulo-programa'
import { textoUltimoDato } from '../presentacion'
import { COLOR_MODULO } from '../../../../../logo-circulos'

// Un área del alumno, a la que se entra desde su círculo de la ficha: su camino de programas,
// con el que toca marcado. En Naming, los programas son las cuatro etapas hacia una sola meta
// (imitación motora, vocal, oyente y naming); en AARRing (los operantes relacionales),
// Coordinación va primero y los demás marcos pueden ir en paralelo; Lectoescritura reúne los
// módulos de Lectura y de Escritura. Los avisos de secuencia y requisitos no bloquean. Cada
// programa lleva a su página, con sus fases. Cada programa es un círculo del color del área
// con su porcentaje de fases (usuario, 2026-12-18)
type Tono = { color: string; tinta: string }
const AMARILLO: Tono = { color: COLOR_MODULO.naming, tinta: '#111111' }
const AZUL: Tono = { color: COLOR_MODULO.aarring, tinta: '#ffffff' }
const ROJO: Tono = { color: COLOR_MODULO.lectoescritura, tinta: '#ffffff' }
const AREAS: Record<string, { letras: string[]; titulo?: string; subtitulo?: string; tono: Tono }> = {
  n: { letras: ['N'], tono: AMARILLO },
  r: { letras: ['R'], titulo: 'AARRing', subtitulo: 'Operantes relacionales', tono: AZUL },
  le: { letras: ['L', 'E'], titulo: 'Lectoescritura', subtitulo: 'Lectura y escritura', tono: ROJO },
  l: { letras: ['L'], tono: ROJO },
  e: { letras: ['E'], tono: ROJO },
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

  // Resumen del área: en Lectoescritura, Lectura y Escritura juntas (como su círculo en la ficha)
  const programas = deArea.flatMap((m) => m.programas)
  const actuales = new Set(deArea.map((m) => m.actual?.baseId).filter(Boolean))
  const dominados = deArea.reduce((s, m) => s + m.dominados, 0)
  const enCurso = deArea.reduce((s, m) => s + m.enCurso, 0)
  const pct = programas.length ? Math.round(programas.reduce((s, p) => s + p.pct, 0) / programas.length) : 0
  const esNaming = deArea.length === 1 && deArea[0].letra === 'N'
  const circulos: DatosCirculoPrograma[] = deArea.flatMap((m) =>
    m.programas.map((p, i) => ({
      baseId: p.baseId,
      etiqueta: esNaming ? `Etapa ${i + 1}` : deArea.length > 1 ? m.nombre : (p.codigo ?? ''),
      nombre: p.nombre,
      pct: p.pct,
      estado: p.estado,
      href: p.href,
      detalle: detalle(p, disena),
      avisos: p.avisos,
      actual: actuales.has(p.baseId),
    }))
  )
  // Naming (4) y Lectoescritura (2) en una fila; AARRing (12) en rejilla
  const rejilla =
    circulos.length <= 2
      ? 'grid-cols-2 max-w-md'
      : circulos.length <= 4
        ? 'grid-cols-2 sm:grid-cols-4 max-w-4xl'
        : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 max-w-4xl'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">{titulo}</h1>
        {subtitulo && <p className="text-sm text-slate-500">{subtitulo}</p>}
        <p className="mt-2 text-sm text-slate-600">
          <span className="font-semibold tabular-nums">{dominados}</span> de {programas.length}{' '}
          {esNaming ? 'etapas superadas' : programas.length === 1 ? 'programa superado' : 'programas superados'}
          {enCurso > 0 && (
            <>
              {' '}
              · <span className="tabular-nums">{enCurso}</span> en curso
            </>
          )}{' '}
          · <span className="font-semibold tabular-nums">{pct}%</span> del camino
        </p>
      </div>
      <ol className={`mx-auto grid gap-x-4 gap-y-8 sm:gap-x-6 ${rejilla}`}>
        {circulos.map((c) => (
          <CirculoPrograma key={c.baseId} p={c} alumnoId={alumnoId} disena={disena} color={area.tono.color} tinta={area.tono.tinta} />
        ))}
      </ol>
    </div>
  )
}

function detalle(p: ProgramaModulo, disena: boolean) {
  if (!p.href) return disena ? 'Sin empezar · toca para empezar' : 'Sin empezar · lo empieza quien supervisa'
  const fases = p.fases ? `${p.fases.hechas} de ${p.fases.total} fases` : p.estado === 'dominado' ? 'Superado' : 'En curso'
  return `${p.estado === 'dominado' && p.fases ? 'Superado' : fases} · ${textoUltimoDato(p.ultimoDato)}`
}
