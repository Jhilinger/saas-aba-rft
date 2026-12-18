import { createClient } from '@/utils/supabase/server'
import { notFound, redirect } from 'next/navigation'
import type { Tables } from '@/database.types'
import { Breadcrumb, Panel } from '../../../../../ui'
import { puedeDisenar } from '../../../../permisos'
import { defFase, defPorBase, esManual } from '../../../../imitacion-generada'
import { cargarFases, estadoFasesManual } from '../../../../imitacion-generada-servidor'
import { textosServidor } from '../../../../textos/servidor'
import ConjuntoCard from '../../conjunto-card'
import EvolucionChart from '../../evolucion-chart'
import ProgramaAbaTabs from '../../programa-aba-tabs'
import { obtenerEvolucionAba } from '../../evolucion-actions'
import { BotonSuperada, NuevoConjuntoFase } from './controles-fase'

// La ficha de una fase de un programa de gestión manual (Imitación motora; usuario, 2026-12-18):
// como un programa propio, con sus conjuntos (los crea el terapeuta, con modelos que propone la app
// del banco de la fase o propios), su toma de datos y su gráfico de evolución. La fase la da por
// superada quien supervisa
export default async function FasePage({ params }: { params: Promise<{ id: string; fase: string }> }) {
  const { id, fase } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: perfil } = await supabase.from('perfiles').select('rol, clinica_id').eq('id', user.id).single()
  if (!perfil || !['superadmin', 'clinica_admin', 'terapeuta'].includes(perfil.rol)) redirect('/dashboard')

  const { data: programa } = await supabase
    .from('programas_alumno')
    .select('id, nombre, alumno_id, porcentaje_dominio, ensayos_por_bloque, bloques_para_dominio, programa_base_id, alumnos(nombre_anonimizado)')
    .eq('id', id)
    .single()
  if (!programa) notFound()
  const def = defPorBase(programa.programa_base_id)
  if (!def || !esManual(def) || !def.fases.some((f) => f.id === fase && !f.opcional)) notFound()

  const [disena, d, textos] = await Promise.all([puedeDisenar(supabase), cargarFases(supabase, id), textosServidor()])
  if (!d) {
    return <p className="m-8 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">No se han podido leer los datos de la fase ahora. Recargue la página.</p>
  }
  const alumno = programa.alumnos as unknown as Pick<Tables<'alumnos'>, 'nombre_anonimizado'> | null
  const nombrePrograma = def.nombreCorto ?? programa.nombre
  const textoFase = (textos.imitacion.fases as Record<string, { nombre: string; ejemplo?: string } | undefined>)[fase]
  const nombreFase = textoFase?.nombre ?? defFase(def, fase).conjunto
  const estado = estadoFasesManual(d).find((f) => f.fase === fase)!

  // Conjuntos de la fase (también los que creó el motor antes del cambio, con sus datos)
  const idsFase = d.porFase.filter((c) => c.fase === fase).map((c) => c.id)
  const { data: conjuntos } = idsFase.length
    ? await supabase
        .from('conjuntos_estimulos_alumno')
        .select('id, nombre, estado, actividad_tablet, estimulos_alumno(id, nombre, descripcion, concepto_imagen)')
        .in('id', idsFase)
        .order('orden')
    : { data: [] }
  const lista = conjuntos ?? []
  const { conjuntos: evolucion } = idsFase.length ? await obtenerEvolucionAba(id) : { conjuntos: [] }
  const evolucionFase = evolucion.filter((c) => idsFase.includes(c.id))

  // Modelos del banco de la fase que aún no ha visto el alumno en este programa
  const banco = d.banco
    .filter((m) => m.fase === fase && !d.vistos.has(m.id) && !d.nombresVistos.has(m.nombre.toLowerCase()))
    .sort((a, b) => Number(!!b.alumno_id) - Number(!!a.alumno_id) || a.orden - b.orden)
    .map((m) => ({ id: m.id, nombre: m.nombre }))

  const enLineaBase = lista.filter((c) => c.estado === 'linea_base')
  const enAdquisicion = lista.filter((c) => !['dominado', 'mantenimiento', 'linea_base'].includes(c.estado))
  const dominados = lista.filter((c) => c.estado === 'dominado' || c.estado === 'mantenimiento')
  const tarjeta = (c: (typeof lista)[number]) => (
    <ConjuntoCard key={c.id} conjunto={c} programaAlumnoId={id} alumnoId={programa.alumno_id} soloLectura={!disena} />
  )

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      <div>
        <Breadcrumb
          items={[
            perfil.rol === 'terapeuta' ? { label: 'Mis alumnos', href: '/dashboard/mis-alumnos' } : { label: 'Alumnos', href: '/dashboard/alumnos' },
            { label: alumno?.nombre_anonimizado ?? '', href: `/dashboard/alumnos/${programa.alumno_id}/inicio` },
            { label: nombrePrograma, href: `/dashboard/programas/${id}` },
            { label: nombreFase },
          ]}
        />
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">
              {nombreFase}
              {estado.superada && <span className="ml-2 rounded-full bg-emerald-50 px-2.5 py-1 align-middle text-xs font-semibold text-emerald-700">✓ Superada</span>}
            </h1>
            {textoFase?.ejemplo && <p className="text-sm text-slate-500">Por ejemplo: {textoFase.ejemplo}</p>}
          </div>
          {disena && <BotonSuperada programaAlumnoId={id} fase={fase} superada={estado.superada} />}
        </div>
      </div>

      <Panel className="grid grid-cols-2 gap-3 p-4 text-sm sm:p-5">
        <div>
          <span className="font-semibold text-slate-700">Ensayos por bloque</span>
          <p className="text-slate-700">{programa.ensayos_por_bloque}</p>
        </div>
        <div>
          <span className="font-semibold text-slate-700">Criterio de dominio de cada conjunto</span>
          <p className="text-slate-700">
            {programa.bloques_para_dominio} bloques al {programa.porcentaje_dominio}%
          </p>
        </div>
      </Panel>

      <ProgramaAbaTabs
        inicial={lista.length ? 'evolucion' : 'conjuntos'}
        evolucion={
          <Panel className="p-3 sm:p-5">
            {evolucionFase.length ? (
              <EvolucionChart
                conjuntos={evolucionFase}
                porcentajeDominio={programa.porcentaje_dominio}
                titulo={`${alumno?.nombre_anonimizado ?? ''} — ${nombrePrograma}: ${nombreFase}`}
                estimulosPorConjunto={lista.map((c) => ({ id: c.id, nombre: c.nombre, estimulos: c.estimulos_alumno.map((e) => e.nombre) }))}
              />
            ) : (
              <p className="text-sm text-slate-500">Todavía no hay datos en esta fase.</p>
            )}
          </Panel>
        }
        conjuntos={
          <section className="space-y-6">
            {disena && (
              <NuevoConjuntoFase
                programaAlumnoId={id}
                fase={fase}
                nombreSugerido={`${nombreFase} ${lista.length + 1}`}
                banco={banco}
              />
            )}
            {enLineaBase.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-sky-700">Línea base ({enLineaBase.length})</h2>
                <div className="space-y-4">{enLineaBase.map(tarjeta)}</div>
              </div>
            )}
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-700">En adquisición ({enAdquisicion.length})</h2>
              <div className="space-y-4">
                {enAdquisicion.map(tarjeta)}
                {enAdquisicion.length === 0 && <p className="text-sm text-slate-500">Sin conjuntos en adquisición.</p>}
              </div>
            </div>
            {dominados.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-emerald-700">Dominados ({dominados.length})</h2>
                <div className="space-y-4">{dominados.map(tarjeta)}</div>
              </div>
            )}
          </section>
        }
      />
    </div>
  )
}
