import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { puedeDisenar } from '../../../../permisos'
import { cargarModulos } from '../cargar-modulos'
import TarjetaPrograma, { type DatosTarjetaPrograma, type IconoPrograma } from '../tarjeta-programa'
import FranjaArea from '../../../../franja-area'
import { TONO_AREA, type Tono } from '../../../../tono-area'

// Un área del alumno, a la que se entra desde su círculo de la ficha: sus programas. En Naming,
// las cuatro etapas hacia una sola meta (imitación motora, vocal, oyente y naming); en AARRing
// (los operantes relacionales), los marcos; Lectoescritura reúne los módulos de Lectura y de
// Escritura. Los avisos de secuencia y requisitos no bloquean. Arriba, la franja del color del
// área; cada programa, una tarjeta con su icono y la barra partida por fases, que lleva a su
// página (usuario, 2026-12-19: «mezcla» de las maquetas, en lugar de un círculo por programa)
const VERDE = TONO_AREA.naming
const AZUL = TONO_AREA.aarring
const ROJO = TONO_AREA.lectoescritura
// Nombres cortos de los programas de Naming (usuario, 2026-12-18): las etapas no van en
// orden obligado (se puede trabajar el naming como prueba o para ver si emerge)
const NOMBRE_CORTO: Record<string, string> = { N1: 'Imitación motora', N2: 'Imitación vocal', N3: 'Oyente', N4: 'Naming' }
// Icono de cada programa: los de Naming, uno a uno; en las demás áreas, el del módulo
const ICONO_CODIGO: Record<string, IconoPrograma> = { N1: 'mano', N2: 'voz', N3: 'oido', N4: 'nombre' }
const ICONO_LETRA: Record<string, IconoPrograma> = { N: 'nombre', R: 'relacion', L: 'libro', E: 'lapiz' }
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
  n: { letras: ['N'], subtitulo: 'Aprender a nombrar', tono: VERDE },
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

  // Cada programa, una tarjeta; sin orden marcado (cualquier programa se puede trabajar)
  const tarjetas: DatosTarjetaPrograma[] = deArea.flatMap((m) =>
    m.programas.map((p) => ({
      baseId: p.baseId,
      nombre: nombreCorto(p.codigo, p.nombre),
      pct: p.pct,
      estado: p.estado,
      href: p.href,
      avisos: p.avisos,
      icono: (p.codigo && ICONO_CODIGO[p.codigo]) || ICONO_LETRA[m.letra] || 'nombre',
      partes: p.fases?.partes ?? null,
    }))
  )
  // Avance del área: la media del de sus programas (como en la ficha)
  const pct = tarjetas.length ? Math.round(tarjetas.reduce((s, t) => s + (t.estado === 'dominado' ? 100 : t.pct), 0) / tarjetas.length) : 0

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <FranjaArea tono={area.tono} titulo={titulo} subtitulo={subtitulo} pct={pct} />
      <ol className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        {tarjetas.map((t) => (
          <TarjetaPrograma key={t.baseId} p={t} alumnoId={alumnoId} disena={disena} tono={area.tono} />
        ))}
      </ol>
    </div>
  )
}
