import type { createClient } from '@/utils/supabase/server'
import { idiomaClinica } from '../textos/servidor'
import { traducirFilas } from '../traducciones-servidor'
import type { EstructuraCurriculo } from './estructura'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Niveles y dominios del currículo, con los nombres en el idioma de la clínica. Aparte de
// estructura.ts porque ese archivo también lo usa el navegador.
export async function cargarEstructuraCurriculo(supabase: Supabase): Promise<EstructuraCurriculo> {
  const [{ data: niveles }, { data: dominios }] = await Promise.all([
    supabase.from('niveles_curriculo').select('numero, nombre, subtitulo').order('numero'),
    supabase.from('dominios_curriculo').select('id, nivel, numero, codigo, nombre').order('nivel').order('numero'),
  ])

  // Nombres en el idioma de la clínica (sin clínica, como el superadmin: castellano)
  const idioma = await idiomaClinica()
  const [nivelesT, dominiosT] = await Promise.all([
    traducirFilas(supabase, 'niveles_curriculo', niveles ?? [], idioma, (n) => n.numero),
    traducirFilas(supabase, 'dominios_curriculo', dominios ?? [], idioma),
  ])
  return {
    niveles: nivelesT,
    dominios: dominiosT.map((d) => ({ ...d, codigo: d.codigo ?? `${d.nivel}.${d.numero}` })),
  }
}
