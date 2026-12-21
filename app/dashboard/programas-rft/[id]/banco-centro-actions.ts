'use server'

import { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { puedeDisenar, SIN_PERMISO_DISENO } from '../../permisos'
import { clasesOcultas, objetosApp, objetosCentro } from '../../naming-generado-servidor'
import { cargarImagenes } from '../../imagenes-estimulo'
import { textosServidor } from '../../textos/servidor'

// Banco del centro en Naming (usuario, 2026-12-21): ítems que el centro añade a una categoría (se
// suben con sus 4 fotos desde «Nuevo set», sets-actions) y las imágenes de la app que oculta. Lo
// usan todos los alumnos del centro; quitar y ocultar es de quien diseña.

export type BancoCentro = {
  centro: { id: string; nombre: string; url: string | null }[]
  app: { claseBaseId: string; palabra: string; url: string | null; pantalla: Json | null; oculto: boolean }[]
}

const primera = (imagenes: Awaited<ReturnType<typeof cargarImagenes>>, concepto: string | null) =>
  concepto ? (imagenes[concepto]?.['1'] ?? Object.values(imagenes[concepto] ?? {})[0] ?? null) : null

export async function cargarBancoCentro(programaBaseId: string): Promise<BancoCentro> {
  const supabase = await createClient()
  const [app, centro, ocultos] = await Promise.all([objetosApp(supabase, programaBaseId), objetosCentro(supabase, programaBaseId), clasesOcultas(supabase, programaBaseId)])
  const imagenes = await cargarImagenes(supabase, [...app, ...centro].map((o) => o.concepto_imagen))
  return {
    centro: centro.map((o) => ({ id: o.id, nombre: o.palabra, url: primera(imagenes, o.concepto_imagen) })),
    app: app.map((o) => ({ claseBaseId: o.claseBaseId!, palabra: o.palabra, url: primera(imagenes, o.concepto_imagen), pantalla: o.pantalla, oculto: ocultos.has(o.claseBaseId!) })),
  }
}

async function clinicaQueDisena(supabase: Awaited<ReturnType<typeof createClient>>) {
  if (!(await puedeDisenar(supabase))) return null
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: perfil } = await supabase.from('perfiles').select('clinica_id').eq('id', user.id).single()
  return perfil?.clinica_id ?? null
}

// Quita un estímulo del banco del centro (los sets que ya lo usaron lo conservan)
export async function quitarBancoCentro(id: string): Promise<{ success?: boolean; error?: string }> {
  const supabase = await createClient()
  if (!(await clinicaQueDisena(supabase))) return { error: SIN_PERMISO_DISENO }
  const { data, error } = await supabase.from('naming_banco_centro').delete().eq('id', id).select('id')
  if (error) return { error: error.message }
  if (!data?.length) return { error: (await textosServidor()).bancoCentro.noSePudo }
  return { success: true }
}

// Oculta (o vuelve a mostrar) una imagen de la app en el centro
export async function ocultarImagenApp(claseBaseId: string, ocultar: boolean): Promise<{ success?: boolean; error?: string }> {
  const supabase = await createClient()
  const clinicaId = await clinicaQueDisena(supabase)
  if (!clinicaId) return { error: SIN_PERMISO_DISENO }
  const { error } = ocultar
    ? await supabase.from('naming_ocultos_centro').upsert({ clinica_id: clinicaId, clase_base_id: claseBaseId }, { ignoreDuplicates: true })
    : await supabase.from('naming_ocultos_centro').delete().eq('clinica_id', clinicaId).eq('clase_base_id', claseBaseId)
  if (error) return { error: error.message }
  return { success: true }
}
