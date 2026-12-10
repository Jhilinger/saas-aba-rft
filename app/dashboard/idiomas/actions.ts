'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'
import { IDIOMA_BASE, textosDe } from '../textos'
import { CAMPOS_TRADUCIBLES, type TablaTraducible } from '../traducciones-reglas'
import { accesoRevision, revisionGenerales, revisionPrograma } from './datos'
import { traducirConClaude } from './traducir-llm'

type Supabase = Awaited<ReturnType<typeof createClient>>
const t = textosDe(IDIOMA_BASE)

const MAX_TEXTO = 4000

const campoValido = (tabla: string, campo: string): tabla is TablaTraducible =>
  tabla in CAMPOS_TRADUCIBLES && campo.split('/')[0] in CAMPOS_TRADUCIBLES[tabla as TablaTraducible]

async function permiso(supabase: Supabase, idioma: string) {
  const acceso = await accesoRevision(supabase, idioma)
  return acceso && acceso.idioma === idioma ? acceso : null
}

// En el banco de imágenes, el nombre es del concepto: se guarda en todas sus fotos
async function filasDe(supabase: Supabase, tabla: TablaTraducible, filaId: string) {
  if (tabla !== 'biblioteca_imagenes') return [filaId]
  const { data: fila } = await supabase.from('biblioteca_imagenes').select('concepto').eq('id', filaId).maybeSingle()
  if (!fila) return [filaId]
  const { data } = await supabase.from('biblioteca_imagenes').select('id').eq('concepto', fila.concepto).is('clinica_id', null)
  return (data ?? []).map((x) => x.id)
}

// Guarda una traducción (escrita o confirmada por el revisor: queda revisada)
export async function guardarTraduccion(entrada: { tabla: string; filaId: string; campo: string; idioma: string; texto: string; original: string }) {
  const supabase = await createClient()
  const acceso = await permiso(supabase, entrada.idioma)
  if (!acceso) return { error: t.idiomas.sinPermiso }
  if (!campoValido(entrada.tabla, entrada.campo)) return { error: t.idiomas.sinPermiso }
  const texto = entrada.texto.trim().slice(0, MAX_TEXTO)
  const filas = await filasDe(supabase, entrada.tabla, entrada.filaId)
  if (!texto) {
    const { error } = await supabase.from('traducciones').delete().eq('tabla', entrada.tabla).eq('campo', entrada.campo).eq('idioma', entrada.idioma).in('fila_id', filas)
    return error ? { error: error.message } : { success: true }
  }
  const { error } = await supabase.from('traducciones').upsert(
    filas.map((fila_id) => ({
      tabla: entrada.tabla,
      fila_id,
      campo: entrada.campo,
      idioma: entrada.idioma,
      texto,
      original: entrada.original,
      revisado: true,
      revisado_por: acceso.userId,
      updated_at: new Date().toISOString(),
    }))
  )
  if (error) return { error: error.message }
  return { success: true }
}

// Da el programa por revisado (o lo vuelve a pendiente). Al darlo por revisado, todas sus
// traducciones vigentes quedan revisadas
export async function marcarProgramaRevisado(programaBaseId: string, idioma: string, revisado: boolean) {
  const supabase = await createClient()
  const acceso = await permiso(supabase, idioma)
  if (!acceso || !acceso.idioma) return { error: t.idiomas.sinPermiso }
  if (revisado) {
    const datos = await revisionPrograma(supabase, programaBaseId, acceso.idioma)
    if (!datos) return { error: t.idiomas.sinPermiso }
    const automaticas = datos.secciones.flatMap((s) => s.items).filter((i) => i.estado === 'automatica')
    for (const i of automaticas) {
      await supabase
        .from('traducciones')
        .update({ revisado: true, revisado_por: acceso.userId, updated_at: new Date().toISOString() })
        .eq('tabla', i.tabla)
        .eq('fila_id', i.filaId)
        .eq('campo', i.campo)
        .eq('idioma', idioma)
    }
  }
  const { error } = await supabase
    .from('revision_programas')
    .upsert({ programa_base_id: programaBaseId, idioma, revisado, revisado_por: acceso.userId, updated_at: new Date().toISOString() })
  if (error) return { error: error.message }
  revalidatePath(`/dashboard/idiomas/${programaBaseId}`)
  revalidatePath('/dashboard/idiomas')
  return { success: true }
}

