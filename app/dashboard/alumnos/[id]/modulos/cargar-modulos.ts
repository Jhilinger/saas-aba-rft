import type { createClient } from '@/utils/supabase/server'
import { cargarEstructuraCurriculo } from '../../../curriculo/estructura-servidor'
import { calcularAvisosSecuencia } from '../../../curriculo/secuencia'
import { cargarProgresoAlumno } from '../progreso/cargar-progreso'
import type { EstadoPrograma } from '../progreso/progreso-curriculo'
import type { ResumenFases } from '../../../fases-programa'
import { cargarFasesAlumno } from './fases-alumno'

type Supabase = Awaited<ReturnType<typeof createClient>>

// La ficha del alumno por módulos (decidido con el usuario el 2026-12-17): sin PEI, el terapeuta
// elige un módulo (Naming, Operantes Relacionales, Lectura, Escritura) y trabaja sus programas y
// fases. Cada módulo es un nivel del currículo con letra; cada dominio, el hueco de un programa.
// Parte del progreso del alumno (estados del PEI y del punto de partida) y le añade los avisos de
// secuencia y de requisitos (nunca bloquean) y la fecha del último dato.

export type ProgramaModulo = {
  baseId: string
  codigo: string | null
  nombre: string
  // Dominio del programa: en Naming, el grupo de categorías (subtítulo en la página del área)
  grupo: string
  estado: EstadoPrograma
  // Copia del programa en el alumno (si ya se empezó) y su página
  href: string | null
  ultimoDato: string | null
  avisos: string[]
  // Fases superadas (null si aún no se ha empezado o no tiene fases que contar)
  fases: ResumenFases | null
  // Avance: fases superadas sobre el total; superado = 100; sin empezar = 0
  pct: number
}

export type Modulo = {
  numero: number
  letra: string
  nombre: string
  subtitulo: string | null
  programas: ProgramaModulo[]
  dominados: number
  enCurso: number
  // Avance del módulo: la media del de sus programas (cada programa pesa lo mismo)
  pct: number
  ultimoDato: string | null
  // El que toca: el primero en curso; si no hay, el primero sin empezar
  actual: ProgramaModulo | null
}

// Avance del módulo: la media del de sus programas. En el Naming, las categorías dadas por aprendidas
// entre las empezadas (usuario, 2026-12-22): una categoría no termina sola, siempre caben más sets
export function pctModulo(letra: string, lista: ProgramaModulo[]) {
  if (letra === 'N') {
    const empezadas = lista.filter((p) => p.href)
    return empezadas.length ? Math.round((empezadas.filter((p) => p.estado === 'dominado').length / empezadas.length) * 100) : 0
  }
  return lista.length ? Math.round(lista.reduce((s, p) => s + p.pct, 0) / lista.length) : 0
}

export const rutaModulo = (alumnoId: string, letra: string) => `/dashboard/alumnos/${alumnoId}/modulos/${letra.toLowerCase()}`

