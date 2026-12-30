import type { Span } from './contract.ts'

export interface Token {
  /** sem acento e em minúscula */
  norm: string
  raw: string
  span: Span
  sep: boolean
}

export const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()

/** Sinônimos que valem para qualquer cardápio. */
const SAME: Record<string, string> = {
  hamburguer: 'burger', hamburger: 'burger', burguer: 'burger',
  hamburgueres: 'burgers', hamburguers: 'burgers', hamburgers: 'burgers', burgueres: 'burgers',
  refri: 'refrigerante', refris: 'refrigerantes',
}

/** "500 ml", "12 anos", "40 peças": medida do produto, não quantidade do pedido.
 *  Sem lookbehind: o Safari só aceita a partir do iOS 16.4, e a página inteira deixaria de abrir. */
const MEASURE = /(^|[^\d.,])(\d+(?:[.,]\d+)?[\s-]?(?:ml|l|litros?|liters?|g|gramas?|cm|anos?|years?|pe[çc]as?|pieces?)(?![\p{L}\d]))/giu

const PATTERN = /0[.,]0\s?%?|\d+(?:[.,]\d+)?|[\p{L}]+(?:['’][\p{L}]+)?|[,.;:!?\n]/gu

export function tokenize(text: string): Token[] {
  // troca por espaços do mesmo tamanho, para as posições continuarem valendo na frase original
  const clean = text.replace(MEASURE, (_, before: string, measure: string) => before + ' '.repeat(measure.length))
  return [...clean.matchAll(PATTERN)].map((m) => {
    const raw = m[0]
    const zero = /^0[.,]0/.test(raw)
    const plain = fold(raw).replace(/['’]/g, '')
    return {
      raw,
      norm: zero ? 'zero' : (SAME[plain] ?? plain),
      span: [m.index, m.index + raw.length],
      sep: /^[,.;:!?\n]$/.test(raw),
    }
  })
}

/** Singulares possíveis. O plural é ambíguo ("ceviches", "flores", "pasteles"), então guarda as duas hipóteses. */
export function stems(w: string): string[] {
  if (w.length <= 3 || !w.endsWith('s') || w.endsWith('ss')) return [w]
  if (w.endsWith('oes') || w.endsWith('aes')) return [`${w.slice(0, -3)}ao`]
  if (w.endsWith('ais')) return [`${w.slice(0, -2)}l`, w.slice(0, -1)]
  if (w.endsWith('eis')) return [`${w.slice(0, -3)}el`, w.slice(0, -1)]
  if (w.endsWith('ies')) return [w.slice(0, -1), `${w.slice(0, -3)}y`]
  if (w.endsWith('ns')) return [`${w.slice(0, -2)}m`, w.slice(0, -1)]
  if (/(r|z|ch|sh|x|l|n|d)es$/.test(w)) return [w.slice(0, -1), w.slice(0, -2)]
  return [w.slice(0, -1)]
}

/** Chave de som para o erro de digitação mais comum: serveja, camaraum, baude, meza, keijo. */
const sounds = new Map<string, string[]>()

export function soundsOf(w: string): string[] {
  const known = sounds.get(w)
  if (known) return known
  const all = [...new Set(stems(w).map(spell))]
  if (sounds.size < 20_000) sounds.set(w, all)
  return all
}

const spell = (w: string) =>
  w
    .replace(/ph/g, 'f')
    .replace(/lh/g, 'li')
    .replace(/nh/g, 'ni')
    .replace(/ch|sh/g, 'x')
    .replace(/qu(?=[ei])/g, 'k')
    .replace(/gu(?=[ei])/g, 'g')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/[cq]/g, 'k')
    .replace(/y/g, 'i')
    .replace(/w/g, 'v')
    .replace(/z/g, 's')
    .replace(/h/g, '')
    .replace(/(.)\1+/g, '$1')
    .replace(/l(?=[^aeiou]|$)/g, 'u')
    .replace(/m$/, '')
    .replace(/e$/, 'i')
    .replace(/o$/, 'u')

const VOWEL = /[aeiou]/

/**
 * Trocar uma consoante por outra quase sempre dá outra palavra (coxinha, coquinha). Faltar, sobrar
 * ou inverter letra quase sempre é erro de digitação. Por isso a troca de consoante custa o dobro.
 */
const swapCost = (x: string, y: string) => (x === y ? 0 : VOWEL.test(x) && VOWEL.test(y) ? 1 : 2)

/** Distância de edição com troca de letras vizinhas, limitada: acima de `max` devolve max + 1. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let before: number[] = []
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      const swap = swapCost(a[i - 1] as string, b[j - 1] as string)
      let d = Math.min((prev[j] as number) + 1, (row[j - 1] as number) + 1, (prev[j - 1] as number) + swap)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, (before[j - 2] as number) + 1)
      row.push(d)
    }
    before = prev
    prev = row
  }
  return prev[b.length] as number
}

/** De 0 a 1. Zero quer dizer palavra diferente. Compara pela escrita e pelo som, e fica com a mais próxima. */
export function similar(a: string, b: string): number {
  if (a === b) return 1
  const sa = stems(a)
  const sb = stems(b)
  if (sa.some((x) => sb.includes(x))) return 0.98
  const n = Math.max(a.length, b.length)
  const max = n >= 10 ? 2 : n >= 6 ? 1 : 0
  let best = 0
  const near = (x: string, y: string) => {
    if (max === 0 || x[0] !== y[0] || Math.min(x.length, y.length) < 4) return
    const d = distance(x, y, max)
    if (d <= max) best = Math.max(best, 0.86 - d * 0.04)
  }
  for (const x of sa) for (const y of sb) near(x, y)
  for (const x of soundsOf(a))
    for (const y of soundsOf(b)) {
      if (x === y && x.length > 1) return 0.92
      near(x, y)
    }
  return best
}
