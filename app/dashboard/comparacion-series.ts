// Series de «Derivar Relaciones de Comparación» (decidido con el usuario el 2026-12-10).
// Cada serie es una dimensión con sus conocidos ordenados de menos a más (A), las palabras
// de la relación («más grande» / «más pequeño») y las preguntas de transformación: las de
// «más» son ciertas para el que tiene más de la dimensión en una pareja; las de «menos»,
// para el que tiene menos. Tres de cada: test de vínculo, test de redes y reserva.
// «familia»: series cuyas preguntas se parecen; no coinciden dos en un grupo.

import type { Json } from '@/database.types'

export type Conocido = { nombre: string; concepto?: string; pantalla?: Json }
export type Serie = {
  dimension: string
  familia?: string
  // Relación con la clave: «¿Cuál es más grande que esto?»
  relacion: { mas: string; menos: string }
  conocidos: Conocido[]
  preguntas: { mas: string[]; menos: string[] }
}

const c = (concepto: string, nombre: string): Conocido => ({ concepto, nombre })
const gominolas = (n: number): Conocido => ({ nombre: `${n} ${n === 1 ? 'gominola' : 'gominolas'}`, concepto: 'alimentos/gominolas', pantalla: { img: 'alimentos/gominolas', n } })

export const SERIES_COMPARACION: Serie[] = [
  {
    dimension: 'tamaño',
    familia: 'tamaño',
    relacion: { mas: 'más grande', menos: 'más pequeño' },
    conocidos: [c('animales-de-granja/conejo', 'conejo'), c('animales-de-granja/gato', 'gato'), c('animales-de-granja/perro', 'perro'), c('animales-de-granja/oveja', 'oveja'), c('animales-de-granja/vaca', 'vaca'), c('animales-de-granja/caballo', 'caballo'), c('animales-salvajes/elefante', 'elefante')],
    preguntas: {
      mas: ['¿Cuál ocupa más sitio?', '¿Cuál necesita una casa más grande?', '¿Cuál come más?'],
      menos: ['¿Cuál cabe en un sitio más pequeño?', '¿Cuál necesita una casa más pequeña?', '¿Cuál come menos?'],
    },
  },
  {
    dimension: 'velocidad',
    relacion: { mas: 'más rápido', menos: 'más lento' },
    conocidos: [c('oposicion/caracol', 'caracol'), c('oposicion/tortuga', 'tortuga'), c('oposicion/liebre', 'liebre'), c('oposicion/guepardo', 'guepardo'), c('oposicion/cohete', 'cohete')],
    preguntas: {
      mas: ['¿Cuál llega antes?', '¿Cuál gana la carrera?', '¿Cuál tarda menos?'],
      menos: ['¿Cuál llega después?', '¿Cuál pierde la carrera?', '¿Cuál tarda más?'],
    },
  },
  {
    dimension: 'temperatura',
    relacion: { mas: 'más caliente', menos: 'más frío' },
    conocidos: [c('alimentos/helado', 'helado'), c('oposicion/taza-fria', 'taza fría'), c('oposicion/taza-caliente', 'taza caliente'), c('oposicion/olla-caliente', 'olla hirviendo')],
    preguntas: {
      mas: ['¿Cuál quema más?', '¿Cuál hay que soplar más?', '¿Cuál calienta más las manos?'],
      menos: ['¿Cuál quema menos?', '¿Cuál refresca más?', '¿Cuál puedes tocar antes?'],
    },
  },
  {
    dimension: 'altura',
    familia: 'tamaño',
    relacion: { mas: 'más alto', menos: 'más bajo' },
    conocidos: [c('comparacion/nino', 'niño'), c('comparacion/adulto', 'adulto'), c('animales-salvajes/jirafa', 'jirafa'), c('comparacion/arbol', 'árbol'), c('comparacion/edificio', 'edificio')],
    preguntas: {
      mas: ['¿Cuál llega más arriba?', '¿Cuál se ve desde más lejos?', '¿Cuál alcanza la estantería de arriba?'],
      menos: ['¿Cuál necesita una escalera para llegar arriba?', '¿Cuál llega menos arriba?', '¿Cuál cabe por una puerta baja?'],
    },
  },
  {
    dimension: 'peso',
    relacion: { mas: 'más pesado', menos: 'más ligero' },
    conocidos: [c('comparacion/pluma', 'pluma'), c('alimentos/manzana', 'manzana'), c('material-escolar/mochila', 'mochila'), c('comparacion/sandia', 'sandía'), c('comparacion/saco-de-patatas', 'saco de patatas')],
    preguntas: {
      mas: ['¿Cuál cuesta más levantar?', '¿Cuál hunde más la báscula?', '¿Cuál necesita más fuerza para llevarlo?'],
      menos: ['¿Cuál puedes llevar con una mano?', '¿Cuál se lleva el viento antes?', '¿Cuál cuesta menos levantar?'],
    },
  },
  {
    dimension: 'cantidad',
    relacion: { mas: 'con más', menos: 'con menos' },
    conocidos: [gominolas(1), gominolas(3), gominolas(6), gominolas(10)],
    preguntas: {
      mas: ['¿Con cuál tienes para más amigos?', '¿Cuál dura más?', '¿Con cuál comes más?'],
      menos: ['¿Cuál se acaba antes?', '¿Con cuál tienes para menos amigos?', '¿Con cuál comes menos?'],
    },
  },
  {
    dimension: 'luz',
    relacion: { mas: 'que brilla más', menos: 'que brilla menos' },
    conocidos: [c('peligros/vela-encendida', 'vela'), c('oposicion/linterna-encendida', 'linterna'), c('oposicion/lampara-encendida', 'lámpara'), c('comparacion/farola', 'farola'), c('universo/sol', 'sol')],
    preguntas: {
      mas: ['¿Con cuál se ve más?', '¿Cuál alumbra una habitación más grande?', '¿Cuál deslumbra más?'],
      menos: ['¿Con cuál se ve menos?', '¿Cuál alumbra menos?', '¿Con cuál hay más oscuridad?'],
    },
  },
]
