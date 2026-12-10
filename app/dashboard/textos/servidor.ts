import { cache } from 'react'
import { createClient } from '@/utils/supabase/server'
import { IDIOMA_BASE, idiomaValido, textosDe, type Idioma } from './index'

// Idioma de la clínica del usuario (una vez por petición). Sin clínica (superadmin), el
// de partida.
export const idiomaClinica = cache(async (): Promise<Idioma> => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return IDIOMA_BASE
  const { data } = await supabase.from('perfiles').select('clinicas(idioma)').eq('id', user.id).maybeSingle()
  return idiomaValido((data?.clinicas as { idioma: string } | null)?.idioma)
})

// Textos fijos en el idioma de la clínica, para componentes de servidor y server actions
export async function textosServidor() {
  return textosDe(await idiomaClinica())
}
