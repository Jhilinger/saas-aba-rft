import type { createClient } from '@/utils/supabase/server'
import type { Json } from '@/database.types'
import { leerSecuencia } from './secuencia-rft'
import { estadoClave, etapasClave, nombreSet, type EtapaClave } from './clave-generada'
import type { Textos } from './textos'
import { idiomaClinica } from './textos/servidor'
import { textosDe } from './textos'
import { todasLasFilas, traducirFilas } from './traducciones-servidor'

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

// Figuras para las etapas de una dimensión (las mismas que en Distinción y Clasificación):
// formas y colores de enseñanza y, en los sets de prueba, otros nuevos
const FORMAS = { ensenar: ['circulo', 'cuadrado', 'triangulo', 'estrella', 'corazon', 'rombo'], probar: ['hexagono', 'pentagono', 'ovalo', 'cruz', 'semicirculo', 'rectangulo'] }
const COLORES = { ensenar: [0, 1, 2, 3], probar: [4, 5, 0, 1] }
const TAMANOS_DOS = [1, 0.5]
const TAMANOS_TRES = [1, 0.68, 0.4]
type Fig = { forma: string; color: number; tamano: number }

// Tres clases: A es la muestra y B la que comparte con ella SOLO la dimensión pedida. Cada
// B toma la forma (o el color) de la muestra de otra clase, así que una distractora siempre
// se parece a la muestra en otra propiedad: hay que atender a la pedida, no al parecido.
function figurasDimension(dimension: 'color' | 'forma' | 'tamaño', uso: 'ensenar' | 'probar'): { a: Fig; b: Fig }[] {
  const formas = barajar(FORMAS[uso]).slice(0, 3)
  const colores = barajar(COLORES[uso]).slice(0, 3)
  const tamanos = dimension === 'tamaño' ? barajar(TAMANOS_TRES) : [0, 1, 2].map(() => TAMANOS_DOS[Math.floor(Math.random() * 2)])
  const a: Fig[] = [0, 1, 2].map((i) => ({ forma: formas[i], color: colores[i], tamano: tamanos[i] }))
  const otraTalla = (x: number) => (TAMANOS_DOS.includes(x) ? TAMANOS_DOS.find((y) => y !== x)! : TAMANOS_DOS[0])
  return a.map((m, i) => {
    const vecina = a[(i + 2) % 3]
    const b: Fig =
      dimension === 'color'
        ? { forma: vecina.forma, color: m.color, tamano: otraTalla(m.tamano) }
        : dimension === 'forma'
          ? { forma: m.forma, color: vecina.color, tamano: otraTalla(m.tamano) }
          : { forma: vecina.forma, color: vecina.color, tamano: m.tamano }
    return { a: m, b }
  })
}

const pantallaFig = (f: Fig): Json => ({ fig: 'geometrica', s: f.forma, c: f.color, escala: f.tamano })
const nombreFig = (f: Fig, t: Textos) => {
  const F = t.figuras
  const fem = F.femeninas.includes(f.forma)
  const talla = f.tamano >= 0.95 ? F.grande : f.tamano >= 0.55 ? (fem ? F.medianaF : F.mediano) : fem ? F.pequenaF : F.pequeno
  const color = (fem ? F.coloresF : F.colores)[f.color] ?? ''
  return `${F.formas[f.forma] ?? f.forma} ${color} ${talla}`.replace(/\s+/g, ' ').trim()
}

