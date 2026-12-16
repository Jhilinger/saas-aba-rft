'use server'

import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { revalidatePath } from 'next/cache'
import { FASES_QUE_REQUIEREN_CONEXION, construirGrafoEntrenado, estanConectadas, grupoCerrado, pasoDeSecuenciaHabilitado } from './relaciones-rft'
import { secuenciaDelGrupo } from '../../../secuencia-rft'
import { coerceNivelRft, FASES_POR_NIVEL, NOMBRE_NIVEL_RFT } from '../../../niveles-rft'
import { duracionValida, latenciaMedia, latenciaValida } from '../../tiempos'
import { leerEscalonBloque } from '../../../sin-error'
import type { Json } from '@/database.types'
import { cargarSiguientesPasos } from '../../../siguiente-paso-datos'
import type { Paso } from '../../../siguiente-paso'
import { leerVinculo } from '../../../vinculo-generado'
import { leerRed } from '../../../red-generada'
import { nombreGrupo } from '../../../nombres-grupos'
import { textosServidor } from '../../../textos/servidor'
import { etiquetaDe, sustitutoDe, valoracionConsistente } from '../../../funciones-psicologicas'
import { nombreConcepto } from '../../../vinculo-generado-servidor'
import { esPrueba, estadoDemoras, formasRol, leerAmpliacion, leerDemoras, leerNaming, OPCIONES_DEMORAS, pasoForma, type EstadoDemoras } from '../../../naming-generado'
import { asegurarNaming, insertarClaseNaming, objetosSinUsar, palabraDe } from '../../../naming-generado-servidor'
import { cambiarParOposicion } from '../../../oposicion-generada-servidor'
import { leerPersonas } from '../../../deicticos-generada'
import { esGrupoLenguaje } from '../../../lenguaje-generado'
import { esGrupoComprension } from '../../../comprension-generada'
import { asegurarSondasDeicticas } from '../../../deicticos-generada-servidor'
import { cambiarConocidoDistincion as cambiarConocidoDistincionServidor } from '../../../distincion-generada-servidor'
import { empezarRedCuatro as empezarRedCuatroServidor } from '../../../espaciales-generada-servidor'
import { empezarDosCausas as empezarDosCausasServidor } from '../../../causales-generada-servidor'
import { empezarCompletarRed as empezarCompletarRedServidor } from '../../../jerarquia-generada-servidor'

// En los conceptos generados en la tableta no hay clase ni estímulos fijos:
// los ids van a null y el ensayo se describe en generado
// Id del bloque a partir del programa y del inicio del bloque (los últimos 12 dígitos del
// uuid del programa se cambian por la marca de tiempo en hexadecimal)
function idDeBloque(programaAlumnoId: string, inicio: number | null): string | null {
  if (!inicio || !Number.isFinite(inicio) || !/^[0-9a-f-]{36}$/i.test(programaAlumnoId)) return null
  return programaAlumnoId.slice(0, 24) + Math.floor(inicio).toString(16).padStart(12, '0').slice(-12)
}

type EnsayoInput = {
  claseId: string | null
  estimuloOrigenId: string | null
  estimuloDestinoId: string | null
  generado?: Json
  pregunta?: string
  correcto: boolean
  ayuda: string
  latenciaMs?: number | null
  respuesta?: string | null
  // Ayudas de menor a mayor: nivel con que acertó tras fallar (1–5)
  nivelAyuda?: number | null
  // Bloques que mezclan oyente y hablante: la forma de este ensayo
  forma?: 'oyente' | 'hablante' | null
}

// Ensayo de transferencia: el mismo ensayo sin ayuda tras acertar con ayuda
type TransferenciaInput = {
  claseId: string | null
  estimuloOrigenId: string | null
  estimuloDestinoId: string | null
  correcto: boolean
  latenciaMs?: number | null
  respuesta?: string | null
  generado?: Json
}

function nivelAyudaValido(v: unknown): number | null {
  return typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 5 ? v : null
}

type ControlInput = {
  claseId: string
  estimuloOrigenId: string
  pregunta: string
  respuesta: string | null
  correcto: boolean
}

// Texto libre del alumno o pregunta del terapeuta: recortado y con límite
function textoLimitado(valor: unknown, maximo: number): string | null {
  if (typeof valor !== 'string') return null
  const limpio = valor.trim()
  return limpio ? limpio.slice(0, maximo) : null
}
// "directo" existe en el enum de la base de datos pero nunca ha sido
// seleccionable desde la interfaz (no encaja con el flujo de comparación
// tipo match-to-sample que usan el resto de fases) — se deja fuera de la
// lista de fases válidas para que la API tampoco lo acepte.
const FASES_VALIDAS = ['entrenamiento', 'test_mutuo', 'test_combinatorio', 'transformacion_funciones', 'generalizacion', 'mantenimiento', 'linea_base'] as const
type FaseRft = (typeof FASES_VALIDAS)[number]
const AYUDAS_VALIDAS = ['independiente', 'verbal', 'verbal_parcial', 'gestual', 'visual', 'modelado', 'fisica_parcial', 'fisica_total', 'textual'] as const
type AyudaRft = (typeof AYUDAS_VALIDAS)[number]

