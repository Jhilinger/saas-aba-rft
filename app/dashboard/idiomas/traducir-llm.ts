import Anthropic from '@anthropic-ai/sdk'
import { jsonSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/json-schema'

// Traducción automática del currículo (fase 2 de idiomas, 2026-12-10). La revisa después un
// profesional del país: por eso se guarda como «automática», no como revisada.

const MODELO = 'claude-opus-5-5'
const POR_LOTE = 120

const SISTEMA = `Traduces material de intervención para niños con autismo y otros problemas del desarrollo: programas de ABA y de la Teoría de los Marcos Relacionales (RFT). Los textos son consignas que el terapeuta dice al niño, nombres de estímulos, opciones de respuesta, instrucciones para el terapeuta y nombres de programas.

Reglas:
- Traduce con el registro natural del país de destino: frases cortas y claras para el niño; vocabulario técnico de ABA y RFT estándar en ese idioma para el terapeuta.
- No traduzcas las palabras inventadas ni los nombres de personajes (Pim, Tok, Nuk, Lu, daxi y similares): son estímulos arbitrarios y deben quedar igual.
- Conserva tal cual los marcadores entre llaves ({muestra}), los emojis, las flechas (→, –), los números y las letras de posición (A, B, C).
- Conserva el formato: mayúsculas, comillas y signos que tenga el original, adaptados a la ortografía del idioma de destino.
- Un mismo texto en castellano se traduce siempre igual. Si una opción de respuesta coincide con el nombre de un estímulo, ambos deben quedar iguales.
- Si algo no tiene sentido traducido literalmente (un juego de palabras, una rima, un refrán, una sílaba), da la mejor equivalente en el idioma de destino.
Devuelve una traducción por cada texto, con su mismo número.`

const FORMATO = jsonSchemaOutputFormat({
  type: 'object',
  properties: {
    traducciones: {
      type: 'array',
      items: {
        type: 'object',
        properties: { n: { type: 'integer' }, texto: { type: 'string' } },
        required: ['n', 'texto'],
        additionalProperties: false,
      },
    },
  },
  required: ['traducciones'],
  additionalProperties: false,
} as const)

const nombreIdioma = (idioma: string) => {
  try {
    return new Intl.DisplayNames(['es'], { type: 'language' }).of(idioma) ?? idioma
  } catch {
    return idioma
  }
}

// Traduce textos (sin repetidos) del castellano de España al idioma pedido. «contexto»:
// el programa al que pertenecen. Devuelve castellano → traducción (lo que falle, sin entrada).
export async function traducirConClaude(textos: string[], idioma: string, contexto: string) {
  const cliente = new Anthropic()
  const resultado = new Map<string, string>()
  const unicos = [...new Set(textos)]
  const lotes: string[][] = []
  for (let i = 0; i < unicos.length; i += POR_LOTE) lotes.push(unicos.slice(i, i + POR_LOTE))
  // Lotes en paralelo (como mucho 4 a la vez), para no pasar el tiempo de la petición
  const traducirLote = async (lote: string[]) => {
    const lista = lote.map((texto, n) => `${n + 1}. ${JSON.stringify(texto)}`).join('\n')
    const respuesta = await cliente.beta.messages.parse({
      model: MODELO,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'medium', format: FORMATO },
      system: SISTEMA,
      messages: [
        {
          role: 'user',
          content: `Idioma de destino: ${nombreIdioma(idioma)} (${idioma}).\nContexto: ${contexto}\n\nTextos en castellano de España (JSON, numerados):\n${lista}`,
        },
      ],
    })
    if (respuesta.stop_reason === 'refusal' || !respuesta.parsed_output) return
    for (const { n, texto } of respuesta.parsed_output.traducciones) {
      const original = lote[n - 1]
      if (original !== undefined && texto.trim()) resultado.set(original, texto)
    }
  }
  for (let i = 0; i < lotes.length; i += 4) await Promise.all(lotes.slice(i, i + 4).map(traducirLote))
  return resultado
}
