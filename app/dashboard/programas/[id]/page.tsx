import { createClient } from '@/utils/supabase/server'
import { redirect, notFound } from 'next/navigation'
import NuevoConjuntoForm from './nuevo-conjunto-form'
import ConjuntoCard from './conjunto-card'
import EvolucionChart from './evolucion-chart'
import EvolucionFasesChart from './evolucion-fases-chart'
import { obtenerEvolucionAba } from './evolucion-actions'
import MuestrasEscritura, { type Muestra } from '../../escritura/muestras'
import { NOMBRE_LETRA, type TrazoGuardado } from '../../escritura/actividad'
import { claveTexto } from '../../escritura/trazos'
import DistribucionAyudasChart from '../../distribucion-ayudas-chart'
import SondasLista from '../../sondas-lista'
import ProgramaAbaTabs from './programa-aba-tabs'
import EstadoProgramaSelector from './estado-programa-selector'
import VideoDiferido from '../../video-diferido'
import AbcClient from '../../alumnos/[id]/conducta/[programaId]/abc-client'
import TasaClient from '../../alumnos/[id]/conducta/[programaId]/tasa-client'
import DuracionClient from '../../alumnos/[id]/conducta/[programaId]/duracion-client'
import IntervaloClient from '../../alumnos/[id]/conducta/[programaId]/intervalo-client'
import LatenciaClient from '../../alumnos/[id]/conducta/[programaId]/latencia-client'
import GraficoConducta from '../../alumnos/[id]/conducta/[programaId]/grafico-conducta'
import PasosTareaPanel from './pasos-tarea-panel'
import AnalisisTareasClient from './analisis-tareas-client'
import AvisoPlantilla from '../aviso-plantilla'
import { avisoPlantilla } from '../plantilla'
import { Breadcrumb, Panel } from '../../../ui'
import { puedeDisenar } from '../../permisos'
import type { Tables } from '@/database.types'
import PanelAlertas from '../../panel-alertas'
import { cargarAlertas } from '../../cargar-alertas'
import { cargarImagenes } from '../../imagenes-estimulo'
import ImitacionPanel from './imitacion-panel'
import { PROGRAMAS_FASES, PORCENTAJE_SONDEO, defFase, defPorBase, esManual, fasesConBanco, fasesConPropios, recorridoFases } from '../../imitacion-generada'
import { asegurarFases, cargarFases, estadoFasesManual, ladosMatriz } from '../../imitacion-generada-servidor'
import FranjaArea from '../../franja-area'
import TarjetasFase from '../../tarjetas-fase'
import { TONO_AREA, areaDeGen } from '../../tono-area'
import { textosServidor } from '../../textos/servidor'

