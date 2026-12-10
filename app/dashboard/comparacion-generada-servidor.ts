import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { CATEGORIAS_ENTRENAMIENTO, CATEGORIAS_GENERALIZACION } from './conceptos'
import { conMonedas, estadoComparacion, nombreComparacion, usaComparacionGenerada } from './comparacion-generada'
import { elegirSimbolos } from './simbolos-arbitrarios'
import { todasLasFilas } from './traducciones-servidor'

type Supabase = Awaited<ReturnType<typeof createClient>>

function barajar<T>(lista: T[]): T[] {
  const c = [...lista]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}

const POSICIONES = ['A', 'B', 'C', 'D', 'E'] as const

// Deja preparado el set de Comparación que toca (lo crea si hace falta). Un set es una
// clase: en la clave, tres objetos del banco (las imágenes se escalan, se repiten…); en las
// etapas de monedas, cinco símbolos (cada moneda lleva uno).
export async function asegurarComparacion(supabase: Supabase, programaAlumnoId: string): Promise<boolean> {
  const { data: programa } = await supabase.from('programas_alumno').select('id, secuencia_rft').eq('id', programaAlumnoId).maybeSingle()
  if (!programa || !usaComparacionGenerada(programa.secuencia_rft)) return false
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('id, grupo, estimulos_rft(posicion, nombre, concepto_imagen, pantalla)').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento, forma_respuesta').eq('programa_alumno_id', programaAlumnoId),
  ])
  const estado = estadoComparacion((clases ?? []).map((c) => c.grupo), dominio ?? [])
  if (!estado.crear) return false
  const { etapa, tipo, mismosDe } = estado.crear
  const grupo = nombreComparacion(estado.siguienteN, etapa, tipo)

  type Estimulo = { posicion: string; nombre: string; concepto_imagen?: string | null; pantalla?: Json | null }
  let estimulos: Estimulo[] = []
  const origen = mismosDe ? (clases ?? []).find((c) => c.grupo === mismosDe) : null
  if (origen) {
    estimulos = origen.estimulos_rft.map((e) => ({ posicion: e.posicion ?? 'A', nombre: e.nombre, concepto_imagen: e.concepto_imagen, pantalla: e.pantalla as Json }))
  } else if (conMonedas(etapa)) {
    const usados = new Set((clases ?? []).flatMap((c) => c.estimulos_rft.map((e) => (e.pantalla as { sim?: string } | null)?.sim).filter((x): x is string => !!x)))
    const sims = elegirSimbolos(usados, 5) ?? elegirSimbolos(new Set(), 5)
    if (!sims) return false
    estimulos = sims.map((s, i) => ({ posicion: POSICIONES[i], nombre: `Moneda ${s}`, pantalla: { sim: s } }))
  } else {
    // Clave: tres objetos de categorías distintas; las pruebas, de categorías no enseñadas
    const categorias = tipo === 'probar' ? CATEGORIAS_GENERALIZACION : CATEGORIAS_ENTRENAMIENTO
    const banco = await todasLasFilas((d, h) =>
      supabase
        .from('biblioteca_imagenes')
        .select('concepto, nombre')
        .is('clinica_id', null)
        .eq('ejemplar', '1')
        .or(categorias.map((c) => `concepto.like.${c}/%`).join(','))
        .order('concepto')
        .range(d, h)
    )
    const usados = new Set((clases ?? []).flatMap((c) => c.estimulos_rft.map((e) => e.concepto_imagen).filter(Boolean)))
    const elegidos: { concepto: string; nombre: string }[] = []
    for (const b of barajar(banco.filter((b) => !usados.has(b.concepto)))) {
      if (elegidos.some((e) => e.concepto.split('/')[0] === b.concepto.split('/')[0])) continue
      elegidos.push(b)
      if (elegidos.length === 3) break
    }
    if (elegidos.length < 3) return false
    estimulos = elegidos.map((b, i) => ({ posicion: POSICIONES[i], nombre: b.nombre.charAt(0).toUpperCase() + b.nombre.slice(1), concepto_imagen: b.concepto }))
  }

  const { data: clase, error } = await supabase
    .from('clases_rft')
    .insert({ programa_alumno_id: programaAlumnoId, nombre: 'Clase 1', grupo, tipo_relacion: 'comparacion', respuestas_esperadas: {}, opciones_por_fase: {} })
    .select('id')
    .single()
  if (error || !clase) return false
  await supabase.from('estimulos_rft').insert(
    estimulos.map((e) => ({
      clase_id: clase.id,
      etiqueta: `${e.posicion}${estado.siguienteN}`,
      nombre: e.nombre,
      posicion: e.posicion,
      concepto_imagen: e.concepto_imagen ?? null,
      pantalla: e.pantalla ?? null,
    }))
  )
  return true
}
