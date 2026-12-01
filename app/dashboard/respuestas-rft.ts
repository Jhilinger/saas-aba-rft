// Cómo responde el alumno en un programa RFT. Por defecto elige un estímulo
// entre comparaciones; algunos programas piden en cambio una de varias
// opciones fijas (sí/no, igual/diferente/no se sabe…), ejecutar una acción o
// una respuesta abierta. Se configura en el programa y puede cambiar por fase.

import type { Json } from '@/database.types'

export const TIPOS_RESPUESTA = ['seleccion', 'opciones', 'ejecucion', 'abierta', 'orden', 'escritura', 'copia', 'componer', 'juego'] as const
export type TipoRespuesta = (typeof TIPOS_RESPUESTA)[number]

export const NOMBRE_TIPO_RESPUESTA: Record<TipoRespuesta, string> = {
  seleccion: 'Selección de estímulo',
  opciones: 'Opciones fijas',
  ejecucion: 'Ejecución (lo hace o no)',
  abierta: 'Respuesta abierta',
  // Toca los miembros de la clase en orden (p. ej. las acciones en el orden en que ocurren);
  // la respuesta esperada es la lista en orden, separada por comas
  orden: 'Ordenar (tocar en orden)',
  // Escribe el destino al dictado (en la tableta, sobre la pauta; con material, en papel)
  escritura: 'Escribir al dictado',
  // Copia el modelo que tiene a la vista (en la tableta, sobre la pauta; con material, en papel)
  copia: 'Copiar el modelo',
  // Componer con fichas: opciones «silabas» o «letras» y, si se copia con el modelo a la vista, «modelo»
  componer: 'Componer con fichas',
  // Juego de la tableta según la señal (funciones discriminativas): lo que hay que hacer va en cada clase
  juego: 'Juego en la tableta',
}

export type ConfigRespuesta = { tipo: TipoRespuesta; opciones: string[] }

export function esTipoRespuesta(valor: unknown): valor is TipoRespuesta {
  return typeof valor === 'string' && (TIPOS_RESPUESTA as readonly string[]).includes(valor)
}

// Texto "Sí, No" → ["Sí", "No"] (sin vacíos ni repetidos)
export function parsearOpciones(texto: string): string[] {
  return [...new Set(texto.split(',').map((o) => o.trim()).filter(Boolean))]
}

// Lee respuesta_por_fase (jsonb) descartando lo que no tenga forma válida
export function leerRespuestaPorFase(valor: Json | null | undefined): Record<string, ConfigRespuesta> {
  const resultado: Record<string, ConfigRespuesta> = {}
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return resultado
  for (const [fase, config] of Object.entries(valor)) {
    if (!config || typeof config !== 'object' || Array.isArray(config)) continue
    const { tipo, opciones } = config as { tipo?: unknown; opciones?: unknown }
    if (!esTipoRespuesta(tipo)) continue
    resultado[fase] = {
      tipo,
      opciones: Array.isArray(opciones) ? opciones.filter((o): o is string => typeof o === 'string') : [],
    }
  }
  return resultado
}

// Configuración que se aplica en una fase: la de la combinación («entrenamiento:B→C»,
// p. ej. copiar dentro de un entrenamiento en el que A → B se elige), la de la
// fase o la general
export function configRespuesta(
  programa: { tipo_respuesta: string; opciones_respuesta: string[] | null; respuesta_por_fase: Json | null },
  fase: string,
  origen?: string,
  destino?: string
): ConfigRespuesta {
  const porFase = leerRespuestaPorFase(programa.respuesta_por_fase)
  if (origen && destino && porFase[`${fase}:${origen}→${destino}`]) return porFase[`${fase}:${origen}→${destino}`]
  if (porFase[fase]) return porFase[fase]
  return {
    tipo: esTipoRespuesta(programa.tipo_respuesta) ? programa.tipo_respuesta : 'seleccion',
    opciones: programa.opciones_respuesta ?? [],
  }
}

