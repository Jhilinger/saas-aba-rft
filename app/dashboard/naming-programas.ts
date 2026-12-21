import type { Json } from '@/database.types'
import { ID_APRENDER_A_NOMBRAR, esGrupoNaming, type FasesNaming } from './naming-generado'

// Los programas de naming de Naming (usuario, 2026-12-21): Aprender a Nombrar y tres más con el
// mismo formato y banco propio, por su importancia para otras habilidades. Aquí, sus bancos y sus
// consignas; el motor es el de naming-generado-servidor.ts.

export const ID_NAMING_ACCIONES = 'a1c3e5f7-2b4d-4c6e-8a0b-1d3f5a7c9e21'
export const ID_NAMING_CARACTERISTICAS = 'b2d4f6a8-3c5e-4d7f-9b1c-2e4a6b8d0f32'
export const ID_NAMING_FUNCIONES = 'c3e5a7b9-4d6f-4e8a-8c2d-3f5b7c9e1a43'

// Bancos que eran categorías de Aprender a Nombrar y ahora son de estos programas
const CAT_ACCIONES = '3a6a2ce4-3ac7-48cb-94de-db52d689617a'
const CAT_COLORES = '91925eb8-6a0e-4d01-a9a6-95b8327e67c4'
const CAT_FIGURAS = 'df465a7d-7873-43c2-abbc-5578f114003a'

// Categorías del banco de cada programa, en orden. Las de Características van en ese orden
// (colores, formas y estados: los estados son el banco propio del programa, venidos de R12 1.1)
export const CATEGORIAS_PROGRAMA: Record<string, { id: string; nombre: string }[]> = {
  [ID_NAMING_ACCIONES]: [{ id: CAT_ACCIONES, nombre: 'Acciones' }],
  [ID_NAMING_CARACTERISTICAS]: [
    { id: CAT_COLORES, nombre: 'Colores' },
    { id: CAT_FIGURAS, nombre: 'Formas' },
    { id: ID_NAMING_CARACTERISTICAS, nombre: 'Estados' },
  ],
}
// Programas cuyos sets salen de las categorías en orden (no al azar entre las primeras)
export const CATEGORIAS_EN_ORDEN = new Set([ID_NAMING_CARACTERISTICAS])
// Programas con varias categorías (panel de ampliación por categorías)
export const conCategorias = (baseId: string | null | undefined) =>
  baseId === ID_APRENDER_A_NOMBRAR || (!!baseId && (CATEGORIAS_PROGRAMA[baseId]?.length ?? 0) > 1)
// Bancos que no entran en Aprender a Nombrar
export const FUERA_DE_APRENDER = new Set([CAT_ACCIONES, CAT_COLORES, CAT_FIGURAS, ID_NAMING_ACCIONES, ID_NAMING_CARACTERISTICAS, ID_NAMING_FUNCIONES])

// Consignas de la tableta según el programa y, en Características, según el estímulo (el color
// y la forma se dibujan; los estados son imágenes «caracteristicas/…»)
export type TipoConsigna = 'objeto' | 'accion' | 'color' | 'forma' | 'estado' | 'funcion'
export function tipoConsigna(baseId: string | null | undefined, b: { concepto_imagen?: string | null; pantalla?: Json | null }): TipoConsigna {
  if (baseId === ID_NAMING_ACCIONES) return 'accion'
  if (baseId === ID_NAMING_FUNCIONES) return 'funcion'
  if (baseId === ID_NAMING_CARACTERISTICAS) {
    const p = b.pantalla && typeof b.pantalla === 'object' && !Array.isArray(b.pantalla) ? (b.pantalla as Record<string, unknown>) : null
    if (p && 'color' in p) return 'color'
    if (p && p.fig) return 'forma'
    return 'estado'
  }
  return 'objeto'
}

// Fases por tipo (usuario, 2026-12-21): en Características, colores, formas y estados, cada uno con
// su recorrido de oyente y naming; los sets de cada fase salen de su categoría
export const FASES_NAMING: Record<string, { tipo: TipoConsigna; categoria: string; nombre: string }[]> = {
  [ID_NAMING_CARACTERISTICAS]: [
    { tipo: 'color', categoria: CAT_COLORES, nombre: 'Colores' },
    { tipo: 'forma', categoria: CAT_FIGURAS, nombre: 'Formas' },
    { tipo: 'estado', categoria: ID_NAMING_CARACTERISTICAS, nombre: 'Estados' },
  ],
}
type ClaseConEstimulos = { grupo: string; estimulos_rft: { posicion: string | null; concepto_imagen?: string | null; pantalla?: Json | null }[] }
// Tipo de cada set por el estímulo B de su primera clase (todas las de un set son del mismo tipo)
export function fasesDe(baseId: string | null | undefined, clases: ClaseConEstimulos[]): FasesNaming | undefined {
  const fases = baseId ? FASES_NAMING[baseId] : undefined
  if (!fases) return undefined
  const tipoDe = new Map<string, string>()
  for (const c of clases) {
    if (tipoDe.has(c.grupo) || !esGrupoNaming(c.grupo)) continue
    const b = c.estimulos_rft.find((e) => e.posicion === 'B')
    if (b) tipoDe.set(c.grupo, tipoConsigna(baseId, b))
  }
  return { tipos: fases.map((f) => f.tipo), tipoDe }
}