// Fases donde tiene sentido reevaluar el dominio del grupo
// (entrenamiento no cuenta como criterio de dominio, es donde se enseña)
const FASES_QUE_EVALUAN_DOMINIO = [
  'entrenamiento',
  'test_mutuo',
  'test_combinatorio',
  'transformacion_funciones',
]

export async function guardarBloqueRft(
  programaAlumnoId: string,
  alumnoId: string,
  grupo: string,
  fase: string,
  posicionOrigen: string,
  posicionDestino: string,
  numComparativos: number,
  ensayos: EnsayoInput[],
  notas?: string,
  duracionSegundos?: number | null,
  controles: ControlInput[] = [],
  modo: 'material' | 'tableta' = 'material',
  // Escalón de aprendizaje sin error con que se hizo el bloque (solo entrenamiento)
  sinError: unknown = null,
  transferencias: TransferenciaInput[] = [],
  // Clave y opciones también en texto (solo en la tableta)
  conTexto = false,
  // Oyente (elige entre opciones) o hablante (responde sin opciones): el
  // dominio de cada combinación se lleva por separado para cada forma
  formaRespuesta: 'oyente' | 'hablante' = 'oyente',
  // Fichas iguales como apoyo visual (programas verbales): no cuenta para el dominio
  apoyoVisual = false,
  // Marca de tiempo del inicio del bloque: lo identifica (reintentos sin duplicar)
  inicioBloque: number | null = null,
  // Naming: minutos de la prueba demorada (null en el bloque de presentación)
  demoraMinutos: number | null = null
) {
  const forma = formaRespuesta === 'hablante' ? 'hablante' : 'oyente'
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  if (ensayos.length === 0) return { error: 'No hay ensayos que guardar' }

  // Reintento de un bloque que ya se guardó (se perdió la respuesta): se da por guardado
  const idBloque = idDeBloque(programaAlumnoId, inicioBloque)
  if (idBloque) {
    const { data: yaGuardado } = await supabase.from('bloques_ensayo_rft').select('aciertos, total_ensayos').eq('id', idBloque).maybeSingle()
    if (yaGuardado) {
      return {
        success: true,
        porcentaje: Math.round((yaGuardado.aciertos / Math.max(yaGuardado.total_ensayos, 1)) * 100),
        clasesDominadasAhora: [] as string[],
        derivado: false,
        dominadoAhora: false,
        valoracion: null,
        estadoPrueba: null,
      }
    }
  }
  if (!FASES_VALIDAS.includes(fase as FaseRft)) return { error: 'Fase no válida' }
  if (ensayos.some((ensayo) => !AYUDAS_VALIDAS.includes(ensayo.ayuda as AyudaRft))) {
    return { error: 'Tipo de ayuda no válido' }
  }

  // El nivel del programa (abstracción/mutuo/combinatorio) limita qué fases
  // tienen sentido — ej. no hay test combinatorio posible con clases de 2
  // miembros. Las sondas (generalizacion/mantenimiento) se dejan pasar
  // siempre: si la combinación llegó a dominarse, ya pasó este filtro
  // cuando se registró como test.
  if (fase !== 'generalizacion' && fase !== 'mantenimiento' && fase !== 'linea_base') {
    const { data: programa } = await supabase
      .from('programas_alumno')
      .select('nivel_rft')
      .eq('id', programaAlumnoId)
      .single()
    const nivel = coerceNivelRft(programa?.nivel_rft)
    if (!FASES_POR_NIVEL[nivel].includes(fase)) {
      return { error: `Un programa de ${NOMBRE_NIVEL_RFT[nivel]} no admite la fase "${fase}"` }
    }
  }

  // Paso 0: los grupos relacionales no se trabajan hasta abstraer la clave
  if (fase !== 'linea_base') {
    const [{ data: clasesPrograma }, { data: dominioPrograma }, { data: progPaso0 }] = await Promise.all([
      supabase.from('clases_rft').select('grupo, estimulos_rft(posicion)').eq('programa_alumno_id', programaAlumnoId),
      supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento').eq('programa_alumno_id', programaAlumnoId),
      supabase.from('programas_alumno').select('nivel_rft, secuencia_rft').eq('id', programaAlumnoId).single(),
    ])
    const clasesGrupo = (clasesPrograma ?? []).map((c) => ({ grupo: c.grupo, posiciones: c.estimulos_rft.map((e) => e.posicion).filter((x): x is string => !!x) }))
    if (grupoCerrado(grupo, clasesGrupo, dominioPrograma ?? [], progPaso0?.secuencia_rft, coerceNivelRft(progPaso0?.nivel_rft))) {
      return {
        error: leerVinculo(grupo) || leerRed(grupo)
          ? `«${nombreGrupo(grupo, await textosServidor())}» ya no está abierto: la app ha pasado a otro grupo. Descarte este bloque.`
          : `«${grupo}» se abre cuando el alumno haya abstraído la clave (paso 0): antes hay que dominar los grupos de abstracción.`,
      }
    }
  }

  // Un test de vínculo mutuo/combinatorio o de transformación de funciones
  // solo es válido si ya se domina en entrenamiento una cadena de
  // relaciones que conecte esas dos posiciones (comprobación de refuerzo:
  // el cliente ya bloquea esto en la interfaz, pero se repite aquí porque
  // esta acción decide qué cuenta como dato real).
  if ((FASES_QUE_REQUIEREN_CONEXION as readonly string[]).includes(fase)) {
    const { data: entrenamientosDominados } = await supabase
      .from('dominio_rft_fases')
      .select('grupo, posicion_origen, posicion_destino')
      .eq('programa_alumno_id', programaAlumnoId)
      .eq('grupo', grupo)
      .eq('fase', 'entrenamiento')
      .eq('forma_respuesta', forma)
      .eq('dominado', true)

    const grafo = construirGrafoEntrenado(entrenamientosDominados ?? [], grupo)
    // O un paso de la secuencia del programa con sus entrenamientos previos dominados
    const delPrograma = async () => {
      const [{ data: prog }, { data: clasesGrupo }] = await Promise.all([
        supabase.from('programas_alumno').select('nivel_rft, secuencia_rft').eq('id', programaAlumnoId).single(),
        supabase.from('clases_rft').select('estimulos_rft(posicion)').eq('programa_alumno_id', programaAlumnoId).eq('grupo', grupo),
      ])
      const posiciones = [...new Set((clasesGrupo ?? []).flatMap((c) => c.estimulos_rft.map((e) => e.posicion).filter((x): x is string => !!x)))]
      const pasos = secuenciaDelGrupo(prog?.secuencia_rft, coerceNivelRft(prog?.nivel_rft), posiciones, grupo)
      return pasoDeSecuenciaHabilitado(pasos, entrenamientosDominados ?? [], grupo, fase, posicionOrigen, posicionDestino)
    }
    if (!estanConectadas(grafo, posicionOrigen, posicionDestino) && !(await delPrograma())) {
      return {
        error: `Todavía no se puede probar ${posicionOrigen}→${posicionDestino}: hace falta dominar antes en entrenamiento${forma === 'hablante' ? ' (como hablante)' : ''} una cadena de relaciones que las conecte.`,
      }
    }
  }

  const escalon = fase === 'entrenamiento' ? leerEscalonBloque(sinError as Json) : null

  const totalEnsayos = ensayos.length
  // Solo cuenta como acierto si fue correcto Y sin ayuda (independiente).
  // Un acierto con ayuda se guarda igualmente en el detalle, pero no suma al %.
  const aciertos = ensayos.filter((e) => e.correcto && e.ayuda === 'independiente').length
  const latencias = ensayos.map((e) => latenciaValida(e.latenciaMs))

  const { data: bloque, error: bloqueError } = await supabase
    .from('bloques_ensayo_rft')
    .insert({
      ...(idBloque ? { id: idBloque } : {}),
      duracion_segundos: duracionValida(duracionSegundos),
      latencia_media_ms: latenciaMedia(latencias),
      // Los ensayos de control se guardan aparte: no cuentan para el % ni el dominio
      controles_total: controles.length,
      controles_aciertos: controles.filter((c) => c.correcto).length,
      programa_alumno_id: programaAlumnoId,
      terapeuta_id: user.id,
      grupo,
      fase: fase as FaseRft,
      posicion_origen: posicionOrigen,
      posicion_destino: posicionDestino,
      num_comparativos: numComparativos,
      total_ensayos: totalEnsayos,
      modo: modo === 'tableta' ? 'tableta' : 'material',
      con_texto: modo === 'tableta' && conTexto === true,
      forma_respuesta: forma,
      apoyo_visual: apoyoVisual === true,
      demora_minutos: Number.isInteger(demoraMinutos) && demoraMinutos! >= 1 && demoraMinutos! <= 1440 ? demoraMinutos : null,
      sin_error: escalon,
      aciertos,
      notas: notas?.trim() || null,
    })
    .select('id')
    .single()

  if (bloqueError || !bloque) {
    return { error: bloqueError?.message ?? 'Error creando el bloque' }
  }

  const { error: detalleError } = await supabase.from('ensayos_rft_detalle').insert(
    ensayos.map((e, i) => ({
      bloque_id: bloque.id,
      clase_id: e.claseId,
      estimulo_origen_id: e.estimuloOrigenId,
      estimulo_destino_id: e.estimuloDestinoId,
      pregunta: e.pregunta ?? null,
      correcto: e.correcto,
      ayuda: e.ayuda as AyudaRft,
      latencia_ms: latencias[i],
      respuesta: textoLimitado(e.respuesta, 500),
      nivel_ayuda: fase === 'entrenamiento' ? nivelAyudaValido(e.nivelAyuda) : null,
      generado: e.generado ?? null,
      forma_respuesta: e.forma === 'hablante' || e.forma === 'oyente' ? e.forma : null,
    }))
  )

  if (detalleError) return { error: detalleError.message }

  // Los ensayos de transferencia se guardan aparte: no cuentan para el % ni el dominio
  if (transferencias.length > 0 && fase === 'entrenamiento') {
    const { error: transferenciasError } = await supabase.from('ensayos_rft_detalle').insert(
      transferencias.map((t) => ({
        bloque_id: bloque.id,
        clase_id: t.claseId,
        estimulo_origen_id: t.estimuloOrigenId,
        estimulo_destino_id: t.estimuloDestinoId,
        correcto: t.correcto,
        ayuda: 'independiente' as AyudaRft,
        latencia_ms: latenciaValida(t.latenciaMs),
        respuesta: textoLimitado(t.respuesta, 500),
        generado: t.generado ?? null,
        tipo_ensayo: 'transferencia',
      }))
    )
    if (transferenciasError) return { error: transferenciasError.message }
  }

  if (controles.length > 0) {
    const { error: controlesError } = await supabase.from('ensayos_rft_detalle').insert(
      controles.map((c) => ({
        bloque_id: bloque.id,
        clase_id: c.claseId,
        estimulo_origen_id: c.estimuloOrigenId,
        estimulo_destino_id: null,
        pregunta: textoLimitado(c.pregunta, 1000),
        respuesta: textoLimitado(c.respuesta, 500),
        correcto: c.correcto,
        ayuda: 'independiente' as AyudaRft,
        tipo_ensayo: 'control',
      }))
    )
    if (controlesError) return { error: controlesError.message }
  }

  // Si es fase de entrenamiento, marcamos como entrenados los pares usados
  // (evitando duplicados gracias al unique constraint de la tabla)
  if (fase === 'entrenamiento') {
    const paresUnicos = new Map<string, { claseId: string; origenId: string; destinoId: string }>()
    ensayos.forEach((e) => {
      if (!e.claseId || !e.estimuloOrigenId || !e.estimuloDestinoId) return
      const key = `${e.claseId}-${e.estimuloOrigenId}-${e.estimuloDestinoId}`
      paresUnicos.set(key, {
        claseId: e.claseId,
        origenId: e.estimuloOrigenId,
        destinoId: e.estimuloDestinoId,
      })
    })

    for (const par of paresUnicos.values()) {
      await supabase
        .from('relaciones_entrenadas_rft')
        .insert({
          clase_id: par.claseId,
          estimulo_origen_id: par.origenId,
          estimulo_destino_id: par.destinoId,
        })
        .select()
        .maybeSingle() // si ya existe (unique constraint), simplemente lo ignoramos
    }
  }

  // Recalculamos el dominio a nivel de GRUPO para esta combinación exacta
  // de fase+posiciones. La celebración se basa en si ESTA combinación
  // concreta acaba de pasar a dominada (independiente de otras fases).
  let clasesDominadasAhora: string[] = []
  let derivado = false
  // Esta combinación (grupo + fase + posiciones) acaba de pasar a dominada
  let dominadoAhora = false

  // La generalización cuenta para el dominio cuando es un paso de la secuencia del
  // programa (p. ej. el test sin refuerzo con un set nuevo del paso 0); como sonda
  // suelta sobre algo ya dominado, no
  let generalizacionDeSecuencia = false
  // Tests de «Generalizar al lenguaje»: sin estímulos (la tableta genera las historias)
  if (fase === 'generalizacion' && (esGrupoLenguaje(grupo) || esGrupoComprension(grupo))) generalizacionDeSecuencia = true
  else if (fase === 'generalizacion') {
    const [{ data: prog }, { data: clasesGrupo }] = await Promise.all([
      supabase.from('programas_alumno').select('nivel_rft, secuencia_rft').eq('id', programaAlumnoId).single(),
      supabase.from('clases_rft').select('estimulos_rft(posicion)').eq('programa_alumno_id', programaAlumnoId).eq('grupo', grupo),
    ])
    const posiciones = [...new Set((clasesGrupo ?? []).flatMap((c) => c.estimulos_rft.map((e) => e.posicion).filter((x): x is string => !!x)))]
    generalizacionDeSecuencia = secuenciaDelGrupo(prog?.secuencia_rft, coerceNivelRft(prog?.nivel_rft), posiciones, grupo).some(
      (p) => p.fase === 'generalizacion' && p.origen === posicionOrigen && p.destino === posicionDestino
    )
  }

  // Valoración de prerrequisitos de «Vincular mutuamente»: un solo bloque; no hay
  // respuestas correctas, se mira si el niño responde de forma consistente. Si no, el
  // grupo se descarta (fila no dominada con via_entrenamiento) y la app prepara otro
  let valoracion: ReturnType<typeof valoracionConsistente> | null = null
  // Tests de naming: el resultado lo dan el bloque de presentación y las pruebas demoradas
  // juntos (naming-generado, estadoDemoras); hasta la última prueba, el test sigue abierto
  const naming = leerNaming(grupo)
  const pruebaNaming = naming && esPrueba(naming.rol) && fase === 'generalizacion' ? naming.rol : null
  let estadoPrueba: EstadoDemoras['estado'] | null = null
  const esValoracion = (leerVinculo(grupo)?.rol === 'nuevo' || leerRed(grupo)?.rol === 'nueva') && fase === 'entrenamiento' && posicionOrigen === 'A' && posicionDestino === 'A'
  if (pruebaNaming) {
    const [{ data: prog }, { data: bloquesGrupo }] = await Promise.all([
      supabase.from('programas_alumno').select('porcentaje_dominio, naming_demoras').eq('id', programaAlumnoId).single(),
      supabase
        .from('bloques_ensayo_rft')
        .select('fecha, porcentaje, forma_respuesta, demora_minutos')
        .eq('programa_alumno_id', programaAlumnoId)
        .eq('grupo', grupo)
        .eq('fase', 'generalizacion'),
    ])
    const e = estadoDemoras(pruebaNaming, bloquesGrupo ?? [], leerDemoras(prog?.naming_demoras), Number(prog?.porcentaje_dominio ?? 80))
    estadoPrueba = e.estado
    if (e.estado === 'superado' || e.estado === 'fallado') {
      const superado = e.estado === 'superado'
      // Una fila por función (la ampliación tiene dos); con el cliente de administración,
      // como en la valoración: el bloque ya se guardó con el del usuario
      const { error: errorDominio } = await createAdminClient()
        .from('dominio_rft_fases')
        .upsert(
          formasRol(pruebaNaming).map((f) => {
            const p = pasoForma(pruebaNaming, f)
            return {
              programa_alumno_id: programaAlumnoId,
              grupo,
              fase: 'generalizacion' as FaseRft,
              posicion_origen: p.origen,
              posicion_destino: p.destino,
              forma_respuesta: f,
              dominado: superado,
              via_entrenamiento: !superado,
            }
          }),
          { onConflict: 'programa_alumno_id,grupo,fase,posicion_origen,posicion_destino,forma_respuesta' }
        )
      if (errorDominio) return { error: errorDominio.message }
      dominadoAhora = superado
    }
  } else if (esValoracion) {
    valoracion = valoracionConsistente(
      ensayos.flatMap((e) => (e.pregunta && e.respuesta ? [{ pregunta: e.pregunta, respuesta: e.respuesta }] : []))
    )
    // dominio_rft_fases solo se escribe con la función de la base (RLS); el bloque ya se
    // guardó con el cliente del usuario, lo que confirma su acceso al programa
    const { error: errorDominio } = await createAdminClient().from('dominio_rft_fases').upsert(
      {
        programa_alumno_id: programaAlumnoId,
        grupo,
        fase: 'entrenamiento',
        posicion_origen: 'A',
        posicion_destino: 'A',
        forma_respuesta: forma,
        dominado: valoracion.consistente,
        via_entrenamiento: !valoracion.consistente,
      },
      { onConflict: 'programa_alumno_id,grupo,fase,posicion_origen,posicion_destino,forma_respuesta' }
    )
    if (errorDominio) return { error: errorDominio.message }
    dominadoAhora = valoracion.consistente
  } else if (FASES_QUE_EVALUAN_DOMINIO.includes(fase) || generalizacionDeSecuencia) {
    const { data: antes } = await supabase
      .from('dominio_rft_fases')
      .select('dominado')
      .eq('programa_alumno_id', programaAlumnoId)
      .eq('grupo', grupo)
      .eq('fase', fase as FaseRft)
      .eq('posicion_origen', posicionOrigen)
      .eq('posicion_destino', posicionDestino)
      .eq('forma_respuesta', forma)
      .maybeSingle()

    const dominadoAntes = antes?.dominado ?? false

    const { error: rpcError } = await supabase.rpc('actualizar_dominio_grupo_rft', {
      p_programa_alumno_id: programaAlumnoId,
      p_grupo: grupo,
      p_fase: fase as FaseRft,
      p_posicion_origen: posicionOrigen,
      p_posicion_destino: posicionDestino,
      p_forma: forma,
    })

    if (rpcError) return { error: rpcError.message }

    const { data: despues } = await supabase
      .from('dominio_rft_fases')
      .select('dominado, via_entrenamiento')
      .eq('programa_alumno_id', programaAlumnoId)
      .eq('grupo', grupo)
      .eq('fase', fase as FaseRft)
      .eq('posicion_origen', posicionOrigen)
      .eq('posicion_destino', posicionDestino)
      .eq('forma_respuesta', forma)
      .maybeSingle()

    const dominadoDespues = despues?.dominado ?? false

    dominadoAhora = !dominadoAntes && dominadoDespues
    if (dominadoAhora) {
      const clasesUnicas = [...new Set(ensayos.map((e) => e.claseId).filter((c): c is string => !!c))]
      const { data: clases } = await supabase
        .from('clases_rft')
        .select('nombre')
        .in('id', clasesUnicas)
      clasesDominadasAhora = (clases ?? []).map((c) => c.nombre)
      derivado = fase !== 'entrenamiento' && !despues?.via_entrenamiento
    }
  }

  revalidatePath(`/dashboard/programas-rft/${programaAlumnoId}`)
  revalidatePath(`/dashboard/alumnos/${alumnoId}`)

  return {
    success: true,
    porcentaje: Math.round((aciertos / totalEnsayos) * 100),
    clasesDominadasAhora,
    derivado,
    dominadoAhora,
    valoracion,
    estadoPrueba,
  }
}

