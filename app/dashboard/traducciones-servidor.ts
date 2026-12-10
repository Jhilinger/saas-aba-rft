import type { createClient } from '@/utils/supabase/server'
import { IDIOMA_BASE, type Idioma } from './textos'
import { CAMPOS_TRADUCIBLES, textosDeFila, type TablaTraducible } from './traducciones-reglas'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Contenido del currículo base en otros idiomas (tabla «traducciones», decidido con el
// usuario el 2026-12-10). El castellano de España sigue en las columnas de cada tabla; las
// demás versiones van texto a texto: una columna («nombre») o un texto dentro de un campo
// jsonb («secuencia_rft/3/nombre»). Cada traducción guarda el original que tradujo: si el
// castellano ha cambiado después, la traducción está desactualizada y se usa el castellano.
// Las automáticas no se muestran hasta que las revisa el experto del país.
// Qué textos se traducen de cada tabla: ./traducciones.ts

export type Traduccion = { texto: string; original: string | null; revisado: boolean }

// Supabase devuelve como mucho 1000 filas por consulta: esto las pide por páginas
export async function todasLasFilas<T>(consulta: (desde: number, hasta: number) => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> {
  const filas: T[] = []
  for (let desde = 0; ; desde += 1000) {
    const { data, error } = await consulta(desde, desde + 999)
    if (error) throw error
    filas.push(...(data ?? []))
    if (!data || data.length < 1000) return filas
  }
}

// Traducciones de unas filas: fila → campo → traducción. En castellano no hay nada que buscar.
export async function cargarTraducciones(supabase: Supabase, tabla: TablaTraducible, ids: string[], idioma: Idioma) {
  const mapa = new Map<string, Map<string, Traduccion>>()
  const unicos = [...new Set(ids)]
  if (idioma === IDIOMA_BASE || unicos.length === 0) return mapa
  for (let i = 0; i < unicos.length; i += 200) {
    const lote = unicos.slice(i, i + 200)
    const data = await todasLasFilas((desde, hasta) =>
      supabase
        .from('traducciones')
        .select('fila_id, campo, texto, original, revisado')
        .eq('tabla', tabla)
        .eq('idioma', idioma)
        .in('fila_id', lote)
        .order('fila_id')
        .order('campo')
        .range(desde, hasta)
    )
    for (const r of data) {
      if (!mapa.has(r.fila_id)) mapa.set(r.fila_id, new Map())
      mapa.get(r.fila_id)!.set(r.campo, { texto: r.texto, original: r.original, revisado: r.revisado })
    }
  }
  return mapa
}

// ¿Sirve la traducción para el castellano de ahora?
export const vigente = (t: Traduccion | undefined, castellano: string) => !!t && (t.original === null || t.original === castellano)

function aplicar<T extends object>(tabla: TablaTraducible, fila: T, traducciones: Map<string, Traduccion> | undefined): T {
  if (!traducciones?.size) return fila
  const copia = structuredClone(fila) as Record<string, unknown>
  for (const { campo, texto } of textosDeFila(tabla, copia)) {
    // Solo las revisadas por el experto del país y al día con el castellano (decidido el
    // 2026-12-10: material clínico; mientras no estén revisadas, se ve en castellano)
    const t = traducciones.get(campo)
    if (!vigente(t, texto) || !t!.revisado) continue
    const [columna, ...ruta] = campo.split('/')
    if (ruta.length === 0) {
      copia[columna] = t!.texto
      continue
    }
    let nodo = copia[columna] as Record<string, unknown>
    for (const paso of ruta.slice(0, -1)) nodo = nodo[paso] as Record<string, unknown>
    nodo[ruta.at(-1)!] = t!.texto
  }
  return copia as T
}

// Devuelve las filas con sus textos en el idioma pedido (lo que no tenga traducción
// vigente, en castellano). «id» dice cómo sacar el id de cada fila.
export async function traducirFilas<T extends object>(
  supabase: Supabase,
  tabla: TablaTraducible,
  filas: T[],
  idioma: Idioma,
  id: (fila: T) => string | number = (f) => (f as { id: string }).id
): Promise<T[]> {
  if (idioma === IDIOMA_BASE || filas.length === 0) return filas
  const mapa = await cargarTraducciones(
    supabase,
    tabla,
    filas.map((f) => String(id(f))),
    idioma
  )
  return filas.map((f) => aplicar(tabla, f, mapa.get(String(id(f)))))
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

// Programas que hay que adaptar a este idioma (no basta traducirlos) y el revisor todavía
// no ha dado por revisados: no se pueden añadir al PEI
export async function programasSinAdaptar(supabase: Supabase, programas: { id: string; requiere_adaptacion: boolean }[], idioma: Idioma) {
  const candidatos = programas.filter((p) => p.requiere_adaptacion).map((p) => p.id)
  if (idioma === IDIOMA_BASE || candidatos.length === 0) return new Set<string>()
  const { data } = await supabase.from('revision_programas').select('programa_base_id').eq('idioma', idioma).eq('revisado', true).in('programa_base_id', candidatos)
  const revisados = new Set((data ?? []).map((r) => r.programa_base_id))
  return new Set(candidatos.filter((id) => !revisados.has(id)))
}

export { CAMPOS_TRADUCIBLES }
export type { TablaTraducible }
