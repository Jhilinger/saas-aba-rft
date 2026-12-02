import type { createClient } from '@/utils/supabase/server'
import { leerSecuencia } from './secuencia-rft'
import { estadoClave, nombreSet } from './clave-generada'

type Supabase = Awaited<ReturnType<typeof createClient>>

// Categorías del banco con objetos reconocibles para igualar (sin escenas, acciones,
// emociones ni láminas de otros programas)
const CATEGORIAS = [
  'objetos', 'alimentos', 'animales-de-granja', 'animales-salvajes', 'animales-marinos', 'vehiculos', 'muebles',
  'utensilios-de-cocina', 'prendas-de-vestir', 'instrumentos-musicales', 'material-escolar', 'herramientas', 'plantas', 'electrodomesticos',
]

// El programa genera sus sets de abstracción si su secuencia tiene pasos para «Clave * …»
export function usaClaveGenerada(secuencia: unknown) {
  return leerSecuencia(secuencia as never).some((p) => p.grupo?.startsWith('Clave *'))
}

function barajar<T>(lista: T[]): T[] {
  const copia = [...lista]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}

// Deja preparado el set de la clave que toca (lo crea si hace falta). Se llama al abrir
// el programa y la toma de datos: así, tras cada bloque, el siguiente ya está listo.
export async function asegurarSetClave(supabase: Supabase, programaAlumnoId: string) {
  const { data: programa } = await supabase.from('programas_alumno').select('id, secuencia_rft, programas_base(tipo_relacion)').eq('id', programaAlumnoId).maybeSingle()
  if (!programa || !usaClaveGenerada(programa.secuencia_rft)) return
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('id, grupo, estimulos_rft(concepto_imagen)').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento').eq('programa_alumno_id', programaAlumnoId),
  ])
  const estado = estadoClave((clases ?? []).map((c) => c.grupo), dominio ?? [])
  if (!estado.crear) return

  let conceptos: string[]
  // Nombres del banco (con tildes)
  const { data: nombresBanco } = await supabase.from('biblioteca_imagenes').select('concepto, nombre').eq('uso', 'entrenamiento').is('clinica_id', null)
  const nombres = new Map((nombresBanco ?? []).map((b) => [b.concepto, b.nombre]))
  if (estado.crear.mismasImagenesDe) {
    const de = estado.crear.mismasImagenesDe
    conceptos = (clases ?? []).filter((c) => c.grupo === de).flatMap((c) => c.estimulos_rft.map((e) => e.concepto_imagen).filter((x): x is string => !!x))
  } else {
    // Imágenes nuevas: ninguna de las ya usadas en el programa, de categorías distintas
    const usados = new Set((clases ?? []).flatMap((c) => c.estimulos_rft.map((e) => e.concepto_imagen).filter(Boolean)))
    const { data: banco } = await supabase.from('biblioteca_imagenes').select('concepto').eq('uso', 'entrenamiento').is('clinica_id', null)
    const disponibles = [...new Set((banco ?? []).map((b) => b.concepto))].filter((c) => CATEGORIAS.includes(c.split('/')[0]) && !usados.has(c))
    const elegidos: string[] = []
    const categorias = new Set<string>()
    for (const c of barajar(disponibles)) {
      if (categorias.has(c.split('/')[0])) continue
      elegidos.push(c)
      categorias.add(c.split('/')[0])
      if (elegidos.length === 3) break
    }
    conceptos = elegidos
  }
  if (conceptos.length < 3) return

  const grupo = nombreSet(estado.siguienteN, estado.crear.rol)
  for (const [i, concepto] of conceptos.entries()) {
    const { data: clase, error } = await supabase
      .from('clases_rft')
      .insert({
        programa_alumno_id: programaAlumnoId,
        nombre: `Clase ${i + 1}`,
        grupo,
        tipo_relacion: programa.programas_base?.tipo_relacion ?? 'coordinacion',
        respuestas_esperadas: {},
        opciones_por_fase: {},
      })
      .select('id')
      .single()
    if (error || !clase) return
    const nombre = (nombres.get(concepto) ?? concepto.split('/').pop()!.replace(/-/g, ' ')).toLowerCase()
    await supabase.from('estimulos_rft').insert({
      clase_id: clase.id,
      etiqueta: `A${estado.siguienteN}.${i + 1}`,
      nombre: `Imagen de ${nombre}`,
      posicion: 'A',
      concepto_imagen: concepto,
    })
  }
}
