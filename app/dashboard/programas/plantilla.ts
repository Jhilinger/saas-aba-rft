import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { esTipoRespuesta, leerRespuestaPorFase, NOMBRE_TIPO_RESPUESTA } from '../respuestas-rft'
import { formatearSecuencia, leerSecuencia } from '../secuencia-rft'
import { esSetClave } from '../clave-generada'
import { esGrupoInternoNaming, usaNamingGenerado } from '../naming-generado'
import { esGrupoVinculo } from '../vinculo-generado'
import { esGrupoRed } from '../red-generada'
import { esGrupoOposicion } from '../oposicion-generada'
import { esGrupoComparacion } from '../comparacion-generada'
import { esGrupoDistincion } from '../distincion-generada'
import { esGrupoEspacial } from '../espaciales-generada'
import { esGrupoTemporal } from '../temporales-generada'
import { esGrupoCausal } from '../causales-generada'
import { esGrupoJer } from '../jerarquia-generada'
import { esGrupoComprension } from '../comprension-generada'
import { esGrupoFlex } from '../flexibilidad-generada'
import { esGrupoLenguaje } from '../lenguaje-generado'
import { esGrupoDeictico } from '../deicticos-generada'
import { leerConsignasPrograma } from '../consignas-rft'
import { leerActividadConceptos } from '../conceptos'
import { idiomaClinica } from '../textos/servidor'
import { traducirClasesRft, traducirConjuntos, traducirFila, traducirFilas } from '../traducciones-servidor'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Comparación entre la copia de un programa en el PEI y su plantilla
// (programas_base). Solo se comparan textos y criterios: el tipo y la forma de
// recogida no se cambian nunca en una copia, y las clases/conjuntos/pasos del
// alumno no se tocan (solo se pueden añadir los que la plantilla tenga y la
// copia no).

export const CAMPOS_PLANTILLA = [
  { campo: 'nombre', etiqueta: 'Nombre' },
  { campo: 'objetivo', etiqueta: 'Objetivo / habilidad' },
  { campo: 'materiales', etiqueta: 'Materiales' },
  { campo: 'instrucciones_terapeuta', etiqueta: 'Instrucciones para el terapeuta' },
  { campo: 'ayudas_posibles', etiqueta: 'Ayudas posibles' },
  { campo: 'ensayos_por_bloque', etiqueta: 'Ensayos por bloque' },
  { campo: 'bloques_para_dominio', etiqueta: 'Bloques para dominio' },
  { campo: 'porcentaje_dominio', etiqueta: '% de acierto para dominio' },
  { campo: 'tipo_respuesta', etiqueta: 'Tipo de respuesta' },
  { campo: 'opciones_respuesta', etiqueta: 'Opciones de respuesta' },
  { campo: 'respuesta_por_fase', etiqueta: 'Respuesta por fase' },
  { campo: 'secuencia_rft', etiqueta: 'Secuencia de bloques' },
  { campo: 'consignas', etiqueta: 'Claves relacionales' },
  { campo: 'actividad_tablet', etiqueta: 'Actividad en la tableta' },
  { campo: 'opciones_clase', etiqueta: 'Opciones de la propia clase' },
  { campo: 'alternar_ejemplares', etiqueta: 'Alternar las fotos de cada concepto' },
  { campo: 'cruzar_formas', etiqueta: 'Entrenar en una forma y probar en la otra' },
  { campo: 'emparejamiento_respondiente', etiqueta: 'Entrenamiento por emparejamiento' },
  { campo: 'solo_texto', etiqueta: 'Solo texto en la tableta (sin audio)' },
] as const

export type CampoPlantilla = (typeof CAMPOS_PLANTILLA)[number]['campo']

const CAMPOS_NUMERICOS: CampoPlantilla[] = ['ensayos_por_bloque', 'bloques_para_dominio', 'porcentaje_dominio']

