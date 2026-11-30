// Separación en sílabas del español (para las fichas de componer). Cubre las
// reglas habituales: diptongos y hiatos, consonantes entre vocales (una pasa a
// la sílaba siguiente; dos se separan salvo los grupos inseparables como «pl»,
// «br», «tr»; con tres o cuatro, el grupo final pasa a la siguiente) y los
// dígrafos «ch», «ll», «rr» y «qu»/«gu» ante e, i.

const VOCAL = /[aeiouáéíóúü]/
const FUERTE = /[aeoáéíóú]/ // incluye í y ú con tilde, que rompen el diptongo
const INSEPARABLES = new Set(['pl', 'pr', 'bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'tr', 'tl', 'kl', 'kr'])
const DIGRAFOS = ['ch', 'll', 'rr']

export function silabas(palabra: string): string[] {
  const original = [...palabra]
  const w = original.map((c) => c.toLocaleLowerCase('es-ES'))
  if (!w.length) return []

  // Unidades: dígrafos como una sola consonante
  type Unidad = { desde: number; hasta: number; texto: string; vocal: boolean }
  const unidades: Unidad[] = []
  for (let i = 0; i < w.length; ) {
    const par = w[i] + (w[i + 1] ?? '')
    if (DIGRAFOS.includes(par)) {
      unidades.push({ desde: i, hasta: i + 2, texto: par, vocal: false })
      i += 2
      continue
    }
    // «qu» y «gu» ante e/i: la u no suena, va con la consonante
    if ((w[i] === 'q' || w[i] === 'g') && w[i + 1] === 'u' && /[eéií]/.test(w[i + 2] ?? '')) {
      unidades.push({ desde: i, hasta: i + 2, texto: par, vocal: false })
      i += 2
      continue
    }
    unidades.push({ desde: i, hasta: i + 1, texto: w[i], vocal: VOCAL.test(w[i]) })
    i += 1
  }
  // La «y» final tras vocal suena como vocal (rey, hoy)
  const ult = unidades[unidades.length - 1]
  if (ult.texto === 'y' && unidades.length > 1 && unidades[unidades.length - 2].vocal) ult.vocal = true

  // Núcleos: vocales seguidas, separando hiatos (dos fuertes, o débil con tilde)
  const cortes: number[] = [] // índices de unidad donde empieza una sílaba
  let k = 0
  const nucleos: [number, number][] = []
  while (k < unidades.length) {
    if (!unidades[k].vocal) {
      k++
      continue
    }
    let fin = k + 1
    while (fin < unidades.length && unidades[fin].vocal) {
      const a = unidades[fin - 1].texto
      const b = unidades[fin].texto
      const hiato = (FUERTE.test(a) && FUERTE.test(b)) || /[íú]/.test(a) || /[íú]/.test(b)
      if (hiato) break
      fin++
    }
    nucleos.push([k, fin])
    k = fin
  }
  if (nucleos.length <= 1) return [palabra]

  // Consonantes entre núcleos
  for (let n = 1; n < nucleos.length; n++) {
    const finAnterior = nucleos[n - 1][1]
    const inicio = nucleos[n][0]
    const cons = unidades.slice(finAnterior, inicio)
    let pasan: number
    if (cons.length === 0) pasan = 0 // hiato
    else if (cons.length === 1) pasan = 1
    else {
      const ultimas = cons[cons.length - 2].texto + cons[cons.length - 1].texto
      pasan = INSEPARABLES.has(ultimas) ? 2 : 1
    }
    cortes.push(inicio - pasan)
  }

  const trozos: string[] = []
  let desde = 0
  for (const c of cortes) {
    trozos.push(original.slice(unidades[desde]?.desde ?? 0, unidades[c].desde).join(''))
    desde = c
  }
  trozos.push(original.slice(unidades[desde].desde).join(''))
  return trozos.filter(Boolean)
}

// Fichas de un texto: sílabas o letras de cada palabra (los espacios separan palabras)
export function fichas(texto: string, unidad: 'silabas' | 'letras'): string[] {
  return texto
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((p) => (unidad === 'letras' ? [...p.replace(/[^\p{L}]/gu, '')] : silabas(p.replace(/[^\p{L}]/gu, ''))))
}