// Mostrar también en texto la clave y las opciones en la tableta (alumno
// lector): se recuerda en el programa del alumno
export async function guardarTextoTablet(programaAlumnoId: string, conTexto: boolean) {
  const supabase = await createClient()
  const { error } = await supabase.from('programas_alumno').update({ texto_tablet: conTexto }).eq('id', programaAlumnoId)
  return error ? { error: error.message } : {}
}

// Siguiente paso tras guardar un bloque (con los datos ya actualizados)
export async function obtenerSiguientesPasos(programaAlumnoId: string): Promise<Paso[]> {
  const supabase = await createClient()
  return cargarSiguientesPasos(supabase, programaAlumnoId)
}

// Revisión del terapeuta antes de la valoración: cambia un conocido del grupo por otro
// del mismo lado (apetitivo, aversivo o neutro), p. ej. si al niño no le gusta el queso
export async function cambiarConocido(programaAlumnoId: string, claseId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }
  const { data: clases } = await supabase
    .from('clases_rft')
    .select('id, grupo, estimulos_rft(id, posicion, etiqueta, concepto_imagen)')
    .eq('programa_alumno_id', programaAlumnoId)
  const clase = (clases ?? []).find((c) => c.id === claseId)
  if (!clase || (leerVinculo(clase.grupo)?.rol !== 'nuevo' && leerRed(clase.grupo)?.rol !== 'nueva')) return { error: 'Ese conocido no se puede cambiar' }
  const { count } = await supabase
    .from('bloques_ensayo_rft')
    .select('id', { count: 'exact', head: true })
    .eq('programa_alumno_id', programaAlumnoId)
    .eq('grupo', clase.grupo)
  if (count) return { error: 'El grupo ya tiene datos: no se puede cambiar' }
  const a = clase.estimulos_rft.find((e) => e.posicion === 'A')
  if (!a?.concepto_imagen) return { error: 'Ese conocido no se puede cambiar' }
  const usados = new Set((clases ?? []).flatMap((c) => c.estimulos_rft.map((e) => e.concepto_imagen).filter((x): x is string => !!x)))
  const { data: banco } = await supabase.from('biblioteca_imagenes').select('concepto, nombre').eq('uso', 'entrenamiento').is('clinica_id', null)
  const nombres = new Map((banco ?? []).map((b) => [b.concepto, b.nombre]))
  const disponibles = [...new Set((banco ?? []).map((b) => b.concepto))].filter((c) => etiquetaDe(c))
  const nuevo = sustitutoDe(a.concepto_imagen, disponibles, usados)
  if (!nuevo) return { error: 'No quedan más conocidos de ese tipo en el banco' }
  // estimulos_rft no admite UPDATE por RLS y solo hay un A por clase: se borra y se crea
  // el nuevo (el grupo aún no tiene datos); si falla, se deja el que había
  const { error: errorBaja } = await supabase.from('estimulos_rft').delete().eq('id', a.id)
  if (errorBaja) return { error: errorBaja.message }
  const alta = (concepto: string) =>
    supabase.from('estimulos_rft').insert({ clase_id: clase.id, etiqueta: a.etiqueta, nombre: nombreConcepto(concepto, nombres), posicion: 'A', concepto_imagen: concepto })
  const { error } = await alta(nuevo)
  if (error) {
    await alta(a.concepto_imagen)
    return { error: error.message }
  }
  revalidatePath(`/dashboard/tomar-datos/rft/${programaAlumnoId}`)
  return { success: true }
}

