import { asegurarSetClave } from '../../../clave-generada-servidor'
import { puedeDisenar } from '../../../permisos'
import { asegurarGrupoVinculo } from '../../../vinculo-generado-servidor'
import { asegurarRed } from '../../../red-generada-servidor'
import { esGrupoRed, estadoRed } from '../../../red-generada'
import LenguajeTablet from './lenguaje-tablet'
import FlexibilidadTablet from './flexibilidad-tablet'
import { asegurarComprension, fasesBaseTerminadas, preguntasAprendidas, usaComprensionGenerada } from '../../../comprension-generada-servidor'
import { estadoComprension } from '../../../comprension-generada'
import { asegurarFlex } from '../../../flexibilidad-generada-servidor'
import { estadoFlex, FASES_FLEX, usaFlexGenerada } from '../../../flexibilidad-generada'
import { asegurarLenguaje } from '../../../lenguaje-generado-servidor'
import { estadoLenguaje, usaLenguajeGenerado } from '../../../lenguaje-generado'
import { asegurarNaming, bancoConFotos, objetosSinUsar, palabraDe, vocabularioNaming } from '../../../naming-generado-servidor'
import { textosServidor } from '../../../textos/servidor'
import { preguntaNaming } from '../../../naming-programas'
import { esPrueba, estadoDemoras, estadoNaming, ID_IMITAR_PALABRAS, leerAmpliacion, leerDemoras, leerNaming, usaNamingGenerado, type EstadoDemoras, type OpcionesAmpliacion, type RolNaming } from '../../../naming-generado'
import NamingTablet, { type ObjetoTablet } from './naming-tablet'
import type { CategoriaVocabulario } from './ampliar-vocabulario'
import OposicionTablet, { type ClaseOpo, type EstimuloOpo } from './oposicion-tablet'
import ComparacionTablet, { type ObjetoComp } from './comparacion-tablet'
import { asegurarComparacion } from '../../../comparacion-generada-servidor'
import DistincionTablet from './distincion-tablet'
import EspacialesTablet from './espaciales-tablet'
import TemporalesTablet from './temporales-tablet'
import CausalesTablet from './causales-tablet'
import { asegurarCausales } from '../../../causales-generada-servidor'
import { estadoCausales, faseEtapaCausal, usaCausalesGenerada } from '../../../causales-generada'
import { CONCEPTOS_CAUSALES_GEN } from '../../../causales-ensayos'
import JerarquiaTablet from './jerarquia-tablet'
import DeicticosTablet from './deicticos-tablet'
import { asegurarDeicticos } from '../../../deicticos-generada-servidor'
import { esGrupoSondasDeicticas, estadoDeicticos, leerPersonas, resultadoSondas, usaDeicticosGenerada } from '../../../deicticos-generada'
import { asegurarJerarquia } from '../../../jerarquia-generada-servidor'
import { estadoJerarquia, faseEtapaJer, usaJerarquiaGenerada } from '../../../jerarquia-generada'
import { CONCEPTOS_JERARQUIA } from '../../../jerarquia-banco'
import { asegurarTemporales } from '../../../temporales-generada-servidor'
import { estadoTemporales, faseEtapaTemporal, usaTemporalesGenerada } from '../../../temporales-generada'
import { CONCEPTOS_TEMPORALES } from '../../../temporales-ensayos'
import { asegurarEspaciales } from '../../../espaciales-generada-servidor'
import { estadoEspaciales, faseEtapaEspacial, usaEspacialesGenerada } from '../../../espaciales-generada'
import { CONCEPTOS_ESPACIALES } from '../../../espaciales-ensayos'
import { asegurarDistincion } from '../../../distincion-generada-servidor'
import { estadoDistincion, faseEtapaDistincion, usaDistincionGenerada } from '../../../distincion-generada'
import { conocidoDe, type ParVinculo } from '../../../distincion-ensayos'
import { conMonedas, estadoComparacion, usaComparacionGenerada } from '../../../comparacion-generada'
import { asegurarOposicion, parDe } from '../../../oposicion-generada-servidor'
import { estadoOposicion, relacionesDe, usaOposicionGenerada, type PasoOposicion, type RolOposicion } from '../../../oposicion-generada'
import { leerRefuerzoAlumno } from '../../../refuerzo-tablet'
import { createClient } from '@/utils/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import TomarDatosRftClient from './tomar-datos-rft-client'
import type { Json } from '@/database.types'
import { conceptosDePantalla, parsearEstimuloPantalla } from '../../../estimulo-pantalla'
import { cargarImagenes } from '../../../imagenes-estimulo'
import { leerSinError } from '../../../sin-error'
import ConceptosTablet from './conceptos-tablet'
import { cargarSiguientesPasos } from '../../../siguiente-paso-datos'
import { CATEGORIAS_ENTRENAMIENTO, CATEGORIAS_GENERALIZACION, imagenesNecesarias, leerActividadConceptos, actividadTerminada, type Concepto } from '../../../conceptos'

