'use server'

import { idiomaClinica } from '../../textos/servidor'
import { ID_IMITACION_GENERALIZADA } from '../../imitacion-generada'
import { asegurarImitacion } from '../../imitacion-generada-servidor'
import { textosDe } from '../../textos'
import { nombreDominio, programasSinAdaptar, traducirClasesRft, traducirConjuntos, traducirFila, traducirFilas } from '../../traducciones-servidor'
import { createClient } from '@/utils/supabase/server'
import { puedeDisenar, SIN_PERMISO_DISENO } from '../../permisos'
import { revalidatePath } from 'next/cache'
import { crearCodificador } from '../../curriculo/estructura'
import { cargarEstructuraCurriculo } from '../../curriculo/estructura-servidor'
import { usaNamingGenerado } from '../../naming-generado'

type TipoPrograma = 'aba_clasico' | 'rft' | 'conducta'

// Importa un programa (del Currículo base, Programas de la clínica o Mis programas
// — los 3 viven en la misma tabla programas_base): copia sus conjuntos y
// estímulos (solo aplica de verdad a ABA; en RFT solo se copian los metadatos)
// La secuencia del currículo solo avisa en el selector del PEI: no bloquea.
export async function importarPrograma(alumnoId: string, programaBaseId: string) {
  const supabase = await createClient()
  if (!(await puedeDisenar(supabase))) return { error: SIN_PERMISO_DISENO }
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const idioma = await idiomaClinica()
  const { data: baseOriginal, error: baseError } = await supabase
    .from('programas_base')
    .select(
      'nombre, tipo, tipo_relacion, nivel_rft, area, requiere_adaptacion, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles, ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, orden, dominio_id, clinica_id, formato_recogida, direccion_objetivo, direccion_cadena, tipo_respuesta, opciones_respuesta, respuesta_por_fase, secuencia_rft, consignas, actividad_tablet, opciones_clase, alternar_ejemplares, cruzar_formas, emparejamiento_respondiente, solo_texto'
    )
    .eq('id', programaBaseId)
    .single()

  if (baseError || !baseOriginal) return { error: 'Programa base no encontrado' }
  // Los textos se copian ya en el idioma de la clínica (lo no traducido, en castellano)
  const base = await traducirFila(supabase, 'programas_base', baseOriginal, idioma, programaBaseId)
  if ((await programasSinAdaptar(supabase, [{ id: programaBaseId, requiere_adaptacion: base.requiere_adaptacion }], idioma)).size) {
    return { error: textosDe(idioma).idiomas.sinAdaptarError(base.nombre) }
  }
  base.area = await nombreDominio(supabase, base.dominio_id, base.area, idioma)

  const estructura = await cargarEstructuraCurriculo(supabase)
  // orden en el alumno = clave global del currículo (nivel, dominio, posición)
  const ordenGlobal = crearCodificador(estructura).ordenGlobal(base)

  const { data: programaAlumno, error: insertError } = await supabase
    .from('programas_alumno')
    .insert({
      alumno_id: alumnoId,
      programa_base_id: programaBaseId,
      nombre: base.nombre,
      tipo: base.tipo,
      area: base.area,
      objetivo: base.objetivo,
      materiales: base.materiales,
      instrucciones_terapeuta: base.instrucciones_terapeuta,
      ayudas_posibles: base.ayudas_posibles,
      terapeuta_id: user.id,
      ensayos_por_bloque: base.ensayos_por_bloque,
      bloques_para_dominio: base.bloques_para_dominio,
      porcentaje_dominio: base.porcentaje_dominio,
      orden: ordenGlobal,
      formato_recogida: base.formato_recogida,
      direccion_objetivo: base.direccion_objetivo,
      direccion_cadena: base.direccion_cadena,
      nivel_rft: base.nivel_rft,
      tipo_respuesta: base.tipo_respuesta,
      opciones_respuesta: base.opciones_respuesta,
      respuesta_por_fase: base.respuesta_por_fase,
      secuencia_rft: base.secuencia_rft,
      consignas: base.consignas,
      actividad_tablet: base.actividad_tablet,
      opciones_clase: base.opciones_clase,
      alternar_ejemplares: base.alternar_ejemplares,
      cruzar_formas: base.cruzar_formas,
      emparejamiento_respondiente: base.emparejamiento_respondiente,
      solo_texto: base.solo_texto,
    })
    .select('id')
    .single()

  if (insertError) {
    if (insertError.code === '23505') {
      return { error: `"${base.nombre}" ya está importado en el PEI de este alumno. No se puede añadir dos veces.` }
    }
    return { error: insertError.message }
  }

  if (!programaAlumno) {
    return { error: 'Error creando el programa' }
  }

  if (base.tipo === 'aba_clasico') {
    const { data: conjuntosBase } = await supabase
      .from('conjuntos_estimulos_base')
      .select('id, nombre, orden, actividad_tablet, estimulos_base(id, nombre, descripcion, orden, concepto_imagen)')
      .eq('programa_base_id', programaBaseId)
      .order('orden')

    for (const conjunto of await traducirConjuntos(supabase, conjuntosBase ?? [], idioma)) {
      const { data: nuevoConjunto } = await supabase
        .from('conjuntos_estimulos_alumno')
        .insert({
          programa_alumno_id: programaAlumno.id,
          conjunto_base_id: conjunto.id,
          nombre: conjunto.nombre,
          orden: conjunto.orden,
          actividad_tablet: conjunto.actividad_tablet,
        })
        .select('id')
        .single()

            if (nuevoConjunto && conjunto.estimulos_base?.length) {
        await supabase.from('estimulos_alumno').insert(
          conjunto.estimulos_base.map((e) => ({
            conjunto_id: nuevoConjunto.id,
            nombre: e.nombre,
            descripcion: e.descripcion,
            orden: e.orden,
            concepto_imagen: e.concepto_imagen,
          }))
        )
      }
    }

    // Programas con fases (Imitación Generalizada): la app crea ya el primer sondeo
    if (programaBaseId === ID_IMITACION_GENERALIZADA) await asegurarImitacion(supabase, programaAlumno.id)

    if (base.formato_recogida === 'analisis_tareas') {
      const { data: pasosBase } = await supabase
        .from('pasos_tarea_base')
        .select('id, nombre, descripcion, orden')
        .eq('programa_base_id', programaBaseId)
        .order('orden')

      if (pasosBase?.length) {
        await supabase.from('pasos_tarea_alumno').insert(
          (await traducirFilas(supabase, 'pasos_tarea_base', pasosBase, idioma)).map((p) => ({
            programa_alumno_id: programaAlumno.id,
            paso_base_id: p.id,
            nombre: p.nombre,
            descripcion: p.descripcion,
            orden: p.orden,
          }))
        )
      }
    }
  } else if (base.tipo === 'rft' && !usaNamingGenerado(base.secuencia_rft)) {
    // En Naming, las clases del programa base son el banco de objetos de la categoría:
    // la app prepara los sets en el PEI (naming-generado-servidor.ts)
    const { data: clasesBase } = await supabase
      .from('clases_rft_base')
      .select('id, nombre, grupo, orden, respuestas_esperadas, opciones_por_fase, consignas, estimulos_rft_base(id, etiqueta, nombre, posicion, orden, concepto_imagen, pantalla)')
      .eq('programa_base_id', programaBaseId)
      .order('orden')

    for (const clase of await traducirClasesRft(supabase, clasesBase ?? [], idioma)) {
      const { data: nuevaClase } = await supabase
        .from('clases_rft')
        .insert({
          programa_alumno_id: programaAlumno.id,
          nombre: clase.nombre,
          grupo: clase.grupo,
          tipo_relacion: base.tipo_relacion ?? 'coordinacion',
          respuestas_esperadas: clase.respuestas_esperadas,
          opciones_por_fase: clase.opciones_por_fase,
          consignas: clase.consignas,
        })
        .select('id')
        .single()

      if (nuevaClase && clase.estimulos_rft_base?.length) {
        await supabase.from('estimulos_rft').insert(
          clase.estimulos_rft_base.map((e) => ({
            clase_id: nuevaClase.id,
            etiqueta: e.etiqueta,
            nombre: e.nombre,
            posicion: e.posicion,
            concepto_imagen: e.concepto_imagen,
            pantalla: e.pantalla,
          }))
        )
      }
    }
  }

  revalidatePath(`/dashboard/alumnos/${alumnoId}`)
  return { success: true }
}

