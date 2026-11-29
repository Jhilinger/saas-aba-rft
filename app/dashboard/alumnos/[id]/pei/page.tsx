import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { puedeDisenar } from '../../../permisos'
import { redirect, notFound } from 'next/navigation'
import AsignarProgramaForm from '../asignar-programa-form'
import PeiTabla from '../pei-tabla'
import { cargarEstructuraCurriculo, crearCodificador } from '../../../curriculo/estructura'
import { calcularAvisosSecuencia } from '../../../curriculo/secuencia'
import { textoResultado } from '../valoracion/entrevista/resultado'
import { cargarProgresoAlumno } from '../progreso/cargar-progreso'
import { DIAS_MANTENIMIENTO } from '../../../siguiente-paso'
import { marcaDeTiempo } from '../../../tomar-datos/cronometro'

export default async function AlumnoPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('id, rol, clinica_id')
    .eq('id', user.id)
    .single()

  if (!perfil || !['superadmin', 'clinica_admin', 'terapeuta'].includes(perfil.rol)) {
    redirect('/dashboard')
  }

  const { data: alumno } = await supabase
    .from('alumnos')
    .select('id, clinica_id')
    .eq('id', id)
    .single()

  if (!alumno) notFound()

  const estructura = await cargarEstructuraCurriculo(supabase)
  const [{ data: programas }, { data: programasBase }, progreso, { data: requisitos }] = await Promise.all([
    supabase
      .from('programas_alumno')
      .select('id, nombre, tipo, estado, fecha_inicio, orden, excepcion_secuencia, programa_base_id, programas_base(dominio_id, orden, clinica_id)')
      .eq('alumno_id', id)
      .order('orden', { ascending: true, nullsFirst: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('programas_base')
      .select('id, nombre, tipo, area, dominio_id, orden, clinica_id, visibilidad, creado_por')
      .eq('activo', true),
    cargarProgresoAlumno(supabase, alumno, estructura),
    supabase.from('requisitos_programa').select('programa_base_id, requisito_id'),
  ])
  // Entrevistas iniciales finalizadas: orientan por dónde empezar (no se importa nada)
  const { data: entrevistas } = await supabase
    .from('entrevistas_iniciales')
    .select('id, finalizada_at, created_at, dominio_recomendado, lagunas, pendientes')
    .eq('alumno_id', id)
    .eq('estado', 'finalizada')
    .order('created_at', { ascending: false })
    .limit(5)

  // Sondas de mantenimiento pendientes (programas relacionales dominados): a las 2 y a
  // las 4 semanas del último bloque (Barry, Neufeld y Stewart, 2024; Tarbox et al., 2011),
  // con la misma regla que los «siguientes pasos» de cada grupo
  const dominadosRft = (programas ?? []).filter((p) => p.tipo === 'rft' && (p.estado === 'dominado' || p.estado === 'mantenimiento'))
  const { data: bloquesRft } = dominadosRft.length
    ? await supabase.from('bloques_ensayo_rft').select('programa_alumno_id, fase, fecha').in('programa_alumno_id', dominadosRft.map((p) => p.id))
    : { data: [] as { programa_alumno_id: string; fase: string; fecha: string }[] }
  const hoy = marcaDeTiempo()
  const mantenimientoPendiente = dominadosRft.flatMap((p) => {
    const delPrograma = (bloquesRft ?? []).filter((b) => b.programa_alumno_id === p.id)
    const ultima = delPrograma.filter((b) => b.fase !== 'mantenimiento').map((b) => b.fecha).sort().at(-1)
    if (!ultima) return []
    const dias = (hoy - new Date(ultima).getTime()) / 86400000
    const hechas = delPrograma.filter((b) => b.fase === 'mantenimiento' && b.fecha > ultima).length
    const toca = DIAS_MANTENIMIENTO.findIndex((umbral, i) => dias >= umbral && hechas <= i)
    return toca >= 0 ? [{ id: p.id, nombre: p.nombre, semanas: DIAS_MANTENIMIENTO[toca] / 7, dias: Math.floor(dias) }] : []
  })

  // Secuencia del currículo: avisos por dominio (no bloquean)
  const avisosSecuencia = calcularAvisosSecuencia(progreso.niveles)
  const disena = await puedeDisenar(supabase)

  // Para filtrar el selector: ya en el PEI, o dominados (PEI o valoración inicial)
  const enPei = new Set((programas ?? []).map((p) => p.programa_base_id).filter(Boolean))
  const dominados = new Set(
    progreso.niveles.flatMap((n) => n.dominios.flatMap((d) => d.programas))
      .filter((p) => p.estado === 'dominado')
      .map((p) => p.id)
  )

  // El código es posicional: se calcula en vivo desde el programa base
  const codificador = crearCodificador(estructura)
  const programasPei = (programas ?? [])
    .map(({ programas_base, ...p }) => ({
      ...p,
      codigo: programas_base ? codificador.codigo(programas_base) : null,
      ordenGlobal: programas_base ? codificador.ordenGlobal(programas_base) : null,
      // Solo los del currículo (globales) tienen dominio; el resto son complementarios
      dominioId: programas_base?.clinica_id === null ? programas_base.dominio_id : null,
    }))
    .sort((a, b) => (a.ordenGlobal ?? Infinity) - (b.ordenGlobal ?? Infinity))
  // Requisitos previos que el alumno todavía no domina (solo avisan, no bloquean)
  const nombrePrograma = new Map(
    (programasBase ?? []).map((p) => {
      const codigo = codificador.codigo(p)
      return [p.id, codigo ? `${codigo} ${p.nombre}` : p.nombre]
    })
  )
  const requisitosDe = new Map<string, string[]>()
  for (const r of requisitos ?? []) {
    requisitosDe.set(r.programa_base_id, [...(requisitosDe.get(r.programa_base_id) ?? []), r.requisito_id])
  }
  // Alumno sin ningún progreso todavía: no se avisan los requisitos previos
  // (saldría el aviso en casi todos los programas), igual que la secuencia
  const sinProgreso = progreso.niveles.every((n) => !n.porcentaje && n.dominios.every((d) => !d.porcentaje))
  const opcionesBase = (programasBase ?? [])
    .map((p) => ({
      ...p,
      codigo: codificador.codigo(p),
      ordenGlobal: codificador.ordenGlobal(p),
      avisoSecuencia: p.dominio_id ? (avisosSecuencia.get(p.dominio_id) ?? null) : null,
      requisitosPendientes: sinProgreso ? [] : (requisitosDe.get(p.id) ?? [])
        .filter((r) => !dominados.has(r) && nombrePrograma.has(r))
        .map((r) => nombrePrograma.get(r)!),
      situacion: enPei.has(p.id)
        ? ('en_pei' as const)
        : dominados.has(p.id)
          ? ('dominado' as const)
          : ('disponible' as const),
    }))
    .sort((a, b) => (a.ordenGlobal ?? Infinity) - (b.ordenGlobal ?? Infinity) || a.nombre.localeCompare(b.nombre))

  const niveles = estructura.niveles.map((n) => ({
    ...n,
    dominios: estructura.dominios.filter((d) => d.nivel === n.numero),
  }))

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">Plan Educativo Individualizado (PEI)</h2>
      {mantenimientoPendiente.length > 0 && (
        <div className="space-y-1 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-medium">Toca comprobar que se mantiene lo aprendido (sonda de mantenimiento, sin ayudas ni refuerzo diferencial):</p>
          <ul className="list-disc space-y-0.5 pl-5">
            {mantenimientoPendiente.map((m) => (
              <li key={m.id}>
                <Link href={`/dashboard/tomar-datos/rft/${m.id}`} className="font-medium underline">
                  {m.nombre}
                </Link>{' '}
                · sonda de las {m.semanas} semanas (último bloque hace {m.dias} días)
              </li>
            ))}
          </ul>
        </div>
      )}
      {(entrevistas ?? []).length > 0 && (
        <div className="space-y-1 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900">
          {(entrevistas ?? []).map((e, i) => (
            <p key={e.id} className={i === 0 ? 'font-medium' : 'text-sky-800/80'}>
              Entrevista inicial del {new Date(e.finalizada_at ?? e.created_at).toLocaleDateString('es-ES')}:{' '}
              {textoResultado(e.dominio_recomendado, e.lagunas, e.pendientes)}
            </p>
          ))}
          <p className="text-xs text-sky-800/80">
            Es una orientación: elija los programas con su criterio y las recomendaciones del currículo.{' '}
            <Link href={`/dashboard/alumnos/${id}/valoracion/entrevista`} className="font-medium underline">
              Ver entrevistas
            </Link>
          </p>
        </div>
      )}
      {disena ? (
        <AsignarProgramaForm
          alumnoId={id}
          programasBase={opcionesBase}
          niveles={niveles}
          miPerfilId={perfil.id}
          abiertoInicial={programasPei.length === 0}
        />
      ) : (
        <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">
          El PEI lo diseña el supervisor del alumno. Desde aquí puedes consultar los programas y tomar datos.
        </p>
      )}
      <PeiTabla programas={programasPei} niveles={niveles} />
    </section>
  )
}