export default async function TomarDatosRftPage({
  params,
  searchParams,
}: {
  params: Promise<{ programaId: string }>
  searchParams: Promise<{ grupo?: string }>
}) {
  const { programaId } = await params
  const { grupo } = await searchParams
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('rol, tambien_terapeuta')
    .eq('id', user.id)
    .single()

  const puedeVer =
    perfil &&
    (perfil.rol === 'superadmin' ||
      perfil.rol === 'terapeuta' ||
      (perfil.rol === 'clinica_admin' && perfil.tambien_terapeuta))

  if (!puedeVer) {
    redirect('/dashboard')
  }

    const { data: programa } = await supabase
    .from('programas_alumno')
    .select(
      'id, nombre, estado, ensayos_por_bloque, alumno_id, programa_base_id, nivel_rft, tipo_respuesta, opciones_respuesta, respuesta_por_fase, secuencia_rft, sin_error, consignas, actividad_tablet, opciones_clase, alternar_ejemplares, cruzar_formas, emparejamiento_respondiente, texto_tablet, solo_texto, deicticos_personas, lenguaje_opciones, alumnos(nombre_anonimizado, refuerzo_tableta), programas_base(instrucciones_terapeuta, ayudas_posibles, video_url, nombre, dominios_curriculo(nivel))'
    )
    .eq('id', programaId)
    .single()

  if (!programa) notFound()

  const alumnoNombre = programa.alumnos?.nombre_anonimizado ?? ''

  // Paso 0 con sets generados: deja preparado el set de la clave que toca
  await asegurarSetClave(supabase, programaId)
  await asegurarGrupoVinculo(supabase, programaId)
  await asegurarRed(supabase, programaId)
  await asegurarNaming(supabase, programaId)
  await asegurarOposicion(supabase, programaId)
  await asegurarComparacion(supabase, programaId)
  await asegurarDistincion(supabase, programaId)
  await asegurarEspaciales(supabase, programaId)
  await asegurarTemporales(supabase, programaId)
  await asegurarCausales(supabase, programaId)
  await asegurarJerarquia(supabase, programaId)
  await asegurarDeicticos(supabase, programaId)
  await asegurarLenguaje(supabase, programaId)
  await asegurarFlex(supabase, programaId)
  await asegurarComprension(supabase, programaId)

  const { data: clases } = await supabase
    .from('clases_rft')
    .select('id, nombre, grupo, respuestas_esperadas, opciones_por_fase, consignas, generado, estimulos_rft(id, etiqueta, nombre, posicion, concepto_imagen, pantalla)')
    .eq('programa_alumno_id', programaId)
    .order('grupo')
    .order('created_at')

  // Imágenes (del banco o propias del centro) de los conceptos que usan las clases
  const conceptos = [
    ...new Set(
      (clases ?? []).flatMap((c) =>
        c.estimulos_rft.flatMap((e) => [e.concepto_imagen, conceptosDePantalla(parsearEstimuloPantalla(e.pantalla))].flat())
      )
    ),
  ].filter((x): x is string => !!x)
  const imagenes = await cargarImagenes(supabase, conceptos)

  // Lo que eligió el niño en la valoración de funciones de cada grupo (el test de
  // transformación espera el símbolo de lo que eligió): la última respuesta a cada pregunta
  const { data: valoraciones } = await supabase
    .from('bloques_ensayo_rft')
    .select('grupo, fecha, ensayos_rft_detalle(pregunta, respuesta)')
    .eq('programa_alumno_id', programaId)
    .eq('fase', 'entrenamiento')
    .eq('posicion_origen', 'A')
    .eq('posicion_destino', 'A')
    .or('grupo.like."Vínculo %",grupo.like."Red %"')
    .order('fecha', { ascending: true })
  // Dominio de los grupos de vínculo y de las redes, también lo no superado (para saber si un test falló)
  const { data: dominioVinculo } = await supabase
    .from('dominio_rft_fases')
    .select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento')
    .eq('programa_alumno_id', programaId)
    .or('grupo.like."Vínculo %",grupo.like."Red %"')
  const eleccionesPrevias: Record<string, Record<string, string>> = {}
  for (const b of valoraciones ?? []) {
    const m = (eleccionesPrevias[b.grupo ?? ''] ??= {})
    for (const d of b.ensayos_rft_detalle) if (d.pregunta && d.respuesta) m[d.pregunta] = d.respuesta
  }

  const { data: dominioFases } = await supabase
    .from('dominio_rft_fases')
    .select('grupo, fase, posicion_origen, posicion_destino, forma_respuesta, via_entrenamiento')
    .eq('programa_alumno_id', programaId)
    .eq('dominado', true)

  // Aprendizaje sin error: escalón del último bloque de cada grupo y relación
  const sinError = leerSinError(programa.sin_error)
  const ultimosEscalones: Record<string, Json> = {}
  if (sinError?.activo) {
    const { data: bloquesSinError } = await supabase
      .from('bloques_ensayo_rft')
      .select('grupo, posicion_origen, posicion_destino, sin_error')
      .eq('programa_alumno_id', programaId)
      .eq('fase', 'entrenamiento')
      .not('sin_error', 'is', null)
      .order('fecha', { ascending: false })
      .limit(300)
    for (const b of bloquesSinError ?? []) {
      const clave = `${b.grupo}__${b.posicion_origen}__${b.posicion_destino}`
      if (!(clave in ultimosEscalones) && b.sin_error) ultimosEscalones[clave] = b.sin_error
    }
  }

  // Siguiente paso según los datos (fallos, estancamiento, generalización…)
  const siguientesPasos = await cargarSiguientesPasos(supabase, programaId)

  // Conceptos básicos generados en la tableta: imágenes de las categorías de
  // entrenamiento y, aparte, de las de generalización
  const actividad = leerActividadConceptos(programa.actividad_tablet)
  let conceptosActividad: { entrenamiento: Concepto[]; generalizacion: Concepto[] } = { entrenamiento: [], generalizacion: [] }
  let imagenesActividad: Awaited<ReturnType<typeof cargarImagenes>> = {}
  if (actividad) {
    const categorias = [...CATEGORIAS_ENTRENAMIENTO, ...CATEGORIAS_GENERALIZACION]
    const { data: banco } = await supabase
      .from('biblioteca_imagenes')
      .select('concepto, nombre')
      .is('clinica_id', null)
      .eq('ejemplar', '1')
      .or(categorias.map((c) => `concepto.like.${c}/%`).join(','))
    const de = (lista: string[]) => (banco ?? []).filter((b) => lista.includes(b.concepto.split('/')[0]))
    conceptosActividad = { entrenamiento: de(CATEGORIAS_ENTRENAMIENTO), generalizacion: de(CATEGORIAS_GENERALIZACION) }
    imagenesActividad = await cargarImagenes(supabase, imagenesNecesarias(actividad, (banco ?? []).map((b) => b.concepto)))
  }

  // Naming (formato de Feder): el set que toca, objetos de relleno para la caja y el aviso
  // de «Imitar Palabras» para el hablante
  const naming = usaNamingGenerado(programa.secuencia_rft)
  let datosNaming: {
    grupo: string | null
    rol: RolNaming | null
    objetos: ObjetoTablet[]
    relleno: ObjetoTablet[]
    imagenes: Awaited<ReturnType<typeof cargarImagenes>>
    avisoImitar: boolean
    terminado: boolean
    sinObjetos: string
    puedeAmpliar: boolean
    ampliaciones: number
    agotado: boolean
    demoras: number[]
    prueba: EstadoDemoras | null
    vocabulario: { categorias: CategoriaVocabulario[]; opciones: OpcionesAmpliacion } | null
  } | null = null
  if (naming) {
    const { data: dominioTodo } = await supabase
      .from('dominio_rft_fases')
      .select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta')
      .eq('programa_alumno_id', programaId)
    const estado = estadoNaming((clases ?? []).map((c) => c.grupo), dominioTodo ?? [])
    const grupoActual = estado.actual ?? null
    const objetos: ObjetoTablet[] = (clases ?? [])
      .filter((c) => c.grupo === grupoActual)
      .sort((x, y) => x.nombre.localeCompare(y.nombre))
      .flatMap((c) => {
        const a = c.estimulos_rft.find((e) => e.posicion === 'A')
        const b = c.estimulos_rft.find((e) => e.posicion === 'B')
        return a && b ? [{ claseId: c.id, palabra: palabraDe(a.nombre), idA: a.id, idB: b.id, concepto_imagen: b.concepto_imagen, pantalla: b.pantalla }] : []
      })
    const sinUsar = (await objetosSinUsar(supabase, programaId)).slice(0, 8)
    const relleno: ObjetoTablet[] = sinUsar.map((o) => ({ claseId: null, palabra: o.palabra, idA: null, idB: null, concepto_imagen: o.concepto_imagen, pantalla: o.pantalla }))
    const { data: imitar } = await supabase
      .from('programas_alumno')
      .select('estado')
      .eq('alumno_id', programa.alumno_id)
      .eq('programa_base_id', ID_IMITAR_PALABRAS)
    // Test en curso: si ya se hizo la presentación, la prueba demorada que toca
    const rolActual = grupoActual ? leerNaming(grupoActual)?.rol ?? null : null
    const { data: ajustesNaming } = await supabase.from('programas_alumno').select('porcentaje_dominio, naming_demoras, naming_ampliacion').eq('id', programaId).single()
    const demoras = leerDemoras(ajustesNaming?.naming_demoras)
    let prueba: EstadoDemoras | null = null
    if (grupoActual && rolActual && esPrueba(rolActual)) {
      const { data: bloquesGrupo } = await supabase
        .from('bloques_ensayo_rft')
        .select('fecha, porcentaje, forma_respuesta, demora_minutos')
        .eq('programa_alumno_id', programaId)
        .eq('grupo', grupoActual)
        .eq('fase', 'generalizacion')
      prueba = estadoDemoras(rolActual, bloquesGrupo ?? [], demoras, Number(ajustesNaming?.porcentaje_dominio ?? 80))
    }
    datosNaming = {
      grupo: grupoActual,
      rol: rolActual,
      objetos,
      demoras,
      prueba,
      // Naming superado: panel para ampliar vocabulario, con el registro por categoría
      vocabulario: estado.puedeAmpliar
        ? {
            categorias: (await vocabularioNaming(supabase, programaId)).map((c) => ({ ...c, aprendidas: c.aprendidas.length })),
            opciones: leerAmpliacion(ajustesNaming?.naming_ampliacion),
          }
        : null,
      relleno,
      imagenes: await cargarImagenes(supabase, [
        ...objetos.map((o) => o.concepto_imagen),
        ...relleno.map((o) => o.concepto_imagen),
        ...[...objetos, ...relleno].flatMap((o) => conceptosDePantalla(parsearEstimuloPantalla(o.pantalla))),
      ]),
      avisoImitar: !(imitar ?? []).some((p) => p.estado === 'dominado'),
      // Superada la categoría y sin ampliación en curso
      terminado: estado.naming && !estado.actual,
      puedeAmpliar: estado.puedeAmpliar,
      ampliaciones: estado.ampliaciones,
      // Ampliación en curso sin set preparado: no quedan estímulos nuevos en la categoría
      agotado: estado.etapaActual === 'ampliacion' && !estado.actual,
      sinObjetos: (await bancoConFotos(supabase, programa.programa_base_id)) ? (await textosServidor()).naming.sinObjetos : (await textosServidor()).objetosAlumno.sinPersonas,
    }
  }

  // «Derivar Relaciones de Oposición»: el grupo y el paso que tocan, con sus estímulos
  const oposicion = usaOposicionGenerada(programa.secuencia_rft)
  let datosOposicion: {
    grupo: string | null
    rol: RolOposicion | null
    paso: PasoOposicion | null
    nombrePaso: string
    clases: ClaseOpo[]
    imagenes: Awaited<ReturnType<typeof cargarImagenes>>
    terminado: boolean
    comprobar: boolean
  } | null = null
  if (oposicion) {
    const tx = await textosServidor()
    const { data: dominioTodo } = await supabase
      .from('dominio_rft_fases')
      .select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta')
      .eq('programa_alumno_id', programaId)
    const estado = estadoOposicion((clases ?? []).map((c) => c.grupo), dominioTodo ?? [])
    const actual = estado.actual
    const aEstimulo = (e: { id: string; nombre: string; concepto_imagen: string | null; pantalla: unknown } | undefined): EstimuloOpo | null =>
      e ? { id: e.id, nombre: e.nombre, concepto_imagen: e.concepto_imagen, pantalla: e.pantalla as Json } : null
    const clasesOpo: ClaseOpo[] = (clases ?? [])
      .filter((c) => c.grupo === actual?.grupo)
      .sort((x, y) => x.nombre.localeCompare(y.nombre))
      .flatMap((c) => {
        const A = aEstimulo(c.estimulos_rft.find((e) => e.posicion === 'A'))
        const p = parDe(A?.concepto_imagen)
        if (!A || !p) return []
        const nombre = (n: string) => n.charAt(0).toUpperCase() + n.slice(1)
        return [{
          claseId: c.id,
          A,
          B: aEstimulo(c.estimulos_rft.find((e) => e.posicion === 'B')),
          C: aEstimulo(c.estimulos_rft.find((e) => e.posicion === 'C')),
          opuestoA: { id: null, nombre: nombre(p.opuesto.nombre), concepto_imagen: p.opuesto.concepto, pantalla: null },
          relaciones: relacionesDe(c.respuestas_esperadas),
          preguntas: { polo: p.polo.preguntas, opuesto: p.opuesto.preguntas },
        }]
      })
    const paso = estado.pasoActual
    const P = tx.oposicion.pasos
    // Grupo nuevo de vínculo o de redes sin datos: antes de enseñar, comprobar los conocidos
    let comprobar = false
    if (actual && (actual.rol === 'vínculo nuevo' || actual.rol === 'red nueva') && actual.paso === 0) {
      const { count } = await supabase.from('bloques_ensayo_rft').select('id', { count: 'exact', head: true }).eq('programa_alumno_id', programaId).eq('grupo', actual.grupo)
      comprobar = !count
    }
    datosOposicion = {
      grupo: actual?.grupo ?? null,
      rol: actual?.rol ?? null,
      paso,
      nombrePaso: !paso ? '' : paso.tipo === 'clave' ? P.clave : paso.tipo === 'combinatorio' ? P.combinatorio(paso.test) : paso.tipo === 'transformacion' ? P.transformacion(paso.test) : P.relacion(paso.origen, paso.destino, paso.test),
      clases: clasesOpo,
      imagenes: await cargarImagenes(supabase, [
        ...clasesOpo.flatMap((k) => [k.A, k.B, k.C, k.opuestoA]).flatMap((e) => (e ? [e.concepto_imagen, ...conceptosDePantalla(parsearEstimuloPantalla(e.pantalla))] : [])),
      ]),
      terminado: estado.faseActual === null,
      comprobar,
    }
  }

  // «Derivar Relaciones de Comparación»: el set que toca
  const comparacion = usaComparacionGenerada(programa.secuencia_rft)
  let datosComparacion: {
    grupo: string | null
    etapa: ReturnType<typeof estadoComparacion>['etapaActual']
    tipo: 'enseñar' | 'probar' | 'puente' | null
    nombreSet: string
    claseId: string | null
    objetos: ObjetoComp[]
    imagenes: Awaited<ReturnType<typeof cargarImagenes>>
    terminado: boolean
    comprobar: boolean
  } | null = null
  if (comparacion) {
    const tx = await textosServidor()
    const { data: dominioTodo } = await supabase
      .from('dominio_rft_fases')
      .select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta')
      .eq('programa_alumno_id', programaId)
    const estado = estadoComparacion((clases ?? []).map((c) => c.grupo), dominioTodo ?? [])
    const actual = estado.actual
    const clase = (clases ?? []).find((c) => c.grupo === actual?.grupo)
    const objetos: ObjetoComp[] = (clase?.estimulos_rft ?? [])
      .sort((a, b) => (a.posicion ?? '').localeCompare(b.posicion ?? ''))
      .map((e) => ({ nombre: e.nombre, concepto_imagen: e.concepto_imagen, sim: (e.pantalla as { sim?: string } | null)?.sim ?? null }))
    // Primer set de monedas (aún sin bloques en la etapa «dos»): comprobar antes
    let comprobar = false
    if (actual && actual.etapa === 'dos' && actual.tipo === 'enseñar' && !estado.sets.some((s) => s.etapa === 'dos' && s.grupo !== actual.grupo)) {
      const { count } = await supabase.from('bloques_ensayo_rft').select('id', { count: 'exact', head: true }).eq('programa_alumno_id', programaId).eq('grupo', actual.grupo)
      comprobar = !count
    }
    datosComparacion = {
      grupo: actual?.grupo ?? null,
      etapa: actual?.etapa ?? null,
      tipo: actual?.tipo ?? null,
      nombreSet: actual ? `${tx.comparacion.etapas[actual.etapa]} · ${tx.comparacion.tipos[actual.tipo]}` : '',
      claseId: clase?.id ?? null,
      objetos,
      imagenes: await cargarImagenes(supabase, [...objetos.map((o) => o.concepto_imagen), ...(actual && conMonedas(actual.etapa) ? ['alimentos/gominolas'] : [])]),
      terminado: estado.etapaActual === null,
      comprobar,
    }
  }

  // «Derivar Relaciones de Distinción»: el set que toca
  const distincion = usaDistincionGenerada(programa.secuencia_rft)
  let datosDistincion: {
    grupo: string | null
    etapa: ReturnType<typeof estadoDistincion>['etapaActual']
    tipo: 'enseñar' | 'probar' | 'puente' | null
    nombreSet: string
    claseId: string | null
    pares: ParVinculo[]
    sims: string[]
    imagenes: Awaited<ReturnType<typeof cargarImagenes>>
    terminado: boolean
    comprobar: boolean
  } | null = null
  if (distincion) {
    const tx = await textosServidor()
    const { data: dominioTodo } = await supabase
      .from('dominio_rft_fases')
      .select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta')
      .eq('programa_alumno_id', programaId)
    const estado = estadoDistincion((clases ?? []).map((c) => c.grupo), dominioTodo ?? [])
    const actual = estado.actual
    const clase = (clases ?? []).find((c) => c.grupo === actual?.grupo)
    // Todas las clases del set (el vínculo tiene una por pareja), por etiqueta
    const est = (clases ?? []).filter((c) => c.grupo === actual?.grupo).flatMap((c) => c.estimulos_rft).sort((a, b) => (a.etiqueta ?? '').localeCompare(b.etiqueta ?? ''))
    const simDe = (e: { pantalla: unknown }) => (e.pantalla as { sim?: string } | null)?.sim ?? null
    // Vínculo: parejas por orden de etiqueta (A<n>-k con B<n>-k)
    const conocidos = est.filter((e) => e.posicion === 'A' && conocidoDe(e.concepto_imagen))
    const simbolosB = est.filter((e) => e.posicion === 'B' && simDe(e))
    const pares: ParVinculo[] = actual && faseEtapaDistincion(actual.etapa) === 'vinculo'
      ? conocidos.map((e, k) => ({ conocido: conocidoDe(e.concepto_imagen)!, sim: simDe(simbolosB[k] ?? { pantalla: null }) ?? '' })).filter((p) => p.sim)
      : []
    const sims = est.map(simDe).filter((x): x is string => !!x)
    let comprobar = false
    if (actual && actual.etapa === 'vinculo' && actual.tipo !== 'puente') {
      const { count } = await supabase.from('bloques_ensayo_rft').select('id', { count: 'exact', head: true }).eq('programa_alumno_id', programaId).eq('grupo', actual.grupo)
      comprobar = !count
    }
    datosDistincion = {
      grupo: actual?.grupo ?? null,
      etapa: actual?.etapa ?? null,
      tipo: actual?.tipo ?? null,
      nombreSet: actual ? `${tx.distincion.etapas[actual.etapa]} · ${tx.distincion.tipos[actual.tipo]}` : '',
      claseId: clase?.id ?? null,
      pares,
      sims,
      imagenes: await cargarImagenes(supabase, pares.map((p) => p.conocido.concepto)),
      terminado: estado.etapaActual === null,
      comprobar,
    }
  }

  // «Derivar Relaciones Espaciales»: el set que toca
  const espaciales = usaEspacialesGenerada(programa.secuencia_rft)
  let datosEspaciales: {
    grupo: string | null
    etapa: ReturnType<typeof estadoEspaciales>['etapaActual']
    tipo: 'enseñar' | 'probar' | 'puente' | null
    nombreSet: string
    claseId: string | null
    sims: string[]
    imagenes: Awaited<ReturnType<typeof cargarImagenes>>
    terminado: boolean
    puedeCuatro: boolean
    cuatroHecha: boolean
  } | null = null
  if (espaciales) {
    const tx = await textosServidor()
    const { data: dominioTodo } = await supabase
      .from('dominio_rft_fases')
      .select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta')
      .eq('programa_alumno_id', programaId)
    const estado = estadoEspaciales((clases ?? []).map((c) => c.grupo), dominioTodo ?? [])
    const actual = estado.actual
    const clase = (clases ?? []).find((c) => c.grupo === actual?.grupo)
    const sims = [...(clase?.estimulos_rft ?? [])]
      .sort((a, b) => (a.etiqueta ?? '').localeCompare(b.etiqueta ?? ''))
      .map((e) => (e.pantalla as { sim?: string } | null)?.sim)
      .filter((x): x is string => !!x)
    datosEspaciales = {
      grupo: actual?.grupo ?? null,
      etapa: actual?.etapa ?? null,
      tipo: actual?.tipo ?? null,
      nombreSet: actual ? `${tx.espaciales.etapas[actual.etapa]} · ${tx.espaciales.tipos[actual.tipo]}` : '',
      claseId: clase?.id ?? null,
      sims,
      imagenes: actual && faseEtapaEspacial(actual.etapa) === 'clave' ? await cargarImagenes(supabase, CONCEPTOS_ESPACIALES) : {},
      terminado: estado.etapaActual === null,
      puedeCuatro: estado.puedeCuatro,
      cuatroHecha: estado.cuatroHecha,
    }
  }

  // «Derivar Relaciones Temporales»: el set que toca
  const temporales = usaTemporalesGenerada(programa.secuencia_rft)
  let datosTemporales: {
    grupo: string | null
    etapa: ReturnType<typeof estadoTemporales>['etapaActual']
    tipo: 'enseñar' | 'probar' | 'puente' | null
    nombreSet: string
    claseId: string | null
    sims: string[]
    imagenes: Awaited<ReturnType<typeof cargarImagenes>>
    terminado: boolean
  } | null = null
  if (temporales) {
    const tx = await textosServidor()
    const { data: dominioTodo } = await supabase
      .from('dominio_rft_fases')
      .select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta')
      .eq('programa_alumno_id', programaId)
    const estado = estadoTemporales((clases ?? []).map((c) => c.grupo), dominioTodo ?? [])
    const actual = estado.actual
    const clase = (clases ?? []).find((c) => c.grupo === actual?.grupo)
    const sims = [...(clase?.estimulos_rft ?? [])]
      .sort((a, b) => (a.etiqueta ?? '').localeCompare(b.etiqueta ?? ''))
      .map((e) => (e.pantalla as { sim?: string } | null)?.sim)
      .filter((x): x is string => !!x)
    datosTemporales = {
      grupo: actual?.grupo ?? null,
      etapa: actual?.etapa ?? null,
      tipo: actual?.tipo ?? null,
      nombreSet: actual ? `${tx.temporales.etapas[actual.etapa]} · ${tx.temporales.tipos[actual.tipo]}` : '',
      claseId: clase?.id ?? null,
      sims,
      imagenes: actual && faseEtapaTemporal(actual.etapa) === 'clave' ? await cargarImagenes(supabase, CONCEPTOS_TEMPORALES) : {},
      terminado: estado.etapaActual === null,
    }
  }

  // «Derivar Relaciones Causales»: el set que toca
  const causales = usaCausalesGenerada(programa.secuencia_rft)
  let datosCausales: {
    grupo: string | null
    etapa: ReturnType<typeof estadoCausales>['etapaActual']
    tipo: 'enseñar' | 'probar' | 'puente' | null
    nombreSet: string
    claseId: string | null
    sims: string[]
    imagenes: Awaited<ReturnType<typeof cargarImagenes>>
    terminado: boolean
    puedeDos: boolean
    dosHecha: boolean
  } | null = null
  if (causales) {
    const tx = await textosServidor()
    const { data: dominioTodo } = await supabase
      .from('dominio_rft_fases')
      .select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta')
      .eq('programa_alumno_id', programaId)
    const estado = estadoCausales((clases ?? []).map((c) => c.grupo), dominioTodo ?? [])
    const actual = estado.actual
    const clase = (clases ?? []).find((c) => c.grupo === actual?.grupo)
    const sims = [...(clase?.estimulos_rft ?? [])]
      .sort((a, b) => (a.etiqueta ?? '').localeCompare(b.etiqueta ?? ''))
      .map((e) => (e.pantalla as { sim?: string } | null)?.sim)
      .filter((x): x is string => !!x)
    datosCausales = {
      grupo: actual?.grupo ?? null,
      etapa: actual?.etapa ?? null,
      tipo: actual?.tipo ?? null,
      nombreSet: actual ? `${tx.causales.etapas[actual.etapa]} · ${tx.causales.tipos[actual.tipo]}` : '',
      claseId: clase?.id ?? null,
      sims,
      imagenes: actual && faseEtapaCausal(actual.etapa) === 'clave' ? await cargarImagenes(supabase, CONCEPTOS_CAUSALES_GEN) : {},
      terminado: estado.etapaActual === null,
      puedeDos: estado.puedeDos,
      dosHecha: estado.dosHecha,
    }
  }

  // «Comprensión Relacional»: fases 6 y 7, al terminar las fases 1–5
  let datosComprension: (ReturnType<typeof estadoComprension> & { claseId: string | null; preguntas: ReturnType<typeof preguntasAprendidas> }) | null = null
  if (usaComprensionGenerada(programa.secuencia_rft)) {
    const { data: dominioC } = await supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado').eq('programa_alumno_id', programaId)
    const lista = (clases ?? []) as Parameters<typeof preguntasAprendidas>[0]
    if (fasesBaseTerminadas(programa.secuencia_rft, programa.nivel_rft, lista, dominioC ?? [])) {
      const e = estadoComprension(lista.map((c) => c.grupo), dominioC ?? [])
      datosComprension = { ...e, claseId: (clases ?? []).find((c) => c.grupo === e.actual?.grupo)?.id ?? null, preguntas: preguntasAprendidas(lista) }
    }
  }

  // «Flexibilidad y Fluidez Cognitiva»: el paso que toca
  const flex = usaFlexGenerada(programa.secuencia_rft)
  let datosFlex: (ReturnType<typeof estadoFlex> & { claseId: string | null }) | null = null
  if (flex) {
    const { data: dominioF } = await supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado').eq('programa_alumno_id', programaId)
    const e = estadoFlex((clases ?? []).map((c) => c.grupo), dominioF ?? [])
    datosFlex = { ...e, claseId: (clases ?? []).find((c) => c.grupo === e.actual)?.id ?? null }
  }

  // «Generalizar al lenguaje» (Coordinación): se abre al derivar las redes
  let datosLenguaje: (ReturnType<typeof estadoLenguaje> & { claseId: string | null }) | null = null
  if (usaLenguajeGenerado(programa.secuencia_rft)) {
    const { data: dominioL } = await supabase
      .from('dominio_rft_fases')
      .select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento')
      .eq('programa_alumno_id', programaId)
    const grupos = (clases ?? []).map((c) => c.grupo)
    const redes = grupos.filter(esGrupoRed)
    if (redes.length && estadoRed(redes, dominioL ?? []).derivada) {
      const e = estadoLenguaje(grupos, dominioL ?? [])
      datosLenguaje = { ...e, claseId: (clases ?? []).find((c) => c.grupo === e.actual?.grupo)?.id ?? null }
    }
  }

  // «Derivar Relaciones Deícticas»: la parte de la fase 1 que toca (material real)
  const deicticos = usaDeicticosGenerada(programa.secuencia_rft)
  let datosDeicticos: ReturnType<typeof estadoDeicticos> & { claseId: string | null } = { ...estadoDeicticos([], []), claseId: null }
  let sondasDeicticas: { fecha: string; resultados: { sonda: string; superada: boolean }[] } | null = null
  if (deicticos) {
    const { data: dominioTodo } = await supabase
      .from('dominio_rft_fases')
      .select('grupo, fase, posicion_origen, posicion_destino, dominado')
      .eq('programa_alumno_id', programaId)
    const estado = estadoDeicticos((clases ?? []).map((c) => c.grupo), dominioTodo ?? [])
    datosDeicticos = { ...estado, claseId: (clases ?? []).find((c) => c.grupo === estado.actual)?.id ?? null }
    // Últimas sondas de generalización (fase 3)
    const grupoSondas = (clases ?? []).find((c) => esGrupoSondasDeicticas(c.grupo))?.grupo
    if (grupoSondas) {
      const { data: ultima } = await supabase
        .from('bloques_ensayo_rft')
        .select('fecha, ensayos_rft_detalle(correcto, generado)')
        .eq('programa_alumno_id', programaId)
        .eq('grupo', grupoSondas)
        .order('fecha', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (ultima)
        sondasDeicticas = {
          fecha: ultima.fecha,
          resultados: resultadoSondas(ultima.ensayos_rft_detalle.map((d) => ({ sonda: ((d.generado ?? {}) as { sonda?: string }).sonda, correcto: d.correcto }))),
        }
    }
  }

  // «Derivar Relaciones Jerárquicas»: el set que toca
  const jerarquia = usaJerarquiaGenerada(programa.secuencia_rft)
  let datosJerarquia: {
    grupo: string | null
    etapa: ReturnType<typeof estadoJerarquia>['etapaActual']
    tipo: 'enseñar' | 'probar' | 'puente' | null
    nombreSet: string
    claseId: string | null
    sims: string[]
    imagenes: Awaited<ReturnType<typeof cargarImagenes>>
    terminado: boolean
    puedeCompletar: boolean
    completarHecha: boolean
  } | null = null
  if (jerarquia) {
    const tx = await textosServidor()
    const { data: dominioTodo } = await supabase
      .from('dominio_rft_fases')
      .select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta')
      .eq('programa_alumno_id', programaId)
    const estado = estadoJerarquia((clases ?? []).map((c) => c.grupo), dominioTodo ?? [])
    const actual = estado.actual
    const clase = (clases ?? []).find((c) => c.grupo === actual?.grupo)
    const sims = [...(clase?.estimulos_rft ?? [])]
      .sort((a, b) => (a.etiqueta ?? '').localeCompare(b.etiqueta ?? ''))
      .map((e) => (e.pantalla as { sim?: string } | null)?.sim)
      .filter((x): x is string => !!x)
    datosJerarquia = {
      grupo: actual?.grupo ?? null,
      etapa: actual?.etapa ?? null,
      tipo: actual?.tipo ?? null,
      nombreSet: actual ? `${tx.jerarquia.etapas[actual.etapa]} · ${tx.jerarquia.tipos[actual.tipo]}` : '',
      claseId: clase?.id ?? null,
      sims,
      // La clave y el vínculo usan imágenes de objetos conocidos
      imagenes: actual && (faseEtapaJer(actual.etapa) === 'clave' || actual.etapa === 'vinculo') ? await cargarImagenes(supabase, CONCEPTOS_JERARQUIA) : {},
      terminado: estado.etapaActual === null,
      puedeCompletar: estado.puedeCompletar,
      completarHecha: estado.completarHecha,
    }
  }

  // Fase final de clases fijas («<fase> · Grupo N») tras lo que tiene pantalla propia: en
  // Coordinación, las redes con estímulos reales tras el lenguaje; en Temporales, el orden de los
  // números; en Deícticos, comprender a los demás; en Analogía y Metáforas, las metáforas tras la
  // actividad. Al terminar lo anterior, se registra con la pantalla general
  const hayFaseFija = (clases ?? []).some((c) => /^.+ · Grupo \d+$/.test(c.grupo))
  const faseFija =
    hayFaseFija &&
    (!!datosLenguaje?.terminado ||
      !!datosTemporales?.terminado ||
      (deicticos && datosDeicticos.terminado) ||
      (!!actividad && actividadTerminada(actividad, (dominioFases ?? []).map((d) => ({ ...d, dominado: true })))))
  if (faseFija) datosLenguaje = null
  // Con voz en los números, la hora y el orden; en las historias y frases, el terapeuta lee
  const sinAudioFaseFija = !!actividad || deicticos

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 sm:p-8">
      <div>
        <Link
          href={`/dashboard/programas-rft/${programa.id}`}
          className="text-sm text-indigo-600 hover:underline"
        >
          ← Volver a {programa.nombre}
        </Link>
        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-amber-600">Toma de datos RFT</p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">
          {alumnoNombre} — {programa.nombre}
        </h1>
      </div>

      {actividad && !faseFija && (
        <ConceptosTablet
          programaAlumnoId={programa.id}
          alumnoId={programa.alumno_id}
          refuerzo={leerRefuerzoAlumno((programa.alumnos as { refuerzo_tableta?: unknown } | null)?.refuerzo_tableta)}
          actividad={actividad}
          conceptos={conceptosActividad}
          imagenes={imagenesActividad}
          dominados={(dominioFases ?? [])
            .filter((d) => d.fase !== 'generalizacion' && d.fase !== 'mantenimiento' && d.posicion_origen === 'A' && d.posicion_destino === 'A' && d.forma_respuesta === 'oyente')
            .map((d) => d.grupo)}
          dominadosHablante={(dominioFases ?? [])
            .filter((d) => d.fase !== 'generalizacion' && d.fase !== 'mantenimiento' && d.posicion_origen === 'A' && d.posicion_destino === 'A' && d.forma_respuesta === 'hablante')
            .map((d) => d.grupo)}
          ensayosPorBloque={programa.ensayos_por_bloque}
          sinError={sinError}
          ultimosEscalones={ultimosEscalones}
          siguientesPasos={siguientesPasos}
        />
      )}

      {/* Abstracción de claves con ensayos generados: solo la tableta (registrar
          con material ensayo a ensayo no compensa y sus opciones no aplican) */}
      {naming && datosNaming && (
        <NamingTablet
          programaAlumnoId={programa.id}
          programaBaseId={programa.programa_base_id}
          pregunta={preguntaNaming(programa.consignas)}
          disena={await puedeDisenar(supabase)}
          alumnoId={programa.alumno_id}
          grupo={datosNaming.grupo}
          rol={datosNaming.rol}
          titulo={programa.nombre}
          objetos={datosNaming.objetos}
          relleno={datosNaming.relleno}
          imagenes={datosNaming.imagenes}
          refuerzo={leerRefuerzoAlumno((programa.alumnos as { refuerzo_tableta?: unknown } | null)?.refuerzo_tableta)}
          avisoImitar={datosNaming.avisoImitar}
          terminado={datosNaming.terminado}
          sinObjetos={datosNaming.sinObjetos}
          puedeAmpliar={datosNaming.puedeAmpliar}
          ampliaciones={datosNaming.ampliaciones}
          agotado={datosNaming.agotado}
          demoras={datosNaming.demoras}
          prueba={datosNaming.prueba}
          vocabulario={datosNaming.vocabulario}
        />
      )}

      {oposicion && datosOposicion && (
        <OposicionTablet
          programaAlumnoId={programa.id}
          alumnoId={programa.alumno_id}
          grupo={datosOposicion.grupo}
          rol={datosOposicion.rol}
          paso={datosOposicion.paso}
          nombrePaso={datosOposicion.nombrePaso}
          titulo={programa.nombre}
          clases={datosOposicion.clases}
          imagenes={datosOposicion.imagenes}
          refuerzo={leerRefuerzoAlumno((programa.alumnos as { refuerzo_tableta?: unknown } | null)?.refuerzo_tableta)}
          terminado={datosOposicion.terminado}
          comprobar={datosOposicion.comprobar}
        />
      )}

      {comparacion && datosComparacion && (
        <ComparacionTablet
          programaAlumnoId={programa.id}
          alumnoId={programa.alumno_id}
          grupo={datosComparacion.grupo}
          etapa={datosComparacion.etapa}
          tipo={datosComparacion.tipo}
          nombreSet={datosComparacion.nombreSet}
          titulo={programa.nombre}
          claseId={datosComparacion.claseId}
          objetos={datosComparacion.objetos}
          imagenes={datosComparacion.imagenes}
          refuerzo={leerRefuerzoAlumno((programa.alumnos as { refuerzo_tableta?: unknown } | null)?.refuerzo_tableta)}
          terminado={datosComparacion.terminado}
          comprobar={datosComparacion.comprobar}
        />
      )}

      {distincion && datosDistincion && (
        <DistincionTablet
          programaAlumnoId={programa.id}
          alumnoId={programa.alumno_id}
          grupo={datosDistincion.grupo}
          etapa={datosDistincion.etapa}
          tipo={datosDistincion.tipo}
          nombreSet={datosDistincion.nombreSet}
          titulo={programa.nombre}
          claseId={datosDistincion.claseId}
          pares={datosDistincion.pares}
          sims={datosDistincion.sims}
          imagenes={datosDistincion.imagenes}
          refuerzo={leerRefuerzoAlumno((programa.alumnos as { refuerzo_tableta?: unknown } | null)?.refuerzo_tableta)}
          terminado={datosDistincion.terminado}
          comprobar={datosDistincion.comprobar}
        />
      )}

      {espaciales && datosEspaciales && (
        <EspacialesTablet
          programaAlumnoId={programa.id}
          alumnoId={programa.alumno_id}
          grupo={datosEspaciales.grupo}
          etapa={datosEspaciales.etapa}
          tipo={datosEspaciales.tipo}
          nombreSet={datosEspaciales.nombreSet}
          titulo={programa.nombre}
          claseId={datosEspaciales.claseId}
          sims={datosEspaciales.sims}
          imagenes={datosEspaciales.imagenes}
          refuerzo={leerRefuerzoAlumno((programa.alumnos as { refuerzo_tableta?: unknown } | null)?.refuerzo_tableta)}
          terminado={datosEspaciales.terminado}
          puedeCuatro={datosEspaciales.puedeCuatro}
          cuatroHecha={datosEspaciales.cuatroHecha}
        />
      )}

      {temporales && datosTemporales && !faseFija && (
        <TemporalesTablet
          programaAlumnoId={programa.id}
          alumnoId={programa.alumno_id}
          grupo={datosTemporales.grupo}
          etapa={datosTemporales.etapa}
          tipo={datosTemporales.tipo}
          nombreSet={datosTemporales.nombreSet}
          titulo={programa.nombre}
          claseId={datosTemporales.claseId}
          sims={datosTemporales.sims}
          imagenes={datosTemporales.imagenes}
          refuerzo={leerRefuerzoAlumno((programa.alumnos as { refuerzo_tableta?: unknown } | null)?.refuerzo_tableta)}
          terminado={datosTemporales.terminado}
        />
      )}

      {causales && datosCausales && (
        <CausalesTablet
          programaAlumnoId={programa.id}
          alumnoId={programa.alumno_id}
          grupo={datosCausales.grupo}
          etapa={datosCausales.etapa}
          tipo={datosCausales.tipo}
          nombreSet={datosCausales.nombreSet}
          titulo={programa.nombre}
          claseId={datosCausales.claseId}
          sims={datosCausales.sims}
          imagenes={datosCausales.imagenes}
          refuerzo={leerRefuerzoAlumno((programa.alumnos as { refuerzo_tableta?: unknown } | null)?.refuerzo_tableta)}
          terminado={datosCausales.terminado}
          puedeDos={datosCausales.puedeDos}
          dosHecha={datosCausales.dosHecha}
        />
      )}

      {jerarquia && datosJerarquia && (
        <JerarquiaTablet
          programaAlumnoId={programa.id}
          alumnoId={programa.alumno_id}
          grupo={datosJerarquia.grupo}
          etapa={datosJerarquia.etapa}
          tipo={datosJerarquia.tipo}
          nombreSet={datosJerarquia.nombreSet}
          titulo={programa.nombre}
          claseId={datosJerarquia.claseId}
          sims={datosJerarquia.sims}
          imagenes={datosJerarquia.imagenes}
          refuerzo={leerRefuerzoAlumno((programa.alumnos as { refuerzo_tableta?: unknown } | null)?.refuerzo_tableta)}
          terminado={datosJerarquia.terminado}
          puedeCompletar={datosJerarquia.puedeCompletar}
          completarHecha={datosJerarquia.completarHecha}
        />
      )}

      {deicticos && !faseFija && (
        <DeicticosTablet
          programaAlumnoId={programa.id}
          alumnoId={programa.alumno_id}
          grupo={datosDeicticos.actual}
          claseId={datosDeicticos.claseId}
          parte={datosDeicticos.parteActual}
          hechas={datosDeicticos.hechas}
          titulo={programa.nombre}
          terminado={datosDeicticos.terminado}
          personas={leerPersonas(programa.deicticos_personas)}
          sondas={sondasDeicticas}
        />
      )}

      {datosComprension && (
        <LenguajeTablet
          programaAlumnoId={programa.id}
          alumnoId={programa.alumno_id}
          grupo={datosComprension.actual?.grupo ?? null}
          claseId={datosComprension.claseId}
          rol={datosComprension.actual?.rol ?? null}
          nivel={null}
          hechos={[]}
          opciones={programa.lenguaje_opciones}
          refuerzo={leerRefuerzoAlumno((programa.alumnos as { refuerzo_tableta?: unknown } | null)?.refuerzo_tableta)}
          terminado={datosComprension.terminado}
          comprension={{ fase: datosComprension.actual?.fase ?? datosComprension.faseActual ?? 'mezcla', hechas: datosComprension.hechas, preguntas: datosComprension.preguntas }}
        />
      )}

      {flex && datosFlex && (
        <FlexibilidadTablet
          programaAlumnoId={programa.id}
          alumnoId={programa.alumno_id}
          grupo={datosFlex.actual}
          claseId={datosFlex.claseId}
          fase={datosFlex.pasoActual?.fase ?? null}
          etapa={datosFlex.pasoActual?.etapa ?? null}
          hechas={FASES_FLEX.filter((f) => datosFlex!.faseHecha(f))}
          refuerzo={leerRefuerzoAlumno((programa.alumnos as { refuerzo_tableta?: unknown } | null)?.refuerzo_tableta)}
          terminado={datosFlex.terminado}
        />
      )}

      {datosLenguaje && (
        <LenguajeTablet
          programaAlumnoId={programa.id}
          alumnoId={programa.alumno_id}
          grupo={datosLenguaje.actual?.grupo ?? null}
          claseId={datosLenguaje.claseId}
          rol={datosLenguaje.actual?.rol ?? null}
          nivel={datosLenguaje.actual?.nivel ?? null}
          hechos={datosLenguaje.hechos}
          opciones={programa.lenguaje_opciones}
          refuerzo={leerRefuerzoAlumno((programa.alumnos as { refuerzo_tableta?: unknown } | null)?.refuerzo_tableta)}
          terminado={datosLenguaje.terminado}
        />
      )}

      {(!actividad || faseFija) && !naming && !oposicion && !comparacion && !distincion && !espaciales && (!temporales || faseFija) && !causales && !jerarquia && (!deicticos || faseFija) && !datosLenguaje && !flex && !datosComprension && (
      <TomarDatosRftClient
        programaAlumnoId={programa.id}
        alumnoId={programa.alumno_id}
        refuerzo={leerRefuerzoAlumno((programa.alumnos as { refuerzo_tableta?: unknown } | null)?.refuerzo_tableta)}
        clases={clases ?? []}
        ensayosPorBloqueDefecto={programa.ensayos_por_bloque}
        instrucciones={programa.programas_base?.instrucciones_terapeuta ?? null}
        ayudasPosibles={programa.programas_base?.ayudas_posibles ?? null}
        videoUrl={programa.programas_base?.video_url ?? null}
        // Programas en solo texto: sin audio; el terapeuta lee la frase
        sinAudio={faseFija ? sinAudioFaseFija : programa.solo_texto}
        grupoInicial={grupo ?? null}
        dominioFases={dominioFases ?? []}
        nivelRft={programa.nivel_rft}
        respuesta={{
          tipo_respuesta: programa.tipo_respuesta,
          opciones_respuesta: programa.opciones_respuesta,
          respuesta_por_fase: programa.respuesta_por_fase,
        }}
        secuenciaPrograma={programa.secuencia_rft}
        imagenes={imagenes}
        sinError={sinError}
        ultimosEscalones={ultimosEscalones}
        consignas={programa.consignas}
        opcionesClase={programa.opciones_clase}
        alternarEjemplares={programa.alternar_ejemplares}
        cruzarFormas={programa.cruzar_formas}
        emparejamientoRespondiente={programa.emparejamiento_respondiente}
        textoTablet={programa.texto_tablet}
        eleccionesPrevias={eleccionesPrevias}
        dominioVinculo={dominioVinculo ?? []}
        siguientesPasos={siguientesPasos}
      />
      )}
    </div>
  )
}