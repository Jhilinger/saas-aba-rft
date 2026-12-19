import type { createClient } from '@/utils/supabase/server'
import { idiomaClinica } from '../textos/servidor'
import { traducirFilas } from '../traducciones-servidor'
import type { EstructuraCurriculo } from './estructura'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Niveles y dominios del currículo, con los nombres en el idioma de la clínica. Aparte de
// estructura.ts porque ese archivo también lo usa el navegador.
export async function cargarEstructuraCurriculo(supabase: Supabase): Promise<EstructuraCurriculo> {
  const [{ data: niveles }, { data: dominios }] = await Promise.all([
    supabase.from('niveles_curriculo').select('numero, nombre, subtitulo, letra').order('numero'),
    supabase.from('dominios_curriculo').select('id, nivel, numero, codigo, nombre').order('nivel').order('numero'),
  ])

  // Nombres en el idioma de la clínica (sin clínica, como el superadmin: castellano)
  const idioma = await idiomaClinica()
  const [nivelesT, dominiosT] = await Promise.all([
    traducirFilas(supabase, 'niveles_curriculo', niveles ?? [], idioma, (n) => n.numero),
    traducirFilas(supabase, 'dominios_curriculo', dominios ?? [], idioma),
  ])
  // En los módulos (niveles con letra), el código del dominio es la letra y el número (R3)
  const letra = new Map(nivelesT.map((n) => [n.numero, n.letra]))
  // Habilidades básicas (nivel 6, añadido el 2026-12-19) va delante de las demás áreas
  const orden = (n: { numero: number; letra: string | null }) => (n.letra === 'H' ? 1.5 : n.numero)
  return {
    niveles: [...nivelesT].sort((a, b) => orden(a) - orden(b)),
    dominios: dominiosT.map((d) => ({ ...d, codigo: letra.get(d.nivel) ? `${letra.get(d.nivel)}${d.numero}` : d.codigo ?? `${d.nivel}.${d.numero}` })),
  }
}