// Naming: el terapeuta marca que el alumno ya conoce un objeto de una prueba. Se apunta como
// conocido (no vuelve a salir en las pruebas) y se cambia por otro objeto de la categoría.
// Solo antes de empezar la prueba (el set no tiene datos).
export async function cambiarObjetoNaming(programaAlumnoId: string, claseId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }
  const { data: clase } = await supabase
    .from('clases_rft')
    .select('id, nombre, grupo, programa_alumno_id, estimulos_rft(posicion, nombre)')
    .eq('id', claseId)
    .eq('programa_alumno_id', programaAlumnoId)
    .maybeSingle()
  const set = clase ? leerNaming(clase.grupo) : null
  if (!clase || !set || !esPrueba(set.rol)) return { error: 'Solo se pueden cambiar objetos de una prueba de Naming' }
  const { count } = await supabase.from('bloques_ensayo_rft').select('id', { count: 'exact', head: true }).eq('programa_alumno_id', programaAlumnoId).eq('grupo', clase.grupo)
  if (count) return { error: 'La prueba ya tiene datos: sus objetos no se pueden cambiar' }

  const { data: programa } = await supabase.from('programas_alumno').select('naming_conocidos').eq('id', programaAlumnoId).single()
  const a = clase.estimulos_rft.find((e) => e.posicion === 'A')
  const conocidos = [...new Set([...(programa?.naming_conocidos ?? []), ...(a ? [palabraDe(a.nombre)] : [])])]
  const { error: errorConocidos } = await supabase.from('programas_alumno').update({ naming_conocidos: conocidos }).eq('id', programaAlumnoId)
  if (errorConocidos) return { error: errorConocidos.message }

  const sinUsar = (await objetosSinUsar(supabase, programaAlumnoId)).filter((o) => !conocidos.includes(o.palabra))
  if (!sinUsar.length) return { error: 'No quedan más objetos de esta categoría que el alumno no conozca' }
  const nuevo = sinUsar[Math.floor(Math.random() * sinUsar.length)]
  await supabase.from('estimulos_rft').delete().eq('clase_id', clase.id)
  const { error: errorClase } = await supabase.from('clases_rft').delete().eq('id', clase.id)
  if (errorClase) return { error: errorClase.message }
  const nuevaId = await insertarClaseNaming(supabase, programaAlumnoId, clase.grupo, clase.nombre, nuevo, `${set.n}.${clase.nombre.replace(/\D/g, '') || '1'}`)
  if (!nuevaId) return { error: 'No se ha podido preparar el objeto nuevo' }
  revalidatePath(`/dashboard/tomar-datos/rft/${programaAlumnoId}`)
  return { success: true }
}