// Clave de las respuestas esperadas de una clase: "A→C"
export function claveCombinacion(origen: string, destino: string) {
  return `${origen}→${destino}`
}

export function leerRespuestasEsperadas(valor: Json | null | undefined): Record<string, string> {
  const resultado: Record<string, string> = {}
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return resultado
  for (const [clave, respuesta] of Object.entries(valor)) {
    if (typeof respuesta === 'string' && respuesta.trim()) resultado[clave] = respuesta
  }
  return resultado
}

// Opciones propias de una clase en una fase y combinación («test_combinatorio:D→E»), o null
export function opcionesDeClase(valor: Json | null | undefined, fase: string, origen: string, destino: string): string[] | null {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return null
  const lista = (valor as Record<string, unknown>)[`${fase}:${claveCombinacion(origen, destino)}`]
  return Array.isArray(lista) && lista.length ? lista.filter((o): o is string => typeof o === 'string') : null
}

// Respuesta esperada de una clase en una fase: la propia de la fase
// («transformacion_funciones:A→B») si la hay, si no la de la combinación («A→B»).
// Hace falta cuando dos fases usan la misma combinación con respuestas distintas
// (p. ej. test mutuo «Diferente» y transformación «No»)
export function respuestaEsperada(valor: Json | null | undefined, fase: string, origen: string, destino: string): string | null {
  const r = leerRespuestasEsperadas(valor)
  return r[`${fase}:${claveCombinacion(origen, destino)}`] ?? r[claveCombinacion(origen, destino)] ?? null
}

// El programa usa en alguna fase una respuesta que no es elegir un estímulo
// (solo entonces tienen sentido las respuestas esperadas por clase)
export function usaRespuestasSinSeleccion(programa: {
  tipo_respuesta: string
  respuesta_por_fase: Json | null
}): boolean {
  if (programa.tipo_respuesta !== 'seleccion') return true
  return Object.values(leerRespuestaPorFase(programa.respuesta_por_fase)).some((c) => c.tipo !== 'seleccion')
}

// Validación en el servidor de las respuestas esperadas de una clase
export function validarRespuestasEsperadas(valor: unknown): Record<string, string> | null {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return null
  const resultado: Record<string, string> = {}
  for (const [clave, respuesta] of Object.entries(valor)) {
    if (!/^[A-E]→[A-E]$/.test(clave) || typeof respuesta !== 'string') return null
    const limpia = respuesta.trim().slice(0, 200)
    if (limpia) resultado[clave] = limpia
  }
  return resultado
}

// Varias preguntas para una misma clase y combinación (opciones_por_fase.variantes:
// { "fase:O→D": [{ p: pregunta, r: respuesta }] }): cada vez que la clase sale en
// el bloque se usa la siguiente (p. ej. las funciones de la ficha del conocido)
export type Variante = { p: string; r: string }
export function variantesDeClase(valor: Json | null | undefined, fase: string, origen: string, destino: string): Variante[] {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) return []
  const todas = (valor as Record<string, unknown>).variantes
  if (!todas || typeof todas !== 'object' || Array.isArray(todas)) return []
  const lista = (todas as Record<string, unknown>)[`${fase}:${claveCombinacion(origen, destino)}`]
  if (!Array.isArray(lista)) return []
  return lista.flatMap((v) => {
    if (!v || typeof v !== 'object') return []
    const { p, r } = v as { p?: unknown; r?: unknown }
    return typeof p === 'string' && typeof r === 'string' ? [{ p, r }] : []
  })
}

// La muestra se ve también en la transformación (opciones_por_fase.muestra_visible):
// la pregunta es sobre el estímulo que se muestra («¿Se come esto?»)
export function muestraVisible(valor: Json | null | undefined): boolean {
  return !!valor && typeof valor === 'object' && !Array.isArray(valor) && (valor as Record<string, unknown>).muestra_visible === true
}