export type DiferenciasPlantilla = {
  campos: { campo: CampoPlantilla; etiqueta: string; actual: string; plantilla: string }[]
  elementosNuevos: string[]
  // La plantilla pasó a ser de otro tipo (ej. de ABA a RFT): su contenido ya
  // no encaja en la copia y solo se puede volver a importar
  tipoCambiado: boolean
}

type ValorCampo = Json | undefined

function iguales(campo: CampoPlantilla, a: ValorCampo, b: ValorCampo) {
  if (CAMPOS_NUMERICOS.includes(campo)) return Number(a) === Number(b)
  if (campo === 'opciones_respuesta' || campo === 'respuesta_por_fase' || campo === 'secuencia_rft' || campo === 'consignas' || campo === 'actividad_tablet')
    return JSON.stringify(a ?? null) === JSON.stringify(b ?? null)
  return (a ?? '').toString().trim() === (b ?? '').toString().trim()
}

// Texto legible de un campo para mostrar las dos versiones en el aviso
function mostrar(campo: CampoPlantilla, valor: ValorCampo): string {
  if (valor === null || valor === undefined) return ''
  if (campo === 'tipo_respuesta') return esTipoRespuesta(valor) ? NOMBRE_TIPO_RESPUESTA[valor] : String(valor)
  if (campo === 'opciones_respuesta') return Array.isArray(valor) ? valor.join(', ') : ''
  if (campo === 'secuencia_rft') return formatearSecuencia(leerSecuencia(valor))
  if (campo === 'opciones_clase' || campo === 'alternar_ejemplares' || campo === 'cruzar_formas' || campo === 'emparejamiento_respondiente' || campo === 'solo_texto') return valor ? 'Sí' : 'No'
  if (campo === 'actividad_tablet') {
    const actividad = leerActividadConceptos(valor)
    return actividad ? actividad.niveles.map((n) => n.nombre).join(' → ') : ''
  }
  if (campo === 'consignas') {
    const { pasos } = leerConsignasPrograma(valor)
    return Object.entries(pasos)
      .map(([clave, texto]) => `${clave}: ${texto}`)
      .join('\n')
  }
  if (campo === 'respuesta_por_fase') {
    return Object.entries(leerRespuestaPorFase(valor))
      .map(([fase, c]) => `${fase}: ${NOMBRE_TIPO_RESPUESTA[c.tipo]}${c.opciones.length ? ` (${c.opciones.join(', ')})` : ''}`)
      .join('\n')
  }
  return valor.toString()
}