// Naming con la categoría superada: el terapeuta amplía a un nuevo conjunto de estímulos
// Ampliar vocabulario: guarda las opciones del lote (categorías, tamaño y prueba) y lo prepara
export async function ampliarNaming(programaAlumnoId: string, opciones?: unknown) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }
  const t = await textosServidor()
  if (opciones !== undefined) {
    const { error } = await supabase.from('programas_alumno').update({ naming_ampliacion: leerAmpliacion(opciones) as Json }).eq('id', programaAlumnoId)
    if (error) return { error: error.message }
  }
  if (!(await asegurarNaming(supabase, programaAlumnoId, true))) return { error: t.naming.sinMasEstimulos }
  revalidatePath(`/dashboard/tomar-datos/rft/${programaAlumnoId}`)
  revalidatePath(`/dashboard/programas-rft/${programaAlumnoId}`)
  return { success: true }
}

// Oposición: el alumno no conoce las funciones de un conocido (comprobación al empezar el
// grupo): se cambia por otro par
export async function cambiarConocidoOposicion(programaAlumnoId: string, claseId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }
  const r = await cambiarParOposicion(supabase, programaAlumnoId, claseId)
  if (!r.error) revalidatePath(`/dashboard/tomar-datos/rft/${programaAlumnoId}`)
  return r
}

