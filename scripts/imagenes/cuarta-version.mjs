// Prepara la 4.ª versión de cada ítem de los Naming: la que nunca se enseña y
// sirve para la prueba de generalización del set.
//
//   node --env-file=.env.local scripts/imagenes/cuarta-version.mjs
//
// Lee de la biblioteca los conceptos que usan los programas de Naming activos
// y las descripciones de sus versiones 1–3, y escribe cuarta.json en el
// formato de generar.mjs (con «desde: 4», para que el archivo sea -4.jpg).
// Después:
//   node --env-file=.env.local scripts/imagenes/generar.mjs --datos cuarta.json --limite-euros 20
//   node scripts/imagenes/procesar.mjs
//   node --env-file=.env.local scripts/imagenes/subir.mjs --ejemplar 4

import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

const aqui = path.dirname(fileURLToPath(import.meta.url))

// Personas de las versiones 1–3 y la que se usa en la 4.ª, distinta de todas
const NINOS = ['a girl about 7 years old', 'a man about 35 years old', 'a boy about 10 years old with a different skin tone']
const ADULTOS = ['a woman about 30 years old', 'a man about 45 years old', 'a man about 55 years old with a different skin tone']
const CUARTA_NINOS = 'a teenage girl about 13 years old with a different skin tone and curly hair'
const CUARTA_ADULTOS = 'a woman about 50 years old with a different skin tone'
const CON_PERSONAS = new Set(['acciones', 'deportes', 'sensaciones', 'emociones', 'profesiones'])
const ESCENAS = new Set(['dependencias de la casa', 'estaciones', 'tiempo atmosférico', 'universo'])

function cuarta(categoria, d1, d2, d3) {
  if (CON_PERSONAS.has(categoria)) {
    const [antes, despues] = categoria === 'profesiones' ? [ADULTOS, CUARTA_ADULTOS] : [NINOS, CUARTA_NINOS]
    const persona = antes.find((p) => d1.includes(p))
    if (persona) return d1.replace(persona, despues)
    return `${d1} (the person shown is ${despues})`
  }
  if (categoria === 'partes del cuerpo') {
    const mayor = d1.replace("a child's", "an elderly person's").replace(/\ba child\b/, 'an elderly person')
    return mayor === d1 ? `${d1}, of an elderly person` : mayor
  }
  if (categoria === 'cuentos') return `${d1}, a fourth key scene from the same tale, different from the usual one`
  if (categoria === 'características') {
    const estado = d1.match(/clearly (.+)$/)?.[1]
    const objetos = [d1, d2, d3].map((d) => d.split(', clearly')[0])
    if (/switched off/.test(d1)) return 'a computer monitor that is switched off, black screen, clearly off'
    return estado ? `an everyday object that is not ${objetos.join(', ')}, clearly ${estado}` : `${d1}, a different object`
  }
  if (categoria === 'universo') {
    if (/five-pointed star/.test(d1)) return 'a white five-pointed star, the classic star shape, sparkling above a dark mountain silhouette at night'
    return `${d1}, a fourth example that looks clearly different from the usual one, another composition`
  }
  if (ESCENAS.has(categoria)) return `${d1}, a fourth example clearly different from the others: another place, light and composition`
  // Objetos, animales, alimentos…: otro ejemplar, distinto de los tres que se
  // enseñan. Las versiones genéricas («a different model…») no se citan.
  const concretas = [d1, d2, d3].filter((d) => !/different|another/.test(d))
  return `another example of the same thing as «${d1}», clearly different-looking from ${concretas.map((d) => `«${d}»`).join(', ')}: a different model, color, breed or variety, seen from another angle`
}

async function main() {
  const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: clave } = process.env
  if (!url || !clave) throw new Error('Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY (ejecuta con --env-file=.env.local).')
  const supabase = createClient(url, clave, { auth: { persistSession: false } })

  const { data: programas, error: e1 } = await supabase.from('programas_base').select('id').eq('activo', true).ilike('nombre', 'Naming%')
  if (e1) throw e1
  const { data: clases, error: e2 } = await supabase.from('clases_rft_base').select('id').in('programa_base_id', programas.map((p) => p.id))
  if (e2) throw e2
  const conceptos = new Set()
  for (let i = 0; i < clases.length; i += 200) {
    const { data, error } = await supabase.from('estimulos_rft_base').select('concepto_imagen').in('clase_base_id', clases.slice(i, i + 200).map((c) => c.id)).not('concepto_imagen', 'is', null)
    if (error) throw error
    for (const e of data) conceptos.add(e.concepto_imagen)
  }

  const filas = []
  const lista = [...conceptos]
  for (let i = 0; i < lista.length; i += 100) {
    const { data, error } = await supabase.from('biblioteca_imagenes').select('concepto, categoria, nombre, ejemplar, descripcion').is('clinica_id', null).in('concepto', lista.slice(i, i + 100))
    if (error) throw error
    filas.push(...data)
  }

  const porConcepto = new Map()
  for (const f of filas) porConcepto.set(f.concepto, { ...porConcepto.get(f.concepto), [f.ejemplar]: f })
  const porCategoria = new Map()
  let sinTres = 0
  for (const [, v] of porConcepto) {
    if (v['4']) continue
    if (!v['1'] || !v['2'] || !v['3']) {
      sinTres++
      continue
    }
    const { categoria, nombre } = v['1']
    const [cat, con] = v['1'].concepto.split('/')
    const item = { concepto: nombre, desde: 4, referencias: [1, 2, 3].map((n) => `${cat}/${con}-${n}.jpg`), ejemplares: [cuarta(categoria, v['1'].descripcion, v['2'].descripcion, v['3'].descripcion)] }
    porCategoria.set(categoria, [...(porCategoria.get(categoria) ?? []), item])
  }
  const datos = {
    descripcion: 'Naming: 4.ª versión de cada ítem, para la prueba de generalización (2026-12)',
    programas: [...porCategoria].map(([categoria, items]) => ({ programa: `Naming · ${categoria}`, categoria, grupos: [items] })),
  }
  await writeFile(path.join(aqui, 'cuarta.json'), JSON.stringify(datos, null, 1))
  // Prueba de estilo: el primer ítem de cada categoría
  const prueba = { ...datos, programas: datos.programas.map((p) => ({ ...p, grupos: [p.grupos[0].slice(0, 1)] })) }
  await writeFile(path.join(aqui, 'cuarta-prueba.json'), JSON.stringify(prueba, null, 1))
  const total = datos.programas.reduce((a, p) => a + p.grupos[0].length, 0)
  console.log(`${conceptos.size} conceptos en los Naming; ${total} sin 4.ª versión escritos en cuarta.json; ${sinTres} sin las versiones 1–3.`)
}

main().catch((e) => {
  console.error(e.message ?? e)
  process.exit(1)
})