// Deja preparado el set de la clave que toca (lo crea si hace falta). Se llama al abrir
// el programa y la toma de datos: así, tras cada bloque, el siguiente ya está listo.
export async function asegurarSetClave(supabase: Supabase, programaAlumnoId: string) {
  // Los nombres de los estímulos se guardan en el idioma de la clínica («Imagen de» es un
  // prefijo interno que no se enseña: ver nombreEstimulo)
  const idioma = await idiomaClinica()
  const t = textosDe(idioma)
  const { data: programa } = await supabase.from('programas_alumno').select('id, secuencia_rft, programas_base(tipo_relacion)').eq('id', programaAlumnoId).maybeSingle()
  if (!programa || !usaClaveGenerada(programa.secuencia_rft)) return
  const [{ data: clases }, { data: dominio }] = await Promise.all([
    supabase.from('clases_rft').select('id, grupo, nombre, estimulos_rft(posicion, nombre, concepto_imagen, pantalla)').eq('programa_alumno_id', programaAlumnoId),
    supabase.from('dominio_rft_fases').select('grupo, fase, posicion_origen, posicion_destino, dominado, via_entrenamiento').eq('programa_alumno_id', programaAlumnoId),
  ])
  const estado = estadoClave((clases ?? []).map((c) => c.grupo), dominio ?? [], etapasClave(programa.secuencia_rft))
  if (!estado.crear) return
  const { rol, etapa, mismasImagenesDe } = estado.crear
  const grupo = nombreSet(estado.siguienteN, rol, etapa)
  const tipoRelacion = programa.programas_base?.tipo_relacion ?? 'coordinacion'
  type Estimulo = { posicion: string; nombre: string; concepto_imagen?: string | null; pantalla?: Json | null }

  // Estímulos de cada clase del set nuevo
  let porClase: Estimulo[][]
  if (mismasImagenesDe) {
    // Enseñar lo que falló: los mismos estímulos
    porClase = (clases ?? [])
      .filter((c) => c.grupo === mismasImagenesDe)
      .sort((x, y) => x.nombre.localeCompare(y.nombre))
      .map((c) => c.estimulos_rft.map((e) => ({ posicion: e.posicion ?? 'A', nombre: e.nombre, concepto_imagen: e.concepto_imagen, pantalla: e.pantalla as Json })))
  } else if (etapa === 'color' || etapa === 'forma' || etapa === 'tamaño') {
    porClase = figurasDimension(etapa, rol === 'enseñar' ? 'ensenar' : 'probar').map(({ a, b }) => [
      { posicion: 'A', nombre: nombreFig(a, t), pantalla: pantallaFig(a) },
      { posicion: 'B', nombre: nombreFig(b, t), pantalla: pantallaFig(b) },
    ])
  } else {
    // Imágenes nuevas: ninguna de las ya usadas en el programa, de categorías distintas
    const bancoOriginal = await todasLasFilas((d, h) =>
      supabase.from('biblioteca_imagenes').select('id, concepto, nombre').eq('uso', 'entrenamiento').is('clinica_id', null).order('id').range(d, h)
    )
    const banco = await traducirFilas(supabase, 'biblioteca_imagenes', bancoOriginal, idioma)
    const nombres = new Map(banco.map((b) => [b.concepto, b.nombre]))
    const fotos = new Map<string, number>()
    for (const b of banco) fotos.set(b.concepto, (fotos.get(b.concepto) ?? 0) + 1)
    const usados = new Set((clases ?? []).flatMap((c) => c.estimulos_rft.map((e) => e.concepto_imagen).filter(Boolean)))
    const disponibles = [...fotos.keys()].filter(
      (c) => CATEGORIAS.includes(c.split('/')[0]) && !usados.has(c) && (etapa === 'identidad' || (fotos.get(c) ?? 0) >= 2)
    )
    const elegidos: string[] = []
    const categorias = new Set<string>()
    for (const c of barajar(disponibles)) {
      if (categorias.has(c.split('/')[0])) continue
      elegidos.push(c)
      categorias.add(c.split('/')[0])
      if (elegidos.length === 3) break
    }
    const nombreDe = (c: string) => (nombres.get(c) ?? c.split('/').pop()!.replace(/-/g, ' ')).toLowerCase()
    porClase = elegidos.map((c) =>
      etapa === 'identidad'
        ? [{ posicion: 'A', nombre: `Imagen de ${nombreDe(c)}`, concepto_imagen: c }]
        : [
            { posicion: 'A', nombre: `Imagen de ${nombreDe(c)}`, concepto_imagen: c },
            { posicion: 'B', nombre: `Imagen de ${nombreDe(c)} (${t.figuras.otraFoto})`, pantalla: { img: c, ejemplar: 2 } },
          ]
    )
  }
  if (porClase.length < 3) return

  // Consigna de las etapas de una dimensión, en cada clase (la del programa es «lo mismo»)
  const consignaDimension: Partial<Record<EtapaClave, string>> = {
    color: t.tomaDatos.consignaMismoColor,
    forma: t.tomaDatos.consignaMismaForma,
    tamaño: t.tomaDatos.consignaMismoTamano,
  }
  const consigna = consignaDimension[etapa]
  for (const [i, estimulos] of porClase.entries()) {
    const { data: clase, error } = await supabase
      .from('clases_rft')
      .insert({
        programa_alumno_id: programaAlumnoId,
        nombre: `Clase ${i + 1}`,
        grupo,
        tipo_relacion: tipoRelacion,
        respuestas_esperadas: {},
        opciones_por_fase: {},
        ...(consigna ? { consignas: { 'entrenamiento:A→B': consigna, 'generalizacion:A→B': consigna } } : {}),
      })
      .select('id')
      .single()
    if (error || !clase) return
    await supabase.from('estimulos_rft').insert(
      estimulos.map((e) => ({
        clase_id: clase.id,
        etiqueta: `${e.posicion}${estado.siguienteN}.${i + 1}`,
        nombre: e.nombre,
        posicion: e.posicion,
        concepto_imagen: e.concepto_imagen ?? null,
        pantalla: e.pantalla ?? null,
      }))
    )
  }
}
