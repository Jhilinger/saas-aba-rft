import type { createClient } from '@/utils/supabase/server'
import { IDIOMA_BASE, type Idioma } from './textos'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Contenido del currículo base en otros idiomas (tabla «traducciones», decidido con el
// usuario el 2026-12-10). El castellano de España sigue en las columnas de cada tabla; las
// demás versiones van por fila y campo. Lo que no esté traducido se queda en castellano.
// Los campos jsonb (consignas, secuencia…) se guardan como JSON con la misma forma.
// Los nombres de grupo no se traducen: la secuencia y el dominio los usan como clave.
export const CAMPOS_TRADUCIBLES = {
  niveles_curriculo: ['nombre'],
  dominios_curriculo: ['nombre'],
  programas_base: ['nombre', 'objetivo', 'materiales', 'instrucciones_terapeuta', 'consignas', 'secuencia_rft', 'respuesta_por_fase', 'opciones_respuesta', 'actividad_tablet'],
  clases_rft_base: ['nombre', 'consignas'],
  estimulos_rft_base: ['nombre'],
  conjuntos_estimulos_base: ['nombre', 'actividad_tablet'],
  estimulos_base: ['nombre', 'descripcion'],
  pasos_tarea_base: ['nombre', 'descripcion'],
  biblioteca_imagenes: ['nombre'],
} as const

export type TablaTraducible = keyof typeof CAMPOS_TRADUCIBLES

// Traducciones de unas filas: fila → campo → texto. En castellano no hay nada que buscar.
async function cargar(supabase: Supabase, tabla: TablaTraducible, ids: string[], idioma: Idioma) {
  const mapa = new Map<string, Map<string, string>>()
  const unicos = [...new Set(ids)]
  if (idioma === IDIOMA_BASE || unicos.length === 0) return mapa
  for (let i = 0; i < unicos.length; i += 200) {
    const { data } = await supabase
      .from('traducciones')
      .select('fila_id, campo, texto')
      .eq('tabla', tabla)
      .eq('idioma', idioma)
      .in('fila_id', unicos.slice(i, i + 200))
    for (const r of data ?? []) {
      if (!mapa.has(r.fila_id)) mapa.set(r.fila_id, new Map())
      mapa.get(r.fila_id)!.set(r.campo, r.texto)
    }
  }
  return mapa
}

function aplicar<T extends object>(fila: T, campos: Map<string, string> | undefined, permitidos: readonly string[]): T {
  if (!campos) return fila
  const copia = { ...fila } as Record<string, unknown>
  for (const [campo, texto] of campos) {
    if (!permitidos.includes(campo) || !(campo in copia)) continue
    const original = copia[campo]
    if (original !== null && typeof original === 'object') {
      try {
        copia[campo] = JSON.parse(texto)
      } catch {
        // JSON mal formado: se queda el original
      }
    } else copia[campo] = texto
  }
  return copia as T
}

// Devuelve las filas con sus campos traducibles en el idioma pedido (las que no tengan
// traducción, tal cual). «id» dice cómo sacar el id de cada fila.
export async function traducirFilas<T extends object>(
  supabase: Supabase,
  tabla: TablaTraducible,
  filas: T[],
  idioma: Idioma,
  id: (fila: T) => string | number = (f) => (f as { id: string }).id
): Promise<T[]> {
  if (idioma === IDIOMA_BASE || filas.length === 0) return filas
  const mapa = await cargar(
    supabase,
    tabla,
    filas.map((f) => String(id(f))),
    idioma
  )
  return filas.map((f) => aplicar(f, mapa.get(String(id(f))), CAMPOS_TRADUCIBLES[tabla]))
}

export async function traducirFila<T extends object>(supabase: Supabase, tabla: TablaTraducible, fila: T, idioma: Idioma, id: string | number): Promise<T> {
  return (await traducirFilas(supabase, tabla, [fila], idioma, () => id))[0]
}

// Nombre del dominio en el idioma pedido (el «área» de los programas sale de él)
export async function nombreDominio<N extends string | null>(supabase: Supabase, dominioId: string | null, nombre: N, idioma: Idioma): Promise<N> {
  if (!dominioId || !nombre || idioma === IDIOMA_BASE) return nombre
  return (await traducirFila(supabase, 'dominios_curriculo', { nombre: nombre as string }, idioma, dominioId)).nombre as N
}

// Clases de un programa base con sus estímulos, traducidos
export async function traducirClasesRft<T extends { id: string; estimulos_rft_base: { id: string }[] }>(supabase: Supabase, clases: T[], idioma: Idioma): Promise<T[]> {
  if (idioma === IDIOMA_BASE) return clases
  const traducidas = await traducirFilas(supabase, 'clases_rft_base', clases, idioma)
  const estimulos = await traducirFilas(supabase, 'estimulos_rft_base', clases.flatMap((c) => c.estimulos_rft_base), idioma)
  const porId = new Map(estimulos.map((e) => [e.id, e]))
  return traducidas.map((c) => ({ ...c, estimulos_rft_base: c.estimulos_rft_base.map((e) => porId.get(e.id) ?? e) }))
}

// Conjuntos de estímulos de un programa ABA base con sus estímulos, traducidos
export async function traducirConjuntos<T extends { id: string; estimulos_base: { id: string }[] }>(supabase: Supabase, conjuntos: T[], idioma: Idioma): Promise<T[]> {
  if (idioma === IDIOMA_BASE) return conjuntos
  const traducidos = await traducirFilas(supabase, 'conjuntos_estimulos_base', conjuntos, idioma)
  const estimulos = await traducirFilas(supabase, 'estimulos_base', conjuntos.flatMap((c) => c.estimulos_base), idioma)
  const porId = new Map(estimulos.map((e) => [e.id, e]))
  return traducidos.map((c) => ({ ...c, estimulos_base: c.estimulos_base.map((e) => porId.get(e.id) ?? e) }))
}