// Distinción: el alumno no sabe el color de un objeto del vínculo (comprobación al empezar el
// set): se cambia por otro
export async function cambiarConocidoDistincion(programaAlumnoId: string, claseId: string, concepto: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }
  const r = await cambiarConocidoDistincionServidor(supabase, programaAlumnoId, claseId, concepto)
  if (!r.error) revalidatePath(`/dashboard/tomar-datos/rft/${programaAlumnoId}`)
  return r
}

// Espaciales: terminadas las etapas obligatorias, empezar la red de cuatro (opcional)
export async function empezarRedCuatro(programaAlumnoId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }
  const r = await empezarRedCuatroServidor(supabase, programaAlumnoId)
  if (!r.error) revalidatePath(`/dashboard/tomar-datos/rft/${programaAlumnoId}`)
  return r
}

// Causales: terminadas las etapas obligatorias, empezar dos causas y negación (opcional)
export async function empezarDosCausas(programaAlumnoId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }
  const r = await empezarDosCausasServidor(supabase, programaAlumnoId)
  if (!r.error) revalidatePath(`/dashboard/tomar-datos/rft/${programaAlumnoId}`)
  return r
}

// Jerarquía: terminadas las etapas obligatorias, empezar completar la red (opcional)
export async function empezarCompletarRed(programaAlumnoId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }
  const r = await empezarCompletarRedServidor(supabase, programaAlumnoId)
  if (!r.error) revalidatePath(`/dashboard/tomar-datos/rft/${programaAlumnoId}`)
  return r
}