// Crea un programa 100% personalizado, sin plantilla base
export async function crearProgramaPersonalizado(
  alumnoId: string,
  nombre: string,
  tipo: TipoPrograma,
  area: string
) {
  const supabase = await createClient()
  if (!(await puedeDisenar(supabase))) return { error: SIN_PERMISO_DISENO }
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { error } = await supabase.from('programas_alumno').insert({
    alumno_id: alumnoId,
    programa_base_id: null,
    nombre,
    tipo,
    area: area || 'General',
    terapeuta_id: user.id,
  })

  if (error) return { error: error.message }

  revalidatePath(`/dashboard/alumnos/${alumnoId}`)
  return { success: true }
}

// --- DATOS DEL ALUMNO ---

// Solo las iniciales y la fecha de nacimiento: los datos clínicos o personales no se
// guardan en la app (decisión del usuario, 2026-11-29)
export async function editarAlumno(alumnoId: string, formData: FormData) {
  const supabase = await createClient()
  const nombre = ((formData.get('nombre_anonimizado') as string) ?? '').trim()
  const fecha = ((formData.get('fecha_nacimiento') as string) ?? '').trim()
  if (!nombre || !fecha) return { error: 'Faltan las iniciales o la fecha de nacimiento' }

  const { error } = await supabase.from('alumnos').update({ nombre_anonimizado: nombre, fecha_nacimiento: fecha }).eq('id', alumnoId)
  if (error) return { error: error.message }

  revalidatePath(`/dashboard/alumnos/${alumnoId}`, 'layout')
  revalidatePath('/dashboard/equipo')
  return { success: true }
}