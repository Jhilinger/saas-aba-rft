import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { cargarImagenes } from './imagenes-estimulo'
import type { ImagenesBanco } from './tomar-datos/rft/[programaId]/pantalla-tablet'
import { GRUPO_PROPIOS } from './naming-generado'
import { clasesOcultas, objetosApp, objetosCentro, palabraDe, type ObjetoNaming } from './naming-generado-servidor'
import { estadoSet, leerOpciones, leerSet, versionesDe, type FaseSet } from './naming-sets'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Un ítem del banco del programa para crear sets. «clave»: de dónde sale, para crearlo
// (app:<clase base>, centro:<fila del banco del centro>, alumno:<clase propia del alumno>)
export type OrigenItem = 'app' | 'centro' | 'alumno'
export type EstadoItem = 'libre' | 'enCurso' | 'aprendido' | 'conocido'
export type ItemBanco = {
  clave: string
  origen: OrigenItem
  palabra: string
  nombreA: string
  nombreB: string
  concepto_imagen: string | null
  pantalla: Json | null
  versiones: number
  // URL de cada versión (1–4) para las miniaturas
  urls: Record<string, string>
  estado: EstadoItem
  // Del centro: quien lo subió (lo puede editar y quitar él o quien diseña)
  autor?: string | null
}
// Imagen de la app que el centro ha ocultado (quien diseña la puede volver a mostrar)
export type ItemOculto = { claseBaseId: string; palabra: string; url: string | null; pantalla: Json | null }

export type ItemSet = { claseId: string; palabra: string; idA: string; idB: string; concepto_imagen: string | null; pantalla: Json | null }
export type SetNaming = {
  grupo: string
  n: number
  items: ItemSet[]
  fase: FaseSet | null
  hechas: FaseSet[]
  generalizacionFallada: boolean
  // % del último bloque de la fase en curso (null si aún no hay)
  ultimo: number | null
  creado: string | null
  // Fotos en pantalla en «Toca…»
  opciones: number
}

type ClaseCopia = {
  id: string
  grupo: string
  nombre: string
  created_at?: string | null
  generado?: Json | null
  estimulos_rft: { id: string; posicion: string | null; nombre: string; concepto_imagen: string | null; pantalla: Json | null }[]
}
type DominioFila = { grupo: string; fase: string; posicion_origen: string; posicion_destino: string; dominado: boolean; forma_respuesta: string | null }

const itemDeClase = (c: ClaseCopia): ItemSet | null => {
  const a = c.estimulos_rft.find((e) => e.posicion === 'A')
  const b = c.estimulos_rft.find((e) => e.posicion === 'B')
  return a && b ? { claseId: c.id, palabra: palabraDe(a.nombre), idA: a.id, idB: b.id, concepto_imagen: b.concepto_imagen, pantalla: b.pantalla } : null
}

async function clasesYDominio(supabase: Supabase, programaAlumnoId: string) {
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('id, grupo, nombre, created_at, generado, estimulos_rft(id, posicion, nombre, concepto_imagen, pantalla)').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado, forma_respuesta').eq('programa_alumno_id', programaAlumnoId),
  ])
  return { clases: (clases ?? []) as ClaseCopia[], dominio: (dominio ?? []) as DominioFila[] }
}

// Sets del programa, del más reciente al más antiguo
export async function setsDelPrograma(supabase: Supabase, programaAlumnoId: string): Promise<SetNaming[]> {
  const { clases, dominio } = await clasesYDominio(supabase, programaAlumnoId)
  return armarSets(supabase, programaAlumnoId, clases, dominio)
}

async function armarSets(supabase: Supabase, programaAlumnoId: string, clases: ClaseCopia[], dominio: DominioFila[]): Promise<SetNaming[]> {
  const grupos = [...new Set(clases.map((c) => c.grupo))].filter((g) => leerSet(g) !== null)
  if (!grupos.length) return []
  const { data: bloques } = await supabase
    .from('bloques_ensayo_rft')
    .select('grupo, fase, forma_respuesta, porcentaje, fecha')
    .eq('programa_alumno_id', programaAlumnoId)
    .in('grupo', grupos)
    .order('fecha', { ascending: false })
  return grupos
    .map((grupo) => {
      const delSet = clases.filter((c) => c.grupo === grupo)
      const items = delSet
        .sort((x, y) => x.nombre.localeCompare(y.nombre, 'es', { numeric: true }))
        .map(itemDeClase)
        .filter((x): x is ItemSet => !!x)
      const e = estadoSet(grupo, dominio)
      // Último bloque de la fase en curso (en la generalización, el de cualquiera de las dos)
      const ultimo = e.fase
        ? (bloques ?? []).find(
            (b) => b.grupo === grupo && (e.fase === 'generalizacion' ? b.fase === 'generalizacion' : b.fase === 'entrenamiento' && (b.forma_respuesta ?? 'oyente') === (e.fase === 'receptivo' ? 'oyente' : 'hablante'))
          )
        : null
      const creado = delSet.map((c) => c.created_at ?? '').sort()[0] || null
      return { grupo, n: leerSet(grupo)!, items, ...e, ultimo: ultimo ? Math.round(Number(ultimo.porcentaje ?? 0)) : null, creado, opciones: leerOpciones(delSet[0]?.generado, items.length) }
    })
    .sort((a, b) => b.n - a.n)
}