// Demoras de las pruebas de naming de este alumno (una de las opciones fijas)
export async function cambiarDemorasNaming(programaAlumnoId: string, demoras: number[]) {
  if (!OPCIONES_DEMORAS.some((o) => o.length === demoras.length && o.every((m, k) => m === demoras[k]))) return { error: 'Demoras no válidas' }
  const supabase = await createClient()
  const { error } = await supabase.from('programas_alumno').update({ naming_demoras: demoras }).eq('id', programaAlumnoId)
  if (error) return { error: error.message }
  revalidatePath(`/dashboard/tomar-datos/rft/${programaAlumnoId}`)
  return { success: true }
}

// «Derivar Relaciones Deícticas», fase 2: ficha de personas del programa (la rellena el
// terapeuta). Al cambiar una persona se borran sus marcas de comprobación
export async function guardarPersonasDeicticas(programaAlumnoId: string, personas: unknown) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }
  const { data: prog } = await supabase.from('programas_alumno').select('deicticos_personas').eq('id', programaAlumnoId).single()
  const antes = new Map(leerPersonas(prog?.deicticos_personas).map((p) => [p.id, p]))
  const nuevas = leerPersonas(personas).slice(0, 20).map((p) => {
    const id = antes.has(p.id) ? p.id : crypto.randomUUID()
    const previa = antes.get(id)
    const igual = previa && previa.nombre === p.nombre && previa.donde === p.donde && previa.hace === p.hace && previa.gusta === p.gusta && previa.extraPregunta === p.extraPregunta && previa.extraRespuesta === p.extraRespuesta
    return { ...p, id, comprobada: igual ? previa.comprobada : false, noSabe: igual ? previa.noSabe : false }
  })
  const { error } = await supabase.from('programas_alumno').update({ deicticos_personas: nuevas as unknown as Json }).eq('id', programaAlumnoId)
  if (error) return { error: error.message }
  revalidatePath(`/dashboard/programas-rft/${programaAlumnoId}`)
  revalidatePath(`/dashboard/tomar-datos/rft/${programaAlumnoId}`)
  return { success: true }
}