export async function cargarModulos(supabase: Supabase, alumno: { id: string; clinica_id: string | null }): Promise<Modulo[]> {
  const estructura = await cargarEstructuraCurriculo(supabase)
  const [progreso, { data: copias }, { data: requisitos }, fases] = await Promise.all([
    cargarProgresoAlumno(supabase, alumno, estructura),
    supabase
      .from('programas_alumno')
      .select('id, tipo, programa_base_id, conjuntos_estimulos_alumno(bloques_ensayo(fecha))')
      .eq('alumno_id', alumno.id)
      .order('fecha', { referencedTable: 'conjuntos_estimulos_alumno.bloques_ensayo', ascending: false })
      .limit(1, { referencedTable: 'conjuntos_estimulos_alumno.bloques_ensayo' }),
    supabase.from('requisitos_programa').select('programa_base_id, requisito_id'),
    cargarFasesAlumno(supabase, alumno.id),
  ])

  // Último dato de cada programa (ABA por sus conjuntos; RFT por sus bloques)
  const ultimo = new Map<string, string>()
  for (const c of copias ?? []) {
    const f = c.conjuntos_estimulos_alumno.flatMap((x) => x.bloques_ensayo.map((b) => b.fecha)).sort().at(-1)
    if (f && c.programa_base_id) ultimo.set(c.programa_base_id, f)
  }
  const rft = (copias ?? []).filter((c) => c.tipo === 'rft' && c.programa_base_id)
  if (rft.length) {
    const { data: bloques } = await supabase
      .from('bloques_ensayo_rft')
      .select('programa_alumno_id, fecha')
      .in('programa_alumno_id', rft.map((c) => c.id))
      .order('fecha', { ascending: false })
      .limit(1000)
    const basePorCopia = new Map(rft.map((c) => [c.id, c.programa_base_id!]))
    for (const b of bloques ?? []) {
      const base = basePorCopia.get(b.programa_alumno_id)!
      if (!ultimo.has(base)) ultimo.set(base, b.fecha)
    }
  }

  // Un programa empezado con todas sus fases superadas cuenta como superado (usuario,
  // 2026-12-18), aunque su estado guardado siga en curso
  const fasesDe = (p: { id: string; href: string | null }) => (p.href ? (fases.get(p.id) ?? null) : null)
  const estadoDe = (p: { id: string; href: string | null; estado: EstadoPrograma }): EstadoPrograma => {
    const f = fasesDe(p)
    // Naming: solo cuando el terapeuta da la categoría por aprendida (usuario, 2026-12-22)
    return f && !f.naming && f.total > 0 && f.hechas >= f.total ? 'dominado' : p.estado
  }
  const programas = progreso.niveles.flatMap((n) => n.dominios.flatMap((d) => d.programas))
  const nombre = new Map(programas.map((p) => [p.id, p.codigo ? `${p.codigo} ${p.nombre}` : p.nombre]))
  const dominados = new Set(programas.filter((p) => estadoDe(p) === 'dominado').map((p) => p.id))
  const requisitosDe = new Map<string, string[]>()
  for (const r of requisitos ?? []) requisitosDe.set(r.programa_base_id, [...(requisitosDe.get(r.programa_base_id) ?? []), r.requisito_id])
  const avisosSecuencia = calcularAvisosSecuencia(progreso.niveles)
  // Alumno sin ningún progreso: no se avisan los requisitos (saldrían en casi todos), como la secuencia
  const sinProgreso = progreso.niveles.every((n) => !n.porcentaje && n.dominios.every((d) => !d.porcentaje))

  const letraDe = new Map(estructura.niveles.map((n) => [n.numero, n.letra ?? null]))
  return progreso.niveles.flatMap((n) => {
    const letra = letraDe.get(n.numero)
    if (!letra) return []
    const lista: ProgramaModulo[] = n.dominios.flatMap((d) =>
      d.programas.map((p) => {
        const f = fasesDe(p)
        const estado = estadoDe(p)
        return {
        baseId: p.id,
        codigo: p.codigo,
        nombre: p.nombre,
        grupo: d.nombre,
        estado,
        href: p.href,
        ultimoDato: ultimo.get(p.id) ?? null,
        avisos: estado === 'dominado' ? [] : [
          ...(avisosSecuencia.has(d.id) ? [avisosSecuencia.get(d.id)!] : []),
          ...(sinProgreso ? [] : (requisitosDe.get(p.id) ?? []).filter((r) => !dominados.has(r) && nombre.has(r)).map((r) => `Requisito previo sin dominar: ${nombre.get(r)}`)),
        ],
        fases: f,
        pct: estado === 'dominado' ? 100 : f?.naming ? 0 : f && f.total ? Math.round((f.hechas / f.total) * 100) : 0,
        }
      })
    )
    if (!lista.length) return []
    return [{
      numero: n.numero,
      letra,
      nombre: n.nombre,
      subtitulo: n.subtitulo ?? null,
      programas: lista,
      dominados: lista.filter((p) => p.estado === 'dominado').length,
      enCurso: lista.filter((p) => p.estado === 'adquisicion').length,
      pct: pctModulo(letra, lista),
      ultimoDato: lista.map((p) => p.ultimoDato).filter((f): f is string => !!f).sort().at(-1) ?? null,
      actual: lista.find((p) => p.estado === 'adquisicion') ?? lista.find((p) => p.estado === 'sin_ensenar') ?? null,
    }]
  })
}
