import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { cargarProgresoAlumno } from '../progreso/cargar-progreso'
import { textoResultado } from '../valoracion/entrevista/resultado'
import ResumenClient, { type CeldaResumen, type DominioResumen, type FaseCelda, type PuntoEvolucion } from './resumen-client'

// Resumen del alumno respecto al currículo, de un vistazo (al estilo de las
// rejillas de VB-MAPP, ABLLS y PEAK): tarjetas, barras por nivel, rejilla de
// un cuadro por programa (los relacionales, partidos por fases) y evolución
const FASES = ['entrenamiento', 'test_mutuo', 'test_combinatorio', 'transformacion_funciones']
const fasesDe = (secuencia: unknown): string[] => {
  if (!Array.isArray(secuencia)) return []
  const presentes = new Set(secuencia.map((p) => (p as { fase?: string })?.fase).filter((f): f is string => !!f))
  return FASES.filter((f) => presentes.has(f))
}

export default async function ResumenPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: alumnoId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: alumno } = await supabase.from('alumnos').select('id, clinica_id, nombre_anonimizado').eq('id', alumnoId).single()
  if (!alumno) notFound()

  const [{ niveles }, { data: asignados }, { data: bases }, { data: entrevistas }] = await Promise.all([
    cargarProgresoAlumno(supabase, alumno),
    supabase.from('programas_alumno').select('id, programa_base_id, estado, tipo, fecha_dominio, secuencia_rft').eq('alumno_id', alumnoId),
    supabase.from('programas_base').select('id, secuencia_rft').eq('tipo', 'rft').eq('activo', true),
    supabase
      .from('entrevistas_iniciales')
      .select('created_at, finalizada_at, dominio_recomendado, lagunas, pendientes')
      .eq('alumno_id', alumnoId)
      .eq('estado', 'finalizada')
      .order('created_at', { ascending: false })
      .limit(1),
  ])

  const idsRft = (asignados ?? []).filter((a) => a.tipo === 'rft').map((a) => a.id)
  const [{ data: dominiosFase }, { data: bloques }] = idsRft.length
    ? await Promise.all([
        supabase.from('dominio_rft_fases').select('programa_alumno_id, fase, dominado').in('programa_alumno_id', idsRft),
        supabase.from('bloques_ensayo_rft').select('programa_alumno_id, fase').in('programa_alumno_id', idsRft),
      ])
    : [{ data: [] }, { data: [] }]

  const asignadoPorBase = new Map((asignados ?? []).filter((a) => a.programa_base_id).map((a) => [a.programa_base_id!, a]))
  const secuenciaBase = new Map((bases ?? []).map((b) => [b.id, b.secuencia_rft]))
  const faseDominada = new Set((dominiosFase ?? []).filter((d) => d.dominado).map((d) => `${d.programa_alumno_id}|${d.fase}`))
  const faseTrabajada = new Set([...(bloques ?? []), ...(dominiosFase ?? [])].map((b) => `${b.programa_alumno_id}|${b.fase}`))

  const dominios: DominioResumen[] = niveles.flatMap((n) =>
    n.dominios
      .filter((d) => d.total > 0)
      .map((d) => ({
        codigo: d.codigo,
        nombre: d.nombre,
        nivel: n.numero,
        celdas: d.programas.map((p): CeldaResumen => {
          const a = asignadoPorBase.get(p.id)
          const estado: CeldaResumen['estado'] =
            p.estado === 'dominado' ? (a && (a.estado === 'dominado' || a.estado === 'mantenimiento') ? 'intervencion' : 'partida') : p.estado === 'adquisicion' ? 'adquisicion' : 'sin'
          let fases: FaseCelda[] | undefined
          if (p.tipo === 'rft') {
            const lista = fasesDe(a?.secuencia_rft ?? secuenciaBase.get(p.id))
            if (lista.length > 1)
              fases = lista.map((f) => ({
                fase: f,
                estado:
                  estado === 'intervencion' || estado === 'partida'
                    ? estado
                    : a && faseDominada.has(`${a.id}|${f}`)
                      ? 'intervencion'
                      : a && faseTrabajada.has(`${a.id}|${f}`)
                        ? 'adquisicion'
                        : 'sin',
              }))
          }
          return { codigo: p.codigo, nombre: p.nombre, estado, href: p.href, fases }
        }),
      }))
  )

  // Evolución: programas dominados en intervención, acumulados por mes
  const fechas = (asignados ?? [])
    .filter((a) => (a.estado === 'dominado' || a.estado === 'mantenimiento') && a.fecha_dominio)
    .map((a) => a.fecha_dominio!.slice(0, 7))
    .sort()
  const evolucion: PuntoEvolucion[] = []
  if (fechas.length) {
    const inicio = new Date(`${fechas[0]}-01T00:00:00`)
    inicio.setMonth(inicio.getMonth() - 1)
    const hoy = new Date()
    for (const m = new Date(inicio); m <= hoy; m.setMonth(m.getMonth() + 1)) {
      const clave = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}`
      evolucion.push({ mes: clave, total: fechas.filter((f) => f <= clave).length })
    }
  }

  const entrevista = entrevistas?.[0]
  return (
    <ResumenClient
      alumno={alumno.nombre_anonimizado}
      niveles={niveles.map((n) => ({ numero: n.numero, nombre: n.nombre, porcentaje: n.porcentaje }))}
      dominios={dominios}
      evolucion={evolucion}
      entrevista={
        entrevista
          ? {
              fecha: new Date(entrevista.finalizada_at ?? entrevista.created_at).toLocaleDateString('es-ES'),
              dominio: entrevista.dominio_recomendado,
              texto: textoResultado(entrevista.dominio_recomendado, entrevista.lagunas, entrevista.pendientes),
            }
          : null
      }
    />
  )
}