// Traduce con Claude lo que falta (o está desactualizado) de un programa o de los nombres
// generales. Lo que ya está traducido y revisado en otro sitio con el mismo castellano se
// reutiliza sin llamar al modelo.
export async function traducirAutomaticamente(destino: string, idioma: string) {
  const supabase = await createClient()
  const acceso = await permiso(supabase, idioma)
  if (!acceso || !acceso.idioma) return { error: t.idiomas.sinPermiso }
  const datos = destino === 'generales' ? { secciones: await revisionGenerales(supabase, acceso.idioma), programa: null } : await revisionPrograma(supabase, destino, acceso.idioma)
  if (!datos) return { error: t.idiomas.sinPermiso }
  const pendientes = datos.secciones.flatMap((s) => s.items).filter((i) => i.estado === 'falta' || i.estado === 'desactualizada')
  if (!pendientes.length) return { success: true, traducidos: 0 }

  // Memoria: mismas frases ya revisadas en este idioma
  const memoria = new Map<string, string>()
  const castellanos = [...new Set(pendientes.map((p) => p.castellano))]
  for (let i = 0; i < castellanos.length; i += 100) {
    const { data } = await supabase.from('traducciones').select('original, texto').eq('idioma', idioma).eq('revisado', true).in('original', castellanos.slice(i, i + 100))
    for (const r of data ?? []) if (r.original) memoria.set(r.original, r.texto)
  }
  const faltan = castellanos.filter((c) => !memoria.has(c))
  let nuevas = new Map<string, string>()
  if (faltan.length) {
    const contexto = datos.programa ? `programa «${datos.programa.nombre}»` : 'nombres de niveles y dominios del currículo y nombres de objetos de un banco de imágenes'
    try {
      nuevas = await traducirConClaude(faltan, idioma, contexto)
    } catch {
      return { error: t.idiomas.errorAuto }
    }
  }

  const ahora = new Date().toISOString()
  const filas: { tabla: string; fila_id: string; campo: string; idioma: string; texto: string; original: string; revisado: boolean; updated_at: string }[] = []
  for (const p of pendientes) {
    const texto = memoria.get(p.castellano) ?? nuevas.get(p.castellano)
    if (!texto) continue
    for (const fila_id of await filasDe(supabase, p.tabla, p.filaId)) {
      filas.push({ tabla: p.tabla, fila_id, campo: p.campo, idioma, texto, original: p.castellano, revisado: false, updated_at: ahora })
    }
  }
  for (let i = 0; i < filas.length; i += 500) {
    const { error } = await supabase.from('traducciones').upsert(filas.slice(i, i + 500))
    if (error) return { error: error.message }
  }
  revalidatePath(`/dashboard/idiomas/${destino}`)
  return { success: true, traducidos: new Set(filas.map((f) => `${f.tabla}|${f.fila_id}|${f.campo}`)).size }
}

// Superadmin: asigna (o quita, con idioma vacío) el idioma que revisa una cuenta
export async function asignarRevisor(email: string, idioma: string | null) {
  const supabase = await createClient()
  const acceso = await accesoRevision(supabase)
  if (!acceso?.superadmin) return { error: t.idiomas.sinPermiso }
  if (idioma !== null && !acceso.idiomas.includes(idioma as never)) return { error: t.idiomas.sinPermiso }
  const { data, error } = await supabase.from('perfiles').update({ revisa_idioma: idioma }).eq('email', email.trim().toLowerCase()).select('id')
  if (error) return { error: error.message }
  if (!data?.length) return { error: t.idiomas.revisorNoEncontrado }
  revalidatePath('/dashboard/idiomas')
  return { success: true }
}