export default async function ProgramaAlumnoPage({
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
    .select('rol, clinica_id')
    .eq('id', user.id)
    .single()

  if (!perfil || !['superadmin', 'clinica_admin', 'terapeuta'].includes(perfil.rol)) {
    redirect('/dashboard')
  }
  const disena = await puedeDisenar(supabase)

    const { data: programa } = await supabase
    .from('programas_alumno')
    .select(
      'id, nombre, tipo, estado, alumno_id, area, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, formato_recogida, direccion_objetivo, direccion_cadena, programa_base_id, alumnos(nombre_anonimizado), programas_base(video_url)'
    )
    .eq('id', id)
    .single()

  if (!programa) notFound()

  if (programa.tipo !== 'aba_clasico') redirect(`/dashboard/alumnos/${programa.alumno_id}`)

  const alumno = programa.alumnos as unknown as Pick<Tables<'alumnos'>, 'nombre_anonimizado'> | null
  const programaBase = programa.programas_base as unknown as Pick<Tables<'programas_base'>, 'video_url'> | null
  const alumnoNombre = alumno?.nombre_anonimizado ?? ''
  const tieneInfo =
    programa.objetivo || programa.materiales || programa.instrucciones_terapeuta || programa.ayudas_posibles

  const infoPanel = (
    <Panel className="space-y-3 p-4 text-sm sm:p-5">
      {programa.formato_recogida === 'ensayo_discreto' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <span className="font-semibold text-slate-700">Ensayos por bloque</span>
            <p className="text-slate-700">{programa.ensayos_por_bloque}</p>
          </div>
          <div>
            <span className="font-semibold text-slate-700">Criterio de dominio</span>
            <p className="text-slate-700">
              {programa.bloques_para_dominio} bloques al {programa.porcentaje_dominio}%
            </p>
          </div>
        </div>
      )}

      {programa.objetivo && (
        <div>
          <span className="font-semibold text-slate-700">Objetivo / habilidad</span>
          <p className="text-slate-700 whitespace-pre-wrap">{programa.objetivo}</p>
        </div>
      )}
      {programa.materiales && (
        <div>
          <span className="font-semibold text-slate-700">Materiales</span>
          <p className="text-slate-700 whitespace-pre-wrap">{programa.materiales}</p>
        </div>
      )}
      {programa.instrucciones_terapeuta && (
        <div>
          <span className="font-semibold text-slate-700">Instrucciones para el terapeuta</span>
          <p className="text-slate-700 whitespace-pre-wrap">{programa.instrucciones_terapeuta}</p>
        </div>
      )}
      {programa.ayudas_posibles && (
        <div>
          <span className="font-semibold text-slate-700">Ayudas posibles</span>
          <p className="text-slate-700 whitespace-pre-wrap">{programa.ayudas_posibles}</p>
        </div>
      )}
      {programaBase?.video_url && (
        <div>
          <span className="font-semibold text-slate-700">Vídeo de ejemplo</span>
          <VideoDiferido url={programaBase.video_url} />
        </div>
      )}
      {!tieneInfo && (
        <p className="text-xs text-slate-500 italic">
          Este programa no tiene objetivo/materiales/instrucciones registrados (probablemente se
          importó antes de que añadiéramos esta información).
        </p>
      )}
    </Panel>
  )

  // Con fases de gestión manual, el área va en la miga de pan y el título en la franja de color
  const defCab = defPorBase(programa.programa_base_id)
  const manualCab = esManual(defCab)
  const areaCab = defCab ? areaDeGen(defCab.gen) : null
  const migaArea = manualCab && areaCab
    ? [{ label: areaCab === 'lectoescritura' ? 'Lectoescritura' : 'Naming', href: `/dashboard/alumnos/${programa.alumno_id}/modulos/${areaCab === 'lectoescritura' ? 'le' : 'n'}` }]
    : []
  const cabecera = (
    <div>
      <Breadcrumb items={[perfil.rol === 'terapeuta' ? { label: 'Mis alumnos', href: '/dashboard/mis-alumnos' } : { label: 'Alumnos', href: '/dashboard/alumnos' }, { label: alumnoNombre, href: `/dashboard/alumnos/${programa.alumno_id}/inicio` }, ...migaArea, { label: defCab?.nombreCorto ?? programa.nombre }]} />
      {/* Con fases de gestión manual, el avance lo dan las fases: sin área ni selector de estado */}
      {!manualCab && (
        <>
          <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">{defCab?.nombreCorto ?? programa.nombre}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            {programa.area && <span>{programa.area}</span>}
            <EstadoProgramaSelector
              programaAlumnoId={programa.id}
              alumnoId={programa.alumno_id}
              estadoActual={programa.estado}
              variante={programa.formato_recogida === 'ensayo_discreto' ? 'habilidad' : 'conducta'}
              soloLectura={!disena}
            />
          </div>
        </>
      )}
    </div>
  )

  const diferenciasPlantilla = await avisoPlantilla(supabase, id)
  const aviso = disena && diferenciasPlantilla && <AvisoPlantilla programaAlumnoId={id} diferencias={diferenciasPlantilla} />
  const alertas =
    disena && programa.formato_recogida === 'ensayo_discreto' ? (
      <PanelAlertas unidades={await cargarAlertas(supabase, [programa.alumno_id], id)} />
    ) : null

  if (programa.formato_recogida !== 'ensayo_discreto') {
    const cuerpo = await (async () => {
      if (programa.formato_recogida === 'abc') {
        const { data: registros } = await supabase
          .from('registros_abc')
          .select('id, fecha_hora, antecedente, conducta, consecuencia, notas')
          .eq('programa_alumno_id', id)
          .order('fecha_hora', { ascending: false })
        return <AbcClient programaAlumnoId={id} registrosIniciales={registros ?? []} alumnoId={programa.alumno_id} />
      }

      if (programa.formato_recogida === 'tasa') {
        const { data: bloques } = await supabase
          .from('bloques_tasa')
          .select('id, fecha, fase, duracion_observacion_segundos, numero_ocurrencias, tasa_por_minuto, notas')
          .eq('programa_alumno_id', id)
          .order('fecha', { ascending: false })
        const bloquesValidos = (bloques ?? []).filter((b): b is typeof b & { fase: 'linea_base' | 'intervencion'; tasa_por_minuto: number } => b.tasa_por_minuto !== null && ['linea_base', 'intervencion'].includes(b.fase))
        const puntos = bloquesValidos.map((b) => ({ fecha: b.fecha, valor: b.tasa_por_minuto, fase: b.fase }))
        return (
          <>
            <Panel className="p-3 sm:p-5">
              <GraficoConducta puntos={puntos} etiquetaY="Ocurrencias/min" direccionObjetivo={programa.direccion_objetivo as 'aumentar' | 'reducir' | null} titulo={programa.nombre} />
            </Panel>
            <TasaClient programaAlumnoId={id} bloquesIniciales={bloquesValidos} alumnoId={programa.alumno_id} />
          </>
        )
      }

      if (programa.formato_recogida === 'duracion') {
        const { data: bloques } = await supabase
          .from('bloques_duracion')
          .select('id, fecha, fase, duracion_sesion_segundos, numero_episodios, duracion_total_conducta_segundos, porcentaje, notas')
          .eq('programa_alumno_id', id)
          .order('fecha', { ascending: false })
        const bloquesValidos = (bloques ?? []).filter((b): b is typeof b & { fase: 'linea_base' | 'intervencion'; porcentaje: number } => b.porcentaje !== null && ['linea_base', 'intervencion'].includes(b.fase))
        const puntos = bloquesValidos.map((b) => ({ fecha: b.fecha, valor: b.porcentaje, fase: b.fase }))
        return (
          <>
            <Panel className="p-3 sm:p-5">
              <GraficoConducta puntos={puntos} etiquetaY="% del tiempo" direccionObjetivo={programa.direccion_objetivo as 'aumentar' | 'reducir' | null} titulo={programa.nombre} dominioYFijo={[0, 100]} />
            </Panel>
            <DuracionClient programaAlumnoId={id} bloquesIniciales={bloquesValidos} alumnoId={programa.alumno_id} />
          </>
        )
      }

      if (programa.formato_recogida === 'intervalo') {
        const { data: bloques } = await supabase
          .from('bloques_intervalo')
          .select('id, fecha, fase, tipo_intervalo, duracion_intervalo_segundos, total_intervalos, intervalos_con_conducta, porcentaje, notas')
          .eq('programa_alumno_id', id)
          .order('fecha', { ascending: false })
        const bloquesValidos = (bloques ?? []).filter((b): b is typeof b & { fase: 'linea_base' | 'intervencion'; tipo_intervalo: 'parcial' | 'total' | 'momentaneo'; porcentaje: number } => b.porcentaje !== null && ['linea_base', 'intervencion'].includes(b.fase) && ['parcial', 'total', 'momentaneo'].includes(b.tipo_intervalo))
        const puntos = bloquesValidos.map((b) => ({ fecha: b.fecha, valor: b.porcentaje, fase: b.fase }))
        return (
          <>
            <Panel className="p-3 sm:p-5">
              <GraficoConducta puntos={puntos} etiquetaY="% de intervalos" direccionObjetivo={programa.direccion_objetivo as 'aumentar' | 'reducir' | null} titulo={programa.nombre} dominioYFijo={[0, 100]} />
            </Panel>
            <IntervaloClient programaAlumnoId={id} bloquesIniciales={bloquesValidos} alumnoId={programa.alumno_id} />
          </>
        )
      }

      if (programa.formato_recogida === 'latencia') {
        const { data: bloques } = await supabase
          .from('bloques_latencia')
          .select('id, fecha, fase, numero_ensayos, latencia_total_segundos, latencia_media_segundos, notas')
          .eq('programa_alumno_id', id)
          .order('fecha', { ascending: false })
        const bloquesValidos = (bloques ?? []).filter((b): b is typeof b & { fase: 'linea_base' | 'intervencion'; latencia_media_segundos: number } => b.latencia_media_segundos !== null && ['linea_base', 'intervencion'].includes(b.fase))
        const puntos = bloquesValidos.map((b) => ({ fecha: b.fecha, valor: b.latencia_media_segundos, fase: b.fase }))
        return (
          <>
            <Panel className="p-3 sm:p-5">
              <GraficoConducta puntos={puntos} etiquetaY="Latencia media (s)" direccionObjetivo={programa.direccion_objetivo as 'aumentar' | 'reducir' | null} titulo={programa.nombre} />
            </Panel>
            <LatenciaClient programaAlumnoId={id} bloquesIniciales={bloquesValidos} alumnoId={programa.alumno_id} />
          </>
        )
      }

      if (programa.formato_recogida === 'analisis_tareas') {
        const { data: pasos } = await supabase
          .from('pasos_tarea_alumno')
          .select('id, nombre, descripcion, orden, estado')
          .eq('programa_alumno_id', id)
          .order('orden')

        const pasosOrdenados = pasos ?? []
        const pasoObjetivo =
          programa.direccion_cadena === 'atras'
            ? [...pasosOrdenados].reverse().find((p) => p.estado !== 'dominado')
            : pasosOrdenados.find((p) => p.estado !== 'dominado')

        const { data: bloques } = await supabase
          .from('bloques_analisis_tareas')
          .select('id, fecha, notas, resultados_paso_bloque(independiente)')
          .eq('programa_alumno_id', id)
          .order('fecha', { ascending: false })

        const bloquesResumen = (bloques ?? []).map((b) => ({
          id: b.id,
          fecha: b.fecha,
          notas: b.notas,
          total: b.resultados_paso_bloque.length,
          independientes: b.resultados_paso_bloque.filter((r) => r.independiente).length,
        }))

        const puntos = [...bloquesResumen]
          .filter((b) => b.total > 0)
          .reverse()
          .map((b) => ({ fecha: b.fecha, valor: Math.round((b.independientes / b.total) * 100), fase: 'intervencion' as const }))

        return (
          <>
            <PasosTareaPanel pasos={pasosOrdenados} programaAlumnoId={id} pasoObjetivoId={pasoObjetivo?.id ?? null} soloLectura={!disena} />
            <Panel className="p-3 sm:p-5">
              <GraficoConducta puntos={puntos} etiquetaY="% de pasos independientes" direccionObjetivo="aumentar" titulo={programa.nombre} dominioYFijo={[0, 100]} />
            </Panel>
            <AnalisisTareasClient
              programaAlumnoId={id}
              pasos={pasosOrdenados.map((p) => ({ id: p.id, nombre: p.nombre, orden: p.orden }))}
              bloquesIniciales={bloquesResumen}
            />
          </>
        )
      }

      return null
    })()

    return (
      <div className="mx-auto max-w-2xl space-y-6 p-4 sm:p-8">
        {cabecera}
        {aviso}
        {infoPanel}
        {cuerpo}
      </div>
    )
  }

  // «Imitación Generalizada»: la app crea el conjunto que toca antes de listarlos
  // Programas con fases (Imitación Generalizada, Imitación Vocal): la app crea el conjunto que toca
  // antes de listarlos
  const defFases = defPorBase(programa.programa_base_id)
  // Gestión manual (Imitación motora, usuario, 2026-12-18): la franja del área y una tarjeta por fase,
  // sin la tarjeta general del programa; cada fase lleva a su ficha, que hace de programa propio
  // (criterio, conjuntos, toma de datos y gráfico)
  if (defFases && esManual(defFases)) {
    const d = await cargarFases(supabase, id)
    const nombresFase = (await textosServidor()).imitacion.fases as Record<string, { nombre: string } | undefined>
    const fm = d ? estadoFasesManual(d) : []
    const tono = TONO_AREA[areaDeGen(defFases.gen)]
    const hechas = fm.filter((f) => f.superada).length
    const pct = fm.length ? Math.round((hechas / fm.length) * 100) : 0
    return (
      <div className="mx-auto max-w-4xl space-y-5 p-4 sm:p-8">
        {cabecera}
        <FranjaArea tono={tono} titulo={defFases.nombreCorto ?? programa.nombre} subtitulo={fm.length ? `${hechas} de ${fm.length} fases superadas` : null} pct={pct} />
        {aviso}
        {alertas}
        {!d && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">No se han podido leer las fases ahora. Recargue la página.</p>}
        <TarjetasFase
          tono={tono}
          fases={fm.map((f) => ({
            k: f.fase,
            numero: defFase(defFases, f.fase).numero,
            nombre: nombresFase[f.fase]?.nombre ?? defFase(defFases, f.fase).conjunto,
            pct: f.pct,
            superada: f.superada,
            href: `/dashboard/programas/${id}/fase/${f.fase}`,
          }))}
        />
      </div>
    )
  }
  const imitacion = defFases ? await asegurarFases(supabase, id) : null
  // Imitación vocal: aviso si aún no ha superado «Cara y boca» de Imitación Generalizada
  let avisoMotor: string | null = null
  if (imitacion && defFases?.gen === 'vocal') {
    const tx = (await textosServidor()).imitacion.motor
    const { data: motor } = await supabase
      .from('programas_alumno')
      .select('id')
      .eq('alumno_id', programa.alumno_id)
      .eq('programa_base_id', PROGRAMAS_FASES.imitacion.programaBaseId)
      .maybeSingle()
    const dm = motor ? await cargarFases(supabase, motor.id) : null
    const oro = dm ? recorridoFases(dm.def, dm.conjuntos).fases.find((f) => f.fase === 'orofacial') : null
    avisoMotor = !motor ? tx.sinPrograma : oro?.estado !== 'superada' ? tx.pendiente : null
  }
  const panelImitacion = imitacion && defFases && (() => {
    const actual = imitacion.actual?.actual ?? null
    const fa = imitacion.actual
    const bancoFases = fasesConBanco(defFases)
    const conBloques = imitacion.datos.conjuntos.some((c) => c.bloques.length > 0)
    return (
      <ImitacionPanel
        programaAlumnoId={id}
        gen={defFases.gen}
        fasesBanco={fasesConPropios(defFases)}
        tipoLetra={defFases.eligeLetra ? (imitacion.datos.programa.tipo_letra ?? null) : undefined}
        lista={
          imitacion.aviso === 'lista'
            ? imitacion.datos.banco
                .filter((m) => defFases.listaInicial?.includes(m.fase))
                .sort((a, b) => defFases.fases.findIndex((f) => f.id === a.fase) - defFases.fases.findIndex((f) => f.id === b.fase) || a.orden - b.orden)
                .map((m) => ({ id: m.id, fase: m.fase, nombre: m.nombre }))
            : null
        }
        puedeEmparejar={imitacion.aviso !== 'lista' && !conBloques}
        avisoMotor={avisoMotor}
        matriz={(() => {
          const fm = defFases.fases.find((x) => x.tipo === 'matriz')
          if (!fm) return null
          const { verbos, objetos } = ladosMatriz(imitacion.datos, fm)
          return {
            fase: fm.id,
            verbos: verbos.map((v) => v.nombre),
            objetos: objetos.map((o) => ({ id: o.id, nombre: o.nombre })),
            cambiable: !imitacion.datos.conjuntos.some((c) => c.paso.fase === fm.id && c.bloques.length > 0),
          }
        })()}
        fases={imitacion.fases.map((f) => ({ fase: f.fase, numero: defFase(defFases, f.fase).numero, estado: f.estado, opcional: !!defFase(defFases, f.fase).opcional, abreTras: (() => { const x = defFase(defFases, f.fase).abreTras; return x ? defFase(defFases, x).numero : null })(), sondeos: f.sondeos }))}
        actual={
          actual && fa
            ? {
                fase: fa.fase,
                etapa: defFase(defFases, fa.fase).tipo === 'emparejamiento' ? 'emparejar' : actual.paso.etapa,
                conjuntoId: actual.id,
                estimulos: actual.estimulos.map((e) => ({
                  id: e.id,
                  nombre: e.nombre,
                  cambiable: actual.bloques.length === 0 && ['sondeo', 'ensenar'].includes(actual.paso.etapa) && !!e.modelo_id && bancoFases.includes(fa.fase),
                })),
                ofrecerUnoAUno: fa.ofrecerUnoAUno,
                ofrecerBajar: !!fa.ofrecerBajar,
                nivel: actual.paso.etapa === 'ensenar' && defFase(defFases, fa.fase).tipo === 'lista' ? actual.paso.nivel : undefined,
                escalon: defFase(defFases, fa.fase).escalones?.[(actual.paso.nivel ?? 1) - 1],
              }
            : null
        }
        aviso={imitacion.aviso}
        propios={imitacion.datos.banco.filter((m) => m.clinica_id).map((m) => ({ id: m.id, fase: m.fase, nombre: m.nombre, delAlumno: !!m.alumno_id }))}
        soloLectura={false}
        disena={disena && fasesConPropios(defFases).length > 0}
      />
    )
  })()

  const { data: conjuntos } = await supabase
    .from('conjuntos_estimulos_alumno')
    .select('id, nombre, estado, actividad_tablet, estimulos_alumno(id, nombre, descripcion, concepto_imagen)')
    .eq('programa_alumno_id', id)
    .order('orden')

  // Actividad en tableta (juego de los vasos): si algún conjunto la tiene, se
  // puede configurar en todos y los objetos llevan imagen
  const conActividad = (conjuntos ?? []).some((c) => c.actividad_tablet)
  const imagenesConjuntos = conActividad
    ? await cargarImagenes(supabase, (conjuntos ?? []).flatMap((c) => c.estimulos_alumno.map((e) => e.concepto_imagen)))
    : {}
  const tipoDe = (t: string) => (conjuntos ?? []).some((c) => (c.actividad_tablet as { tipo?: string } | null)?.tipo === t)
  const extrasConjunto = {
    conActividad,
    tipoActividad: (tipoDe('trazo') ? 'trazo' : tipoDe('contar') ? 'contar' : 'vasos') as 'vasos' | 'contar' | 'trazo',
    imagenes: imagenesConjuntos,
    conImagenes: disena && !!perfil.clinica_id,
  }

  const { conjuntos: datosEvolucion, distribucionAyudas, sondas } = await obtenerEvolucionAba(id)

  // Escribir en la tableta: lo escrito en cada ensayo, para las muestras
  let muestras: Muestra[] = []
  const nombresTrazo: Record<string, string> = {}
  if (extrasConjunto.tipoActividad === 'trazo') {
    for (const c of conjuntos ?? [])
      for (const e of c.estimulos_alumno) {
        if (e.concepto_imagen) nombresTrazo[e.concepto_imagen] = e.nombre
        for (const t of ['palo', 'script', 'ligada'] as const) nombresTrazo[claveTexto(e.nombre, t)] = `${e.nombre} (${NOMBRE_LETRA[t]})`
      }
    const { data: escritos } = await supabase
      .from('ensayos_aba_detalle')
      .select('trazo, correcto, bloques_ensayo!inner(fecha, conjunto_id)')
      .in('bloques_ensayo.conjunto_id', (conjuntos ?? []).map((c) => c.id))
      .not('trazo', 'is', null)
      .limit(1000)
    muestras = (escritos ?? []).map((e) => ({ trazo: e.trazo as unknown as TrazoGuardado, correcto: e.correcto, fecha: e.bloques_ensayo.fecha }))
  }

  const enLineaBase = (conjuntos ?? []).filter((c) => c.estado === 'linea_base')
  const enAdquisicion = (conjuntos ?? []).filter((c) => c.estado !== 'dominado' && c.estado !== 'linea_base')
  const dominados = (conjuntos ?? []).filter((c) => c.estado === 'dominado')

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      {cabecera}
      {aviso}
      {alertas}
      {panelImitacion}
      {infoPanel}
      <ProgramaAbaTabs
       evolucion={
          <div className="space-y-4">
            <Panel className="p-3 sm:p-5">
              {imitacion && defFases ? (
                <EvolucionFasesChart
                  conjuntos={imitacion.datos.conjuntos.map((c) => ({
                    id: c.id,
                    nombre: c.nombre,
                    fase: c.paso.fase,
                    // Sondeos con modelos nuevos y la sonda final en papel: la medida del operante
                    sondeo: c.paso.etapa === 'sondeo' || c.paso.etapa === 'papel',
                    bloques: datosEvolucion.find((d) => d.id === c.id)?.bloques ?? [],
                    estimulos: c.estimulos.map((e) => e.nombre),
                  }))}
                  fases={imitacion.fases.map((f) => ({ id: f.fase, numero: defFase(defFases, f.fase).numero, superada: f.estado === 'superada' }))}
                  porcentajeDominio={programa.porcentaje_dominio}
                  porcentajeSondeo={PORCENTAJE_SONDEO}
                  titulo={`${alumnoNombre} — ${programa.nombre}`}
                />
              ) : (
              <EvolucionChart
                conjuntos={datosEvolucion}
                porcentajeDominio={programa.porcentaje_dominio}
                titulo={`${alumnoNombre} — ${programa.nombre}`}
                estimulosPorConjunto={(conjuntos ?? []).map((c) => ({
                  id: c.id,
                  nombre: c.nombre,
                  estimulos: c.estimulos_alumno.map((e) => e.nombre),
                }))}
              />
              )}
            </Panel>
            {extrasConjunto.tipoActividad === 'trazo' && (
              <Panel className="p-3 sm:p-5">
                <p className="mb-2 text-sm font-semibold text-slate-700">Muestras de escritura</p>
                <MuestrasEscritura muestras={muestras} nombres={nombresTrazo} />
              </Panel>
            )}
            <Panel className="p-3 sm:p-5">
              <DistribucionAyudasChart distribucion={distribucionAyudas} titulo="Distribución de ayudas" />
            </Panel>
            <Panel className="p-3 sm:p-5">
              <p className="mb-2 text-sm font-semibold text-slate-700">Sondas de generalización y mantenimiento</p>
              <SondasLista sondas={sondas} />
            </Panel>
          </div>
        }
        conjuntos={
          <section className="space-y-6">
            {disena && !imitacion && <NuevoConjuntoForm programaAlumnoId={id} />}

            {enLineaBase.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-sky-700">
                  Línea base ({enLineaBase.length})
                </h2>
                <div className="space-y-4">
                  {enLineaBase.map((c) => (
                    <ConjuntoCard key={c.id} conjunto={c} programaAlumnoId={id} alumnoId={programa.alumno_id} soloLectura={!disena} {...extrasConjunto} />
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-700">
                En adquisición ({enAdquisicion.length})
              </h2>
              <div className="space-y-4">
                {enAdquisicion.map((c) => (
                  <ConjuntoCard key={c.id} conjunto={c} programaAlumnoId={id} alumnoId={programa.alumno_id} soloLectura={!disena} {...extrasConjunto} />
                ))}
                {enAdquisicion.length === 0 && (
                  <p className="text-sm text-slate-500">Sin conjuntos en adquisición.</p>
                )}
              </div>
            </div>

            {dominados.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-emerald-700">
                  Dominados ({dominados.length})
                </h2>
                <div className="space-y-4">
                  {dominados.map((c) => (
                    <ConjuntoCard key={c.id} conjunto={c} programaAlumnoId={id} alumnoId={programa.alumno_id} soloLectura={!disena} {...extrasConjunto} />
                  ))}
                </div>
              </div>
            )}

            {(!conjuntos || conjuntos.length === 0) && (
              <p className="text-center text-slate-500">Sin conjuntos de estímulos todavía.</p>
            )}
          </section>
        }
      />
    </div>
  )
}