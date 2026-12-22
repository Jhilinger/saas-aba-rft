// Datos del gráfico del recorrido: todos los bloques del programa en orden, con su etapa,
// su tipo y los aciertos de cada clase. Funciones puras (los datos llegan ya cargados).

import { leerSet } from '../../clave-generada'
import { etapaRol, leerNaming } from '../../naming-generado'
import { leerVinculo } from '../../vinculo-generado'
import { leerRed } from '../../red-generada'
import { faseRol, leerOposicion } from '../../oposicion-generada'
import { faseEtapa, leerComparacion } from '../../comparacion-generada'
import { faseEtapaDistincion, leerDistincion } from '../../distincion-generada'
import { faseEtapaEspacial, leerEspacial } from '../../espaciales-generada'
import { faseEtapaTemporal, leerTemporal } from '../../temporales-generada'
import { faseEtapaCausal, leerCausal } from '../../causales-generada'
import { faseEtapaJer, leerJer } from '../../jerarquia-generada'
import { esGrupoSondasDeicticas, faseParte, leerDeictico } from '../../deicticos-generada'
import { esGrupoLenguaje, TIPOS_PREGUNTA } from '../../lenguaje-generado'
import { esGrupoFlex } from '../../flexibilidad-generada'
import { esGrupoComprension } from '../../comprension-generada'
import type { Textos } from '../../textos'
import { nombreGrupo } from '../../nombres-grupos'
import { esGrupoSet } from '../../naming-sets'

// Sets del Naming (usuario, 2026-12-22): la etapa es la fase del set, según el paso del bloque
const faseSetDe = (fase: string, origen: string) => (fase === 'generalizacion' ? 'generalizacion' : origen === 'B' ? 'expresivo' : 'receptivo')

export type TipoBloque = 'ensenanza' | 'test' | 'transformacion' | 'valoracion'

export type BloqueRecorrido = {
  fecha: string
  // Nombre interno del grupo (para comparar bloques) y el que ve el terapeuta
  clave: string
  grupo: string
  etapa: string
  fase: string
  origen: string
  destino: string
  tipo: TipoBloque
  aciertos: number
  total: number
  porcentaje: number
  // Solo en las valoraciones: si el niño respondió de forma consistente
  consistente: boolean | null
  // Ensayos acertados con ayuda y latencia media del bloque (antes, gráficos aparte)
  conAyuda: number
  latenciaMs: number | null
  clases: { clase: string; aciertos: number; total: number }[]
}

// Las etapas de los programas por marco; en los demás programas, cada grupo es su etapa
const ETAPAS: [RegExp, 'clave' | 'vinculo' | 'red'][] = [
  [/^Clave \d+ · /, 'clave'],
  [/^Vínculo \d+ · /, 'vinculo'],
  [/^Red \d+ · /, 'red'],
]
// En «Igualar Imágenes» (conFases), cada fase de la clave es su propia etapa
export const etapaDe = (grupo: string, conFases: boolean, t: Textos) => {
  const nm = leerNaming(grupo)
  if (nm) return t.programaMarco.etapasNaming[etapaRol(nm.rol)].nombre
  const op = leerOposicion(grupo)
  if (op) return t.oposicion.fases[faseRol(op.rol)].nombre
  const cp = leerComparacion(grupo)
  if (cp) return t.comparacion.fases[faseEtapa(cp.etapa)].nombre
  const ds = leerDistincion(grupo)
  if (ds) return t.distincion.fases[faseEtapaDistincion(ds.etapa)].nombre
  const es = leerEspacial(grupo)
  if (es) return t.espaciales.fases[faseEtapaEspacial(es.etapa)].nombre
  const tm = leerTemporal(grupo)
  if (tm) return t.temporales.fases[faseEtapaTemporal(tm.etapa)].nombre
  const cs = leerCausal(grupo)
  if (cs) return t.causales.fases[faseEtapaCausal(cs.etapa)].nombre
  if (esGrupoLenguaje(grupo)) return t.lenguaje.fase
  if (esGrupoFlex(grupo)) return t.flexibilidad.titulo
  if (esGrupoComprension(grupo)) return t.comprension.titulo
  if (esGrupoSondasDeicticas(grupo)) return t.deicticos.sondas.titulo
  const dc = leerDeictico(grupo)
  if (dc) return (faseParte(dc.parte) === 1 ? t.deicticos.fases.perspectiva : t.deicticos.fases.lugar).nombre
  const jr = leerJer(grupo)
  if (jr) return t.jerarquia.fases[faseEtapaJer(jr.etapa)].nombre
  const set = leerSet(grupo)
  if (set && (conFases || set.etapa !== 'identidad')) return t.programaMarco.fasesIgualar[set.etapa]
  const etapa = ETAPAS.find(([re]) => re.test(grupo))?.[1]
  return etapa ? t.programaMarco.etapas[etapa].nombre : grupo
}

const esValoracion = (grupo: string, fase: string, o: string, d: string) =>
  (leerVinculo(grupo)?.rol === 'nuevo' || leerRed(grupo)?.rol === 'nueva') && fase === 'entrenamiento' && o === 'A' && d === 'A'

type Bloque = {
  fecha: string
  grupo: string | null
  fase: string
  posicion_origen: string | null
  posicion_destino: string | null
  aciertos: number
  total_ensayos: number
  latencia_media_ms: number | null
  ensayos_rft_detalle: { clase_id: string | null; correcto: boolean; tipo_ensayo: string | null; ayuda: string | null; generado?: unknown }[]
}
type Clase = { id: string; nombre: string; estimulos_rft: { posicion: string | null; nombre: string }[] }
type Dominio = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean | null; via_entrenamiento: boolean | null }

// Nombre de una clase para el terapeuta: el de su primer miembro (el conocido)
function nombreClase(c: Clase | undefined) {
  if (!c) return 'Clase'
  const a = c.estimulos_rft.find((e) => e.posicion === 'A')?.nombre ?? c.nombre
  // Sin comillas (en el Naming, el miembro A es la palabra dicha: «"pelota"»)
  const n = a.replace(/^Imagen de /, '').replace(/^["«“]+|["»”]+$/g, '')
  return n.charAt(0).toUpperCase() + n.slice(1)
}

export function construirRecorrido(bloques: Bloque[], clases: Clase[], dominio: Dominio[], conFases: boolean, t: Textos): BloqueRecorrido[] {
  const porId = new Map(clases.map((c) => [c.id, c]))
  return [...bloques]
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
    .map((b) => {
      const grupo = b.grupo ?? ''
      const origen = b.posicion_origen ?? ''
      const destino = b.posicion_destino ?? ''
      const valoracion = esValoracion(grupo, b.fase, origen, destino)
      const fila = valoracion
        ? dominio.find((d) => d.grupo === grupo && d.fase === 'entrenamiento' && d.posicion_origen === 'A' && d.posicion_destino === 'A')
        : undefined
      const tipo: TipoBloque = valoracion ? 'valoracion' : b.fase === 'entrenamiento' ? 'ensenanza' : b.fase === 'transformacion_funciones' ? 'transformacion' : 'test'
      // Aciertos por clase, solo de los ensayos que cuentan
      const porClase = new Map<string, { aciertos: number; total: number }>()
      let conAyuda = 0
      for (const d of b.ensayos_rft_detalle) {
        if (d.tipo_ensayo && d.tipo_ensayo !== 'principal') continue
        if (d.correcto && d.ayuda && d.ayuda !== 'independiente') conAyuda++
        if (!d.clase_id) continue
        const x = porClase.get(d.clase_id) ?? { aciertos: 0, total: 0 }
        x.total++
        if (d.correcto) x.aciertos++
        porClase.set(d.clase_id, x)
      }
      return {
        fecha: b.fecha,
        clave: grupo,
        grupo: nombreGrupo(grupo, t),
        etapa: esGrupoSet(grupo) ? t.setsNaming.fases[faseSetDe(b.fase, origen)] : etapaDe(grupo, conFases, t),
        fase: b.fase,
        origen,
        destino,
        tipo,
        aciertos: b.aciertos,
        total: b.total_ensayos,
        porcentaje: Math.round((b.aciertos / Math.max(b.total_ensayos, 1)) * 100),
        consistente: valoracion ? !!fila?.dominado : null,
        conAyuda,
        latenciaMs: b.latencia_media_ms,
        // «Generalizar al lenguaje»: aciertos por tipo de pregunta (dicen dónde falla)
        clases: esGrupoLenguaje(grupo)
          ? porTipoLenguaje(b.ensayos_rft_detalle, t)
          : [...porClase].map(([id, x]) => ({ clase: nombreClase(porId.get(id)), ...x })).sort((a, c) => a.clase.localeCompare(c.clase, 'es')),
      }
    })
}

// Aciertos de un bloque de lenguaje por tipo de pregunta, en orden fijo
export function porTipoLenguaje(detalle: { correcto: boolean; generado?: unknown }[], t: Textos) {
  return TIPOS_PREGUNTA.flatMap((tipo) => {
    const de = detalle.filter((d) => ((d.generado ?? {}) as { tipo?: string }).tipo === tipo)
    return de.length ? [{ clase: t.lenguaje.tipos[tipo], aciertos: de.filter((d) => d.correcto).length, total: de.length }] : []
  })
}

// Cómo se nombra el paso de un bloque (en el recuadro, la tabla y el CSV)
export function nombrePaso(b: BloqueRecorrido, t: Textos) {
  const P = t.recorrido.pasos
  if (esGrupoLenguaje(b.clave)) return b.tipo === 'ensenanza' ? t.lenguaje.pasoEnsenar : t.lenguaje.pasoTest
  // Sets del Naming: Receptivo, Expresivo o la prueba de generalización (primero expresivo)
  if (esGrupoSet(b.clave)) {
    const F = t.setsNaming.fases
    const fase = faseSetDe(b.fase, b.origen)
    return fase === 'generalizacion' ? `${F.generalizacion} · ${(b.origen === 'B' ? F.expresivo : F.receptivo).toLowerCase()}` : F[fase]
  }
  const dir = `${b.origen}–${b.destino}`
  if (b.tipo === 'valoracion') return P.valoracion
  if (b.tipo === 'ensenanza') return P.ensenar(dir)
  if (b.tipo === 'transformacion') return P.transformacion
  return `${P.fases[b.fase] ?? P.test} ${dir}`
}

export function resultado(b: BloqueRecorrido, criterio: number, t: Textos) {
  const R = t.recorrido.resultado
  if (b.tipo === 'valoracion') return b.consistente ? R.consistente : R.noConsistente
  const base = R.aciertos(b.aciertos, b.total, b.porcentaje)
  return b.tipo === 'ensenanza' ? base : `${base} · ${b.porcentaje >= criterio ? R.superado : R.noSuperado}`
}

// Latencia en segundos, con una cifra decimal
export const segundos = (ms: number | null) => (ms === null ? '' : (ms / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1, minimumFractionDigits: 1 }))

export const fechaCorta = (f: string) => {
  const d = new Date(f)
  return `${d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit' })} ${d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`
}

// Tabla para descargar (CSV con «;», que Excel en español abre en columnas)
export function recorridoCsv(bloques: BloqueRecorrido[], criterio: number, t: Textos) {
  const celda = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
  const filas = [
    (['bloque', 'fecha', 'etapa', 'grupo', 'paso', 'aciertos', 'ensayos', 'porcentaje', 'conAyuda', 'latencia', 'resultado', 'porClase'] as const).map((k) => t.recorrido.columnas[k]),
    ...bloques.map((b, i) => [
      i + 1,
      fechaCorta(b.fecha),
      b.etapa,
      b.grupo,
      nombrePaso(b, t),
      b.tipo === 'valoracion' ? '' : b.aciertos,
      b.tipo === 'valoracion' ? '' : b.total,
      b.tipo === 'valoracion' ? '' : b.porcentaje,
      b.tipo === 'valoracion' ? '' : b.conAyuda,
      segundos(b.latenciaMs),
      resultado(b, criterio, t),
      b.tipo === 'valoracion' ? '' : b.clases.map((c) => `${c.clase} ${c.aciertos}/${c.total}`).join(' · '),
    ]),
  ]
  return '﻿' + filas.map((f) => f.map(celda).join(';')).join('\r\n')
}
