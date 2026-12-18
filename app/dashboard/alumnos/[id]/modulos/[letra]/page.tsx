import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { puedeDisenar } from '../../../../permisos'
import { cargarModulos } from '../cargar-modulos'
import CirculoPrograma, { type DatosCirculoPrograma } from '../circulo-programa'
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
// Nombres cortos en los círculos de Naming (usuario, 2026-12-18): las etapas no van en
// orden obligado (se puede trabajar el naming como prueba o para ver si emerge)
const NOMBRE_CORTO: Record<string, string> = { N1: 'Imitación motora', N2: 'Imitación vocal', N3: 'Oyente', N4: 'Naming' }
// En AARRing, el marco sin «Derivar Relaciones (de)» y sin paréntesis (usuario, 2026-12-18)
const NOMBRE_CORTO_POR_NOMBRE: Record<string, string> = {
  'Flexibilidad y Fluidez Cognitiva': 'Flexibilidad cognitiva',
  'Comprensión Relacional': 'Comprensión relacional',
}
function nombreCorto(codigo: string | null, nombre: string) {
  if (codigo && NOMBRE_CORTO[codigo]) return NOMBRE_CORTO[codigo]
  const sin = nombre.replace(/^Derivar Relaciones (de )?/i, '').replace(/\s*\(.*\)\s*$/, '').trim()
  const corto = NOMBRE_CORTO_POR_NOMBRE[sin] ?? sin
  return corto.charAt(0).toUpperCase() + corto.slice(1)
}
const AREAS: Record<string, { letras: string[]; titulo?: string; subtitulo?: string; tono: Tono }> = {
  n: { letras: ['N'], subtitulo: 'Aprender a nombrar', tono: AMARILLO },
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

  // Cada programa, un círculo con su porcentaje; sin resumen escrito ni orden marcado (el
  // porcentaje ya lo dice y cualquier programa se puede trabajar)
  const circulos: DatosCirculoPrograma[] = deArea.flatMap((m) =>
    m.programas.map((p) => ({
      baseId: p.baseId,
      nombre: nombreCorto(p.codigo, p.nombre),
      pct: p.pct,
      estado: p.estado,
      href: p.href,
      avisos: p.avisos,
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
      </div>
      <ol className={`mx-auto grid gap-x-4 gap-y-8 sm:gap-x-6 ${rejilla}`}>
        {circulos.map((c) => (
          <CirculoPrograma key={c.baseId} p={c} alumnoId={alumnoId} disena={disena} color={area.tono.color} tinta={area.tono.tinta} />
        ))}
      </ol>
    </div>
  )
}
