'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'
import { puedeDisenar, SIN_PERMISO_DISENO } from '../../permisos'
import { textosServidor } from '../../textos/servidor'

// Banco del centro en Naming (usuario, 2026-12-21/22): se cuida desde el selector de «Nuevo set».
// Cada terapeuta quita (y edita, sets-actions) los ítems que subió él; quien diseña, todos. Las
// políticas de naming_banco_centro lo comprueban. Ocultar imágenes de la app, solo quien diseña.

// Quita un ítem del banco del centro (los sets que ya lo usaron lo conservan: copian nombre y fotos)
export async function quitarBancoCentro(id: string, programaAlumnoId: string): Promise<{ success?: boolean; error?: string }> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('naming_banco_centro').delete().eq('id', id).select('id')
  if (error) return { error: error.message }
  if (!data?.length) return { error: (await textosServidor()).bancoCentro.noSePudo }
  revalidatePath(`/dashboard/programas-rft/${programaAlumnoId}`, 'layout')
  return { success: true }
}

// Oculta (o vuelve a mostrar) una imagen de la app en el centro
export async function ocultarImagenApp(claseBaseId: string, ocultar: boolean, programaAlumnoId: string): Promise<{ success?: boolean; error?: string }> {
  const supabase = await createClient()
  if (!(await puedeDisenar(supabase))) return { error: SIN_PERMISO_DISENO }
  const { data: { user } } = await supabase.auth.getUser()
  const { data: perfil } = user ? await supabase.from('perfiles').select('clinica_id').eq('id', user.id).single() : { data: null }
  const clinicaId = perfil?.clinica_id
  if (!clinicaId) return { error: SIN_PERMISO_DISENO }
  const { error } = ocultar
    ? await supabase.from('naming_ocultos_centro').upsert({ clinica_id: clinicaId, clase_base_id: claseBaseId }, { ignoreDuplicates: true })
    : await supabase.from('naming_ocultos_centro').delete().eq('clinica_id', clinicaId).eq('clase_base_id', claseBaseId)
  if (error) return { error: error.message }
  revalidatePath(`/dashboard/programas-rft/${programaAlumnoId}`, 'layout')
  return { success: true }
}