export async function compararConPlantilla(supabase: Supabase, programaAlumnoId: string) {
  const { data: copia } = await supabase
    .from('programas_alumno')
    .select(
      'id, alumno_id, tipo, formato_recogida, programa_base_id, plantilla_sincronizada_at, nombre, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, tipo_respuesta, opciones_respuesta, respuesta_por_fase, secuencia_rft, consignas, actividad_tablet, opciones_clase, alternar_ejemplares, cruzar_formas, emparejamiento_respondiente, solo_texto'
    )
    .eq('id', programaAlumnoId)
    .maybeSingle()
  if (!copia?.programa_base_id) return null

  // La plantilla, en el idioma de la clínica: la copia se hizo en ese idioma
  const idioma = await idiomaClinica()
  const { data: baseOriginal } = await supabase
    .from('programas_base')
    .select(
      'id, tipo, tipo_relacion, contenido_actualizado_at, nombre, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, tipo_respuesta, opciones_respuesta, respuesta_por_fase, secuencia_rft, consignas, actividad_tablet, opciones_clase, alternar_ejemplares, cruzar_formas, emparejamiento_respondiente, solo_texto'
    )
    .eq('id', copia.programa_base_id)
    .maybeSingle()
  if (!baseOriginal) return null
  const base = await traducirFila(supabase, 'programas_base', baseOriginal, idioma, baseOriginal.id)

  const plantillaMasReciente = new Date(base.contenido_actualizado_at) > new Date(copia.plantilla_sincronizada_at)

  if (base.tipo !== copia.tipo) {
    return {
      copia,
      base,
      diferencias: { campos: [], elementosNuevos: [], tipoCambiado: true } as DiferenciasPlantilla,
      clasesNuevas: [],
      conjuntosNuevos: [],
      pasosNuevos: [],
      plantillaMasReciente,
    }
  }

  const campos = CAMPOS_PLANTILLA.filter(
    ({ campo }) => !iguales(campo, copia[campo] as ValorCampo, base[campo] as ValorCampo)
  ).map(({ campo, etiqueta }) => ({
    campo,
    etiqueta,
    actual: mostrar(campo, copia[campo] as ValorCampo),
    plantilla: mostrar(campo, base[campo] as ValorCampo),
  }))

  let clasesNuevas: {
    nombre: string
    grupo: string
    respuestas_esperadas: Json
    opciones_por_fase: Json
    consignas: Json | null
    estimulos_rft_base: { etiqueta: string; nombre: string; posicion: string | null; concepto_imagen: string | null; pantalla: Json | null }[]
  }[] = []
  let conjuntosNuevos: {
    id: string
    nombre: string
    orden: number
    actividad_tablet: Json | null
    estimulos_base: { nombre: string; descripcion: string | null; orden: number; concepto_imagen: string | null }[]
  }[] = []
  let pasosNuevos: { id: string; nombre: string; descripcion: string | null; orden: number }[] = []
  // Grupos de la copia que la plantilla ya no tiene y sin datos registrados: se quitan al actualizar
  let gruposSobrantes: string[] = []

  if (copia.tipo === 'rft') {
    const [{ data: clasesBaseOriginal }, { data: clasesCopia }] = await Promise.all([
      supabase
        .from('clases_rft_base')
        .select('id, nombre, grupo, orden, respuestas_esperadas, opciones_por_fase, consignas, estimulos_rft_base(id, etiqueta, nombre, posicion, concepto_imagen, pantalla)')
        .eq('programa_base_id', base.id)
        .order('orden'),
      supabase.from('clases_rft').select('id, nombre, grupo').eq('programa_alumno_id', copia.id),
    ])
    const clasesBase = await traducirClasesRft(supabase, clasesBaseOriginal ?? [], idioma)
    const existentes = new Set((clasesCopia ?? []).map((c) => `${c.grupo}__${c.nombre}`))
    // En Naming, las clases del programa base son el banco de objetos, no grupos del PEI
    clasesNuevas = usaNamingGenerado(base.secuencia_rft) ? [] : clasesBase.filter((c) => !existentes.has(`${c.grupo}__${c.nombre}`))
    const gruposBase = new Set(clasesBase.map((c) => c.grupo))
    // Los sets de la clave los genera la app en cada PEI: no son sobrantes
    const candidatos = [...new Set((clasesCopia ?? []).map((c) => c.grupo))]
      // Los grupos que genera la app (sets de la clave, vínculos, redes) solo están en el PEI
      .filter((g) => !gruposBase.has(g) && !esSetClave(g) && !esGrupoDeictico(g) && !esGrupoLenguaje(g) && !esGrupoFlex(g) && !esGrupoComprension(g) && !esGrupoVinculo(g) && !esGrupoRed(g) && !esGrupoInternoNaming(g) && !esGrupoOposicion(g) && !esGrupoComparacion(g) && !esGrupoDistincion(g) && !esGrupoEspacial(g) && !esGrupoTemporal(g) && !esGrupoCausal(g) && !esGrupoJer(g))
    if (candidatos.length) {
      // Con datos: bloques con ese grupo o, en registros antiguos sin grupo, ensayos o
      // relaciones entrenadas de alguna de sus clases (sus estímulos no se pueden borrar)
      const clasesCandidatas = (clasesCopia ?? []).filter((c) => candidatos.includes(c.grupo))
      const idsClases = clasesCandidatas.map((c) => c.id)
      const [{ data: conDatos }, { data: conEnsayos }, { data: conRelaciones }] = await Promise.all([
        supabase.from('bloques_ensayo_rft').select('grupo').eq('programa_alumno_id', copia.id).in('grupo', candidatos),
        supabase.from('ensayos_rft_detalle').select('clase_id').in('clase_id', idsClases).limit(1000),
        supabase.from('relaciones_entrenadas_rft').select('clase_id').in('clase_id', idsClases).limit(1000),
      ])
      const clasesUsadas = new Set([...(conEnsayos ?? []), ...(conRelaciones ?? [])].map((x) => x.clase_id))
      const usados = new Set([
        ...(conDatos ?? []).map((b) => b.grupo),
        ...clasesCandidatas.filter((c) => clasesUsadas.has(c.id)).map((c) => c.grupo),
      ])
      gruposSobrantes = candidatos.filter((g) => !usados.has(g))
    }
  } else if (copia.tipo === 'aba_clasico') {
    const [{ data: conjuntosBaseOriginal }, { data: conjuntosCopia }] = await Promise.all([
      supabase
        .from('conjuntos_estimulos_base')
        .select('id, nombre, orden, actividad_tablet, estimulos_base(id, nombre, descripcion, orden, concepto_imagen)')
        .eq('programa_base_id', base.id)
        .order('orden'),
      supabase.from('conjuntos_estimulos_alumno').select('conjunto_base_id').eq('programa_alumno_id', copia.id),
    ])
    const conjuntosBase = await traducirConjuntos(supabase, conjuntosBaseOriginal ?? [], idioma)
    const existentes = new Set((conjuntosCopia ?? []).map((c) => c.conjunto_base_id))
    conjuntosNuevos = conjuntosBase.filter((c) => !existentes.has(c.id))

    if (copia.formato_recogida === 'analisis_tareas') {
      const [{ data: pasosBase }, { data: pasosCopia }] = await Promise.all([
        supabase.from('pasos_tarea_base').select('id, nombre, descripcion, orden').eq('programa_base_id', base.id).order('orden'),
        supabase.from('pasos_tarea_alumno').select('paso_base_id').eq('programa_alumno_id', copia.id),
      ])
      const pasosExistentes = new Set((pasosCopia ?? []).map((p) => p.paso_base_id))
      pasosNuevos = (await traducirFilas(supabase, 'pasos_tarea_base', pasosBase ?? [], idioma)).filter((p) => !pasosExistentes.has(p.id))
    }
  }

  const diferencias: DiferenciasPlantilla = {
    campos,
    elementosNuevos: [
      ...clasesNuevas.map((c) => `Clase "${c.nombre}" (${c.grupo})`),
      ...conjuntosNuevos.map((c) => `Conjunto "${c.nombre}"`),
      ...pasosNuevos.map((p) => `Paso "${p.nombre}"`),
      ...gruposSobrantes.map((g) => `Quitar el grupo "${g}" (ya no está en la plantilla y no tiene datos)`),
    ],
    tipoCambiado: false,
  }

  return {
    copia,
    base,
    diferencias,
    clasesNuevas,
    conjuntosNuevos,
    pasosNuevos,
    gruposSobrantes,
    // La plantilla cambió después de la última sincronización (aplicada o descartada)
    plantillaMasReciente,
  }
}

// Diferencias a mostrar en el aviso del programa, o null si no hay que avisar
export async function avisoPlantilla(supabase: Supabase, programaAlumnoId: string) {
  const comparacion = await compararConPlantilla(supabase, programaAlumnoId)
  if (!comparacion?.plantillaMasReciente) return null
  const { diferencias } = comparacion
  if (!diferencias.tipoCambiado && diferencias.campos.length === 0 && diferencias.elementosNuevos.length === 0) return null
  return diferencias
}
