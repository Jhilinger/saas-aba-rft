// Genera los pares de opuestos de «Abstraer Claves Relacionales de Oposición»: el mismo
// objeto en los dos polos de una dimensión física (la misma caja abierta y
// cerrada). Primero se genera un polo y después se edita esa misma imagen para
// obtener el otro, para que la única diferencia sea la dimensión opuesta.
//
//   node --env-file=.env.local scripts/imagenes/pares-oposicion.mjs
//
// Guarda en scripts/imagenes/salida/oposicion/<objeto-polo>-1.jpg (salta los
// que existen) y una lámina de revisión en scripts/imagenes/salida/oposicion/pares.jpg.

import { access, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const aqui = path.dirname(fileURLToPath(import.meta.url))
const salida = path.join(aqui, 'salida', 'oposicion')
const URL_API = 'https://generativelanguage.googleapis.com/v1beta/interactions'
const MODELO = 'gemini-nano-banana-2.1'
const ESTILO = 'Exactly one subject, centered, fully visible, on a pure white seamless background. Soft even studio lighting. No text, letters or logos. No people, no hands. Square composition.'

// uso: entrenamiento o generalización (dimensiones no entrenadas, como pide el currículo)
export const PARES = [
  { dimension: 'abierto/cerrado', uso: 'entrenamiento', a: ['caja-abierta', 'a plain brown cardboard box with its four top flaps wide open, empty inside, three-quarter view'], b: ['caja-cerrada', 'with all its top flaps closed'] },
  { dimension: 'abierto/cerrado', uso: 'entrenamiento', a: ['puerta-abierta', 'a single white wooden interior door in its frame, standing alone, the door wide open'], b: ['puerta-cerrada', 'with the door completely closed'] },
  { dimension: 'abierto/cerrado', uso: 'entrenamiento', a: ['libro-abierto', "a children's hardcover book with a red cover, lying open in the middle, pages without any text or pictures"], b: ['libro-cerrado', 'closed, lying with the red cover up'] },
  { dimension: 'abierto/cerrado', uso: 'entrenamiento', a: ['paraguas-abierto', 'a yellow umbrella fully open, seen from the side'], b: ['paraguas-cerrado', 'closed and folded, standing upright'] },
  { dimension: 'lleno/vacío', uso: 'entrenamiento', a: ['vaso-lleno', 'a clear drinking glass filled to the top with bright orange juice'], b: ['vaso-vacio', 'completely empty, no juice at all, clean and transparent'] },
  { dimension: 'lleno/vacío', uso: 'entrenamiento', a: ['cesta-llena', 'a wicker basket filled to the brim with red apples'], b: ['cesta-vacia', 'completely empty, no apples at all'] },
  { dimension: 'lleno/vacío', uso: 'entrenamiento', a: ['bote-lleno', 'a round metal pencil cup full of colored pencils'], b: ['bote-vacio', 'completely empty, no pencils at all'] },
  { dimension: 'lleno/vacío', uso: 'entrenamiento', a: ['bol-lleno', 'a white ceramic bowl full of cereal'], b: ['bol-vacio', 'completely empty, no cereal at all'] },
  { dimension: 'encendido/apagado', uso: 'entrenamiento', a: ['lampara-encendida', 'a table lamp with a white shade, switched on, glowing warmly'], b: ['lampara-apagada', 'switched off, no light at all'] },
  { dimension: 'encendido/apagado', uso: 'entrenamiento', a: ['linterna-encendida', 'a blue flashlight switched on, with a bright beam of light'], b: ['linterna-apagada', 'switched off, no light and no beam at all'] },
  { dimension: 'encendido/apagado', uso: 'entrenamiento', a: ['television-encendida', 'a flat television switched on, the screen showing a bright colorful cartoon landscape without text'], b: ['television-apagada', 'switched off, the screen completely black'] },
  { dimension: 'encendido/apagado', uso: 'entrenamiento', a: ['bombilla-encendida', 'a single light bulb switched on, glowing brightly'], b: ['bombilla-apagada', 'switched off, not glowing at all'] },
  { dimension: 'mojado/seco', uso: 'generalizacion', a: ['toalla-mojada', 'a folded bright yellow towel soaking wet, visibly dripping water, with a clear puddle of water underneath it'], b: ['toalla-seca', 'completely dry and fluffy, no drops and no puddle at all'] },
  { dimension: 'mojado/seco', uso: 'generalizacion', a: ['camiseta-mojada', "a child's green t-shirt laid flat, soaking wet and dripping water"], b: ['camiseta-seca', 'completely dry, no water at all'] },
  { dimension: 'mojado/seco', uso: 'generalizacion', a: ['perro-seco', 'a small golden dog with very fluffy, voluminous, clean dry fur, standing'], b: ['perro-mojado', 'completely drenched after a bath, the fur flattened and stuck to its body, water dripping, a puddle underneath'] },
  { dimension: 'limpio/sucio', uso: 'generalizacion', a: ['plato-limpio', 'a white ceramic plate, perfectly clean and shiny'], b: ['plato-sucio', 'dirty, with food leftovers and sauce stains'] },
  { dimension: 'limpio/sucio', uso: 'generalizacion', a: ['zapatilla-limpia', "a child's white sneaker, perfectly clean"], b: ['zapatilla-sucia', 'covered in mud, very dirty'] },
  { dimension: 'limpio/sucio', uso: 'generalizacion', a: ['camiseta-limpia', "a child's white t-shirt laid flat, perfectly clean"], b: ['camiseta-sucia', 'covered in mud and food stains, very dirty'] },
  { dimension: 'caliente/frío', uso: 'generalizacion', a: ['taza-caliente', 'a white mug of hot chocolate with clear steam rising from it'], b: ['taza-fria', 'with no steam, with ice cubes floating in the drink and frost on the outside of the mug'] },
  { dimension: 'caliente/frío', uso: 'generalizacion', a: ['olla-caliente', 'a metal cooking pot with water boiling, bubbles and lots of steam'], b: ['olla-fria', 'with no steam and no bubbles, with ice cubes floating in the cold water'] },
  // Programa «Derivar Relaciones de Oposición» (2026-12-10): más dimensiones para vínculo y
  // redes. «independiente»: dos objetos distintos (cada polo se genera aparte); «personas»:
  // admite personas (despierto/dormido, sano/enfermo)
  { dimension: 'día/noche', uso: 'generalizacion', a: ['ventana-de-dia', 'a window seen from inside a room, showing a bright sunny blue sky with the sun and a tree outside, the room lit by daylight'], b: ['ventana-de-noche', 'at night: dark night sky with the moon and stars outside, the room dim'] },
  { dimension: 'día/noche', uso: 'generalizacion', escena: true, a: ['calle-de-dia', 'a quiet small town street with houses and a street lamp, on a bright sunny day with a big blue sky and the sun, no people, no cars'], b: ['calle-de-noche', 'at night: a black night sky with the moon and stars, the street lamp glowing, house windows lit'] },
  { dimension: 'día/noche', uso: 'generalizacion', a: ['parque-de-dia', "a children's playground with a slide and swings, on a bright sunny day with blue sky, no people"], b: ['parque-de-noche', 'at night: dark sky with the moon and stars, empty and dark'] },
  { dimension: 'día/noche', uso: 'generalizacion', escena: true, a: ['casa-de-dia', 'a small house with a garden, on a bright sunny day with a big blue sky and the sun'], b: ['casa-de-noche', 'at night: a black night sky with the moon and stars, windows lit from inside'] },
  { dimension: 'despierto/dormido', uso: 'entrenamiento', personas: true, independiente: true, a: ['bebe-despierto', 'a baby sitting up in a white crib, wide awake, eyes wide open, laughing and holding a colorful rattle'], b: ['bebe-dormido', 'a baby lying down in a white crib, fast asleep with eyes closed, tucked under a small blanket, hands near the face'] },
  { dimension: 'despierto/dormido', uso: 'entrenamiento', personas: true, independiente: true, a: ['nino-despierto', 'a young boy sitting up in his bed, wide awake, eyes wide open, smiling and playing with a toy car'], b: ['nino-dormido', 'a young boy lying in his bed under a blanket, fast asleep with eyes closed, head on the pillow, curled on his side'] },
  { dimension: 'despierto/dormido', uso: 'entrenamiento', a: ['perro-despierto', 'a brown dog lying on a dog bed, awake with eyes open and head up, alert'], b: ['perro-dormido', 'fast asleep, eyes closed, head resting down, curled up'] },
  { dimension: 'despierto/dormido', uso: 'entrenamiento', a: ['gato-despierto', 'a grey cat lying on a cushion, awake with eyes wide open, head up'], b: ['gato-dormido', 'fast asleep, eyes closed, curled up'] },
  { dimension: 'roto/entero', uso: 'entrenamiento', a: ['vaso-entero', 'a clear drinking glass, intact and undamaged, standing upright'], b: ['vaso-roto', 'broken into several sharp pieces on the floor'] },
  { dimension: 'roto/entero', uso: 'entrenamiento', a: ['plato-entero', 'a white ceramic plate, intact and undamaged'], b: ['plato-roto', 'broken into several pieces'] },
  { dimension: 'roto/entero', uso: 'entrenamiento', a: ['coche-de-juguete-entero', 'a red toy car, intact, with all four wheels'], b: ['coche-de-juguete-roto', 'broken: two wheels came off and lie next to it, a cracked body'] },
  { dimension: 'roto/entero', uso: 'entrenamiento', a: ['silla-entera', 'a simple wooden chair, intact, standing'], b: ['silla-rota', 'broken: one leg snapped off and lying on the floor, the chair tilted'] },
  { dimension: 'sano/enfermo', uso: 'entrenamiento', personas: true, a: ['nino-sano', 'a young boy standing, healthy, cheerful, rosy cheeks, wearing a backpack ready for school'], b: ['nino-enfermo', 'sick in bed under a blanket, pale, with a thermometer in his mouth and a tissue box beside him'] },
  { dimension: 'sano/enfermo', uso: 'entrenamiento', personas: true, a: ['nina-sana', 'a young girl standing, healthy, cheerful, holding a ball, ready to play'], b: ['nina-enferma', 'sick in bed under a blanket, pale and tired, with a wet cloth on her forehead'] },
  { dimension: 'sano/enfermo', uso: 'entrenamiento', a: ['perro-sano', 'a happy healthy dog standing with its tail up and tongue out, playful'], b: ['perro-enfermo', 'sick, lying down sadly with a plastic cone collar around its neck and a bandaged leg'] },
  { dimension: 'rápido/lento', uso: 'entrenamiento', independiente: true, a: ['liebre', 'a brown hare running at full speed, legs stretched'], b: ['tortuga', 'a tortoise walking slowly'] },
  { dimension: 'rápido/lento', uso: 'entrenamiento', independiente: true, a: ['cohete', 'a red and white rocket flying upward with flames'], b: ['caracol', 'a garden snail with its shell, crawling'] },
  { dimension: 'rápido/lento', uso: 'entrenamiento', independiente: true, a: ['guepardo', 'a cheetah sprinting at full speed'], b: ['perezoso', 'a sloth hanging slowly from a branch'] },
  { dimension: 'blando/duro', uso: 'entrenamiento', independiente: true, a: ['almohada', 'a soft white fluffy pillow'], b: ['piedra', 'a large grey rock'] },
  { dimension: 'blando/duro', uso: 'entrenamiento', independiente: true, a: ['peluche', 'a soft fluffy teddy bear'], b: ['ladrillo', 'a red clay brick'] },
  { dimension: 'blando/duro', uso: 'entrenamiento', independiente: true, a: ['esponja', 'a soft yellow bath sponge'], b: ['tronco', 'a hard wooden log'] },
]

// Escenas (día/noche): a pantalla completa, con el cielo a la vista, sin fondo blanco
const ESTILO_ESCENA = 'Realistic photograph that fills the whole frame edge to edge, the sky clearly visible. Not a miniature or diorama, no white background. No text, letters or logos. No people. Square composition.'
const estilo = (par) => (par.escena ? ESTILO_ESCENA : par.personas ? ESTILO.replace(' No people, no hands.', '') : ESTILO)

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
  for (const par of PARES) {
    const fa = path.join(salida, `${par.a[0]}-1.jpg`)
    const fb = path.join(salida, `${par.b[0]}-1.jpg`)
    try {
      if (!(await existe(fa))) await writeFile(fa, Buffer.from(await pedir(`A realistic photograph of ${par.a[1]}. ${estilo(par)}`), 'base64'))
      if (!(await existe(fb)) && par.independiente) {
        await writeFile(fb, Buffer.from(await pedir(`A realistic photograph of ${par.b[1]}. ${estilo(par)}`), 'base64'))
      } else if (!(await existe(fb))) {
        const base = (await readFile(fa)).toString('base64')
        const datos = await pedir([{ type: 'user_input', content: [
          { type: 'image', data: base, mime_type: 'image/jpeg' },
          { type: 'text', text: `Edit this photograph: show exactly the same object, same size, color, angle, lighting and background, but ${par.b[1]}. Change nothing else. ${estilo(par)}` },
        ] }])
        await writeFile(fb, Buffer.from(datos, 'base64'))
      }
      console.log(`✓ ${par.a[0]} / ${par.b[0]}`)
    } catch (e) {
      console.error(`✗ ${par.a[0]}: ${e.message}`)
    }
  }
  // Registro en el manifiesto del banco (lo leen procesar.mjs y subir.mjs)
  const ACENTOS = { vacio: 'vacío', vacia: 'vacía', fria: 'fría', television: 'televisión', lampara: 'lámpara', dia: 'día', bebe: 'bebé', nino: 'niño', nina: 'niña' }
  const nombre = (slug) => {
    const palabras = slug.split('-').map((p) => ACENTOS[p] ?? p)
    return palabras.join(' ').replace(/^./, (c) => c.toUpperCase())
  }
  const ficheroManifiesto = path.join(aqui, 'salida', 'manifiesto.json')
  const manifiesto = JSON.parse(await readFile(ficheroManifiesto, 'utf8'))
  for (const par of PARES) {
    for (const [slug, descripcion] of [par.a, [par.b[0], par.independiente ? par.b[1] : `${par.a[1]}, ${par.b[1]}`]]) {
      if (!(await existe(path.join(salida, `${slug}-1.jpg`)))) continue
      manifiesto[`oposicion/${slug}-1.jpg`] = {
        programa: 'Derivar Relaciones de Oposición',
        grupo: par.dimension,
        categoria: 'oposicion',
        concepto: nombre(slug),
        ejemplar: 1,
        uso: par.uso,
        descripcion,
        modelo: MODELO,
      }
    }
  }
  await writeFile(ficheroManifiesto, JSON.stringify(manifiesto, null, 2))

  // Lámina de revisión: cada fila es un par
  const lado = 260
  const filas = []
  for (const par of PARES) {
    const fa = path.join(salida, `${par.a[0]}-1.jpg`)
    const fb = path.join(salida, `${par.b[0]}-1.jpg`)
    if ((await existe(fa)) && (await existe(fb))) filas.push([fa, fb])
  }
  const columnas = 4 // dos pares por fila
  const pares = Math.ceil(filas.length / 2)
  const composicion = []
  for (const [i, [fa, fb]] of filas.entries()) {
    const fila = Math.floor(i / 2)
    const col = (i % 2) * 2
    composicion.push({ input: await sharp(fa).resize(lado, lado).toBuffer(), left: col * lado + (i % 2) * 30, top: fila * lado })
    composicion.push({ input: await sharp(fb).resize(lado, lado).toBuffer(), left: (col + 1) * lado + (i % 2) * 30, top: fila * lado })
  }
  await sharp({ create: { width: columnas * lado + 30, height: pares * lado, channels: 3, background: '#fff' } })
    .composite(composicion)
    .jpeg()
    .toFile(path.join(salida, 'pares.jpg'))
  console.log(`${filas.length} pares. Lámina: ${path.join(salida, 'pares.jpg')}`)
}

main()