// Resultado de la comprobación: las personas sin fallos quedan comprobadas; las demás, fuera
// hasta que se corrija su ficha
export async function comprobarPersonasDeicticas(programaAlumnoId: string, comprobadas: string[], fallos: string[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }
  const { data: prog } = await supabase.from('programas_alumno').select('deicticos_personas').eq('id', programaAlumnoId).single()
  const personas = leerPersonas(prog?.deicticos_personas).map((p) =>
    comprobadas.includes(p.id) ? { ...p, comprobada: !fallos.includes(p.id), noSabe: fallos.includes(p.id) } : p
  )
  const { error } = await supabase.from('programas_alumno').update({ deicticos_personas: personas as unknown as Json }).eq('id', programaAlumnoId)
  if (error) return { error: error.message }
  revalidatePath(`/dashboard/programas-rft/${programaAlumnoId}`)
  return { success: true }
}

// Deícticos, fase 3: prepara el grupo de las sondas (opcionales)
export async function empezarSondasDeicticas(programaAlumnoId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }
  const r = await asegurarSondasDeicticas(supabase, programaAlumnoId)
  return r ? { success: true, ...r } : { error: 'No se han podido preparar las sondas' }
}

// «Generalizar al lenguaje»: el alumno responde con opciones (en vez de hablando)
export async function cambiarOpcionesLenguaje(programaAlumnoId: string, opciones: boolean) {
  const supabase = await createClient()
  const { error } = await supabase.from('programas_alumno').update({ lenguaje_opciones: opciones }).eq('id', programaAlumnoId)
  if (error) return { error: error.message }
  revalidatePath(`/dashboard/tomar-datos/rft/${programaAlumnoId}`)
  return { success: true }
}
