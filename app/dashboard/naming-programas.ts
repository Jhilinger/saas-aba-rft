import type { Json } from '@/database.types'

// Un programa de naming por categoría (usuario, 2026-12-21, tras probar la app con otros
// terapeutas: echaban en falta enseñar cada categoría). Cada uno usa su banco y el formato de
// Feder, Luciano y Ruiz (naming-generado-servidor.ts); aquí, las consignas de la tableta de los
// que no nombran objetos.

export const ID_NAMING_ACCIONES = '3a6a2ce4-3ac7-48cb-94de-db52d689617a'
export const ID_NAMING_COLORES = '91925eb8-6a0e-4d01-a9a6-95b8327e67c4'
export const ID_NAMING_FORMAS = 'df465a7d-7873-43c2-abbc-5578f114003a'
// Los estados (abierto, lleno, roto…) venidos de R12 1.1 y las funciones de R12 1.2
export const ID_NAMING_ESTADOS = 'b2d4f6a8-3c5e-4d7f-9b1c-2e4a6b8d0f32'
export const ID_NAMING_FUNCIONES = 'c3e5a7b9-4d6f-4e8a-8c2d-3f5b7c9e1a43'
export const ID_NAMING_EMOCIONES = '14c526a8-fb34-4072-8c1e-6f228f98d2c4'

// Consignas de la tableta según el programa (las de objetos, por defecto; las emociones, como los
// estados: «Mira, está contento», «¿Cómo está?»)
export type TipoConsigna = 'objeto' | 'accion' | 'color' | 'forma' | 'estado' | 'funcion'
const TIPO: Record<string, TipoConsigna> = {
  [ID_NAMING_ACCIONES]: 'accion',
  [ID_NAMING_COLORES]: 'color',
  [ID_NAMING_FORMAS]: 'forma',
  [ID_NAMING_ESTADOS]: 'estado',
  [ID_NAMING_FUNCIONES]: 'funcion',
  [ID_NAMING_EMOCIONES]: 'estado',
}
export const tipoConsigna = (baseId: string | null | undefined): TipoConsigna => (baseId ? TIPO[baseId] : undefined) ?? 'objeto'

// La pregunta propia de la categoría para el hablante («¿Qué deporte es?», «¿Quién es?»…), guardada
// en las consignas del programa; null si no tiene
export function preguntaNaming(consignas: Json | null | undefined): string | null {
  if (!consignas || typeof consignas !== 'object' || Array.isArray(consignas)) return null
  const pasos = (consignas as Record<string, Json>).pasos
  if (!pasos || typeof pasos !== 'object' || Array.isArray(pasos)) return null
  const p = (pasos as Record<string, Json>)['test_mutuo:B→A']
  return typeof p === 'string' && p.trim() ? p.trim() : null
}
