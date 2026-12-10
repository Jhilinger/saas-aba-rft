// Imágenes nuevas de «Derivar Relaciones de Comparación» (2026-12-10): conocidos sueltos
// de las series de altura, peso y luz. Cada uno se genera por separado.
//
//   node --env-file=.env.local scripts/imagenes/comparacion.mjs
//
// Guarda en scripts/imagenes/salida/comparacion/<slug>-1.jpg (salta los que existen) y los
// registra en el manifiesto (los leen procesar.mjs y subir.mjs).

import { access, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const aqui = path.dirname(fileURLToPath(import.meta.url))
const salida = path.join(aqui, 'salida', 'comparacion')
const URL_API = 'https://generativelanguage.googleapis.com/v1beta/interactions'
const MODELO = 'gemini-nano-banana-2.1'
const ESTILO = 'Exactly one subject, centered, fully visible from top to bottom, on a pure white seamless background. Soft even studio lighting. No text, letters or logos. Square composition.'

export const IMAGENES = [
  { slug: 'nino', nombre: 'Niño', serie: 'altura', descripcion: 'a young boy about six years old standing upright, full body, arms by his sides, casual clothes' },
  { slug: 'adulto', nombre: 'Adulto', serie: 'altura', descripcion: 'an adult man standing upright, full body, arms by his sides, casual clothes' },
  { slug: 'arbol', nombre: 'Árbol', serie: 'altura', descripcion: 'a tall leafy green tree, full tree from roots to top' },
  { slug: 'edificio', nombre: 'Edificio', serie: 'altura', descripcion: 'a tall modern apartment building with many floors, the whole building visible, no people' },
  { slug: 'pluma', nombre: 'Pluma', serie: 'peso', descripcion: 'a single light white bird feather' },
  { slug: 'sandia', nombre: 'Sandía', serie: 'peso', descripcion: 'a whole large green watermelon' },
  { slug: 'saco-de-patatas', nombre: 'Saco de patatas', serie: 'peso', descripcion: 'a big full burlap sack of potatoes, some potatoes visible at the top' },
  { slug: 'farola', nombre: 'Farola', serie: 'luz', descripcion: 'a tall street lamp switched on, glowing brightly' },
]

const existe = (f) => access(f).then(() => true, () => false)

function imagen(json) {
  if (json?.output_image?.data) return json.output_image.data
  for (const paso of json.steps ?? []) for (const b of paso.content ?? []) if (b.type === 'image' && b.data) return b.data
  return null
}

async function pedir(input) {
  for (let intento = 1; intento <= 4; intento++) {
    const res = await fetch(URL_API, {
      method: 'POST',
      headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODELO, input, store: false, response_format: { type: 'image', mime_type: 'image/jpeg', aspect_ratio: '1:1', image_size: '1K' } }),
    })
    const texto = await res.text()
    if (res.ok) {
      const datos = imagen(JSON.parse(texto))
      if (datos) return datos
    }
    if (intento === 4 || (res.status !== 429 && res.status < 500 && res.ok === false)) throw new Error(`HTTP ${res.status}: ${texto.slice(0, 300)}`)
    await new Promise((r) => setTimeout(r, 2000 * 2 ** intento))
  }
}

async function main() {
  await mkdir(salida, { recursive: true })
  for (const im of IMAGENES) {
    const f = path.join(salida, `${im.slug}-1.jpg`)
    try {
      if (!(await existe(f))) await writeFile(f, Buffer.from(await pedir(`A realistic photograph of ${im.descripcion}. ${ESTILO}`), 'base64'))
      console.log(`✓ ${im.slug}`)
    } catch (e) {
      console.error(`✗ ${im.slug}: ${e.message}`)
    }
  }
  const ficheroManifiesto = path.join(aqui, 'salida', 'manifiesto.json')
  const manifiesto = JSON.parse(await readFile(ficheroManifiesto, 'utf8'))
  for (const im of IMAGENES) {
    if (!(await existe(path.join(salida, `${im.slug}-1.jpg`)))) continue
    manifiesto[`comparacion/${im.slug}-1.jpg`] = {
      programa: 'Derivar Relaciones de Comparación',
      grupo: im.serie,
      categoria: 'comparacion',
      concepto: im.nombre,
      ejemplar: 1,
      uso: 'entrenamiento',
      descripcion: im.descripcion,
      modelo: MODELO,
    }
  }
  await writeFile(ficheroManifiesto, JSON.stringify(manifiesto, null, 2))
}

main()