// Banco del programa para crear un set: los del alumno, los del centro y los de la app que el
// centro no ha ocultado; cada nombre una sola vez. Con su estado en el programa
export async function bancoSet(supabase: Supabase, programaAlumnoId: string): Promise<{ items: ItemBanco[]; sets: SetNaming[]; programaBaseId: string | null; ocultas: ItemOculto[] }> {
  const { data: programa } = await supabase.from('programas_alumno').select('programa_base_id, naming_conocidos').eq('id', programaAlumnoId).maybeSingle()
  if (!programa) return { items: [], sets: [], programaBaseId: null, ocultas: [] }
  const baseId = programa.programa_base_id
  const [{ clases, dominio }, app, centro, ocultos] = await Promise.all([
    clasesYDominio(supabase, programaAlumnoId),
    objetosApp(supabase, baseId),
    baseId ? objetosCentro(supabase, baseId) : Promise.resolve([]),
    baseId ? clasesOcultas(supabase, baseId) : Promise.resolve(new Set<string>()),
  ])
  const sets = await armarSets(supabase, programaAlumnoId, clases, dominio)
  const delAlumno = clases
    .filter((c) => c.grupo === GRUPO_PROPIOS)
    .flatMap((c) => {
      const i = itemDeClase(c)
      return i ? [{ ...i, clave: `alumno:${c.id}`, origen: 'alumno' as const }] : []
    })
  const candidatos: (Pick<ObjetoNaming, 'palabra' | 'concepto_imagen' | 'pantalla'> & { clave: string; origen: OrigenItem; nombreA?: string; nombreB?: string; autor?: string | null })[] = [
    ...delAlumno.map((o) => ({ ...o, nombreA: `"${o.palabra}"`, nombreB: o.palabra })),
    ...centro.map((o) => ({ ...o, clave: `centro:${o.id}`, origen: 'centro' as const })),
    ...app.filter((o) => !o.claseBaseId || !ocultos.has(o.claseBaseId)).map((o) => ({ ...o, clave: `app:${o.claseBaseId}`, origen: 'app' as const })),
  ]
  const ocultasApp = app.filter((o) => o.claseBaseId && ocultos.has(o.claseBaseId))
  const imagenes = await cargarImagenes(supabase, [...candidatos, ...ocultasApp].map((o) => o.concepto_imagen))

  const aprendidas = new Set(sets.filter((s) => s.fase === null).flatMap((s) => s.items.map((i) => i.palabra.toLowerCase())))
  const enCurso = new Set(sets.filter((s) => s.fase !== null).flatMap((s) => s.items.map((i) => i.palabra.toLowerCase())))
  const conocidas = new Set((programa.naming_conocidos ?? []).map((p) => p.toLowerCase()))
  const vistos = new Set<string>()
  const items: ItemBanco[] = []
  for (const o of candidatos) {
    const clave = o.palabra.toLowerCase()
    if (vistos.has(clave) || (!o.concepto_imagen && !o.pantalla)) continue
    vistos.add(clave)
    items.push({
      clave: o.clave,
      origen: o.origen,
      palabra: o.palabra,
      nombreA: o.nombreA ?? `"${o.palabra}"`,
      nombreB: o.nombreB ?? o.palabra,
      concepto_imagen: o.concepto_imagen,
      pantalla: o.pantalla,
      versiones: versionesDe(o.concepto_imagen ? imagenes[o.concepto_imagen] : undefined, !o.concepto_imagen && !!o.pantalla),
      urls: (o.concepto_imagen && imagenes[o.concepto_imagen]) || {},
      estado: aprendidas.has(clave) ? 'aprendido' : enCurso.has(clave) ? 'enCurso' : conocidas.has(clave) ? 'conocido' : 'libre',
      ...(o.origen === 'centro' ? { autor: o.autor ?? null } : {}),
    })
  }
  const ocultas: ItemOculto[] = ocultasApp.map((o) => ({
    claseBaseId: o.claseBaseId!,
    palabra: o.palabra,
    url: o.concepto_imagen ? (imagenes[o.concepto_imagen]?.['1'] ?? Object.values(imagenes[o.concepto_imagen] ?? {})[0] ?? null) : null,
    pantalla: o.pantalla,
  }))
  return { items, sets, programaBaseId: baseId, ocultas }
}

// Imágenes de los sets (todas las versiones de cada ítem)
export async function imagenesSets(supabase: Supabase, sets: SetNaming[]): Promise<ImagenesBanco> {
  return cargarImagenes(supabase, sets.flatMap((s) => s.items.map((i) => i.concepto_imagen)))
}
