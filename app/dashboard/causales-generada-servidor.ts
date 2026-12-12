import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { ETAPA_OPCIONAL_CAUSAL, conSimbolosCausal, estadoCausales, nombreCausal, usaCausalesGenerada, type EtapaCausal, type TipoSetCausal } from './causales-generada'
import { elegirSimbolos } from './simbolos-arbitrarios'

type Supabase = Awaited<ReturnType<typeof createClient>>
type Estimulo = { etiqueta: string; posicion: string; nombre: string; pantalla?: Json | null }

const POSICIONES = ['A', 'B', 'C', 'D', 'E'] as const

async function cargar(supabase: Supabase, programaAlumnoId: string) {
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('id, grupo, estimulos_rft(etiqueta, posicion, nombre, pantalla)').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta').eq('programa_alumno_id', programaAlumnoId),
  ])
  return { clases: clases ?? [], dominio: dominio ?? [] }
}

// Crea un set: en la clave, solo las posiciones A y B (las imágenes las elige la tableta; sin
// ellas el test no contaría para el dominio); con símbolos, cinco (A–E) en una clase
async function crearSet(
  supabase: Supabase,
  programaAlumnoId: string,
  clases: Awaited<ReturnType<typeof cargar>>['clases'],
  n: number,
  etapa: EtapaCausal,
  tipo: TipoSetCausal,
  mismosDe?: string
): Promise<boolean> {
  const grupo = nombreCausal(n, etapa, tipo)
  let estimulos: Estimulo[]
  const origen = mismosDe ? clases.find((c) => c.grupo === mismosDe) : null
  if (origen) {
    estimulos = origen.estimulos_rft.map((e) => ({ etiqueta: e.etiqueta.replace(/^([A-E])\d+/, `$1${n}`), posicion: e.posicion ?? 'A', nombre: e.nombre, pantalla: e.pantalla as Json }))
  } else if (conSimbolosCausal(etapa)) {
    const usados = new Set(clases.flatMap((c) => c.estimulos_rft.map((e) => (e.pantalla as { sim?: string } | null)?.sim).filter((x): x is string => !!x)))
    const sims = elegirSimbolos(usados, 5) ?? elegirSimbolos(new Set(), 5)
    if (!sims) return false
    estimulos = sims.map((s, k) => ({ etiqueta: `${POSICIONES[k]}${n}`, posicion: POSICIONES[k], nombre: `Símbolo ${s}`, pantalla: { sim: s } }))
  } else {
    estimulos = ['A', 'B'].map((p) => ({ etiqueta: `${p}${n}`, posicion: p, nombre: `Imágenes (${tipo === 'probar' ? 'nuevas' : 'de enseñanza'})` }))
  }
  const { data: clase, error } = await supabase
    .from('clases_rft')
    .insert({ programa_alumno_id: programaAlumnoId, nombre: 'Clase 1', grupo, tipo_relacion: 'causal', respuestas_esperadas: {}, opciones_por_fase: {} })
    .select('id')
    .single()
  if (error || !clase) return false
  const { error: e2 } = await supabase.from('estimulos_rft').insert(estimulos.map((e) => ({ clase_id: clase.id, etiqueta: e.etiqueta, nombre: e.nombre, posicion: e.posicion, pantalla: e.pantalla ?? null })))
  return !e2
}

// Deja preparado el set de Causales que toca (lo crea si hace falta)
export async function asegurarCausales(supabase: Supabase, programaAlumnoId: string): Promise<boolean> {
  const { data: programa } = await supabase.from('programas_alumno').select('id, secuencia_rft').eq('id', programaAlumnoId).maybeSingle()
  if (!programa || !usaCausalesGenerada(programa.secuencia_rft)) return false
  const { clases, dominio } = await cargar(supabase, programaAlumnoId)
  const estado = estadoCausales(clases.map((c) => c.grupo), dominio)
  if (!estado.crear) return false
  return crearSet(supabase, programaAlumnoId, clases, estado.siguienteN, estado.crear.etapa, estado.crear.tipo, estado.crear.mismosDe)
}

// Terminadas las etapas obligatorias, el terapeuta puede empezar dos causas y negación (opcional)
export async function empezarDosCausas(supabase: Supabase, programaAlumnoId: string): Promise<{ error?: string }> {
  const { clases, dominio } = await cargar(supabase, programaAlumnoId)
  const estado = estadoCausales(clases.map((c) => c.grupo), dominio)
  if (!estado.puedeDos) return { error: 'La etapa de dos causas no está disponible' }
  return (await crearSet(supabase, programaAlumnoId, clases, estado.siguienteN, ETAPA_OPCIONAL_CAUSAL, 'enseñar')) ? {} : { error: 'No se ha podido preparar la etapa de dos causas' }
}
