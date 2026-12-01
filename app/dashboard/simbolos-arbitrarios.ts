// Banco de estímulos arbitrarios para los programas por marco: símbolos sin función
// para el niño (alquímicos y astronómicos de Unicode), en negro y con una fuente fija
// (Noto Sans Symbols, ver app/layout.tsx). Se evitan los que pueda conocer: ♥ ★,
// flechas, letras, números, ✓, ♀ ♂, el sol, la luna…

// Revisados a la vista (2026-12-01): fuera los que recuerdan letras, números, ♂ ♀, una corona,
// un dado, flechas, tramas o cruces simples
export const SIMBOLOS: string[] = [
  '🜉', '🜊', '🜋', '🜌', '🜍', '🜎', '🜏', '🜐', '🜑', '🜒', '🜘', '🜙', '🜚', '🜛', '🜞', '🜟',
  '🜢', '🜣', '🜤', '🜥', '🜦', '🜧', '🜫', '🜬', '🜭', '🜮', '🜯', '🜰', '🜱', '🜳', '🜴', '🜵',
  '🜶', '🜷', '🜸', '🜺', '🜻', '🜼', '🜽', '🜾', '🜿', '🝀', '🝁', '🝂', '🝄', '🝅', '🝆', '🝊',
  '🝋', '🝍', '🝏', '🝑', '🝒', '🝓', '🝖', '🝘', '🝞', '🝟', '🝢', '🝣', '🝤', '🝥', '🝦', '🝧',
  '🝩', '☊', '☋', '☌', '☍', '⚴', '⚵', '⚶', '⚷', '⚺', '⚻', '⚼',
]

// Tres símbolos que no se han usado aún en el programa
export function elegirSimbolos(usados: Set<string>, n = 3, azar = Math.random): string[] | null {
  const libres = SIMBOLOS.filter((s) => !usados.has(s))
  if (libres.length < n) return null
  const elegidos: string[] = []
  while (elegidos.length < n) {
    const s = libres[Math.floor(azar() * libres.length)]
    if (!elegidos.includes(s)) elegidos.push(s)
  }
  return elegidos
}
