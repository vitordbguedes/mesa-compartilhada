/**
 * Divisão em centavos inteiros. Nunca em ponto flutuante: 100 / 3 não existe em dinheiro.
 */

/** Partes iguais. Os centavos que sobram giram a partir de `offset`, para não caírem sempre na mesma pessoa. */
export function splitEvenly(total: number, n: number, offset = 0): number[] {
  if (n === 0) return []
  const base = Math.floor(total / n)
  const rest = total - base * n
  const out = Array.from({ length: n }, () => base)
  for (let k = 0; k < rest; k++) {
    const i = (offset + k) % n
    out[i] = (out[i] as number) + 1
  }
  return out
}

/** Partes proporcionais pelo método dos maiores restos: a soma fecha e ninguém erra por mais de 1 centavo. */
export function splitByWeight(total: number, weights: readonly number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0)
  if (sum <= 0) return splitEvenly(total, weights.length)
  const exact = weights.map((w) => (total * w) / sum)
  const out = exact.map(Math.floor)
  let rest = total - out.reduce((a, b) => a + b, 0)
  const byRemainder = exact
    .map((x, i) => ({ i, r: x - Math.floor(x) }))
    .sort((a, b) => b.r - a.r || a.i - b.i)
  for (const { i } of byRemainder) {
    if (rest === 0) break
    out[i] = (out[i] as number) + 1
    rest--
  }
  return out
}
