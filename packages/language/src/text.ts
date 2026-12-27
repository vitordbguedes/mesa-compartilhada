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
const SAME: Record<string, string> = { hamburguer: 'burger', hamburger: 'burger', burguer: 'burger', hamburguers: 'burgers', hamburgers: 'burgers', refri: 'refrigerante', refris: 'refrigerantes' }

const PATTERN = /0[.,]0\s?%?|\d+|[\p{L}]+(?:['’][\p{L}]+)?|[,.;:!?\n]/gu

export function tokenize(text: string): Token[] {
  return [...text.matchAll(PATTERN)].map((m) => {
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

/** Singular aproximado em português e inglês. Erra em palavra rara, e o som corrige. */
export function stem(w: string): string {
  if (w.length <= 3) return w
  if (w.endsWith('oes') || w.endsWith('aes')) return `${w.slice(0, -3)}ao`
  if (w.endsWith('ais')) return `${w.slice(0, -2)}l`
  if (w.endsWith('eis')) return `${w.slice(0, -3)}el`
  if (w.endsWith('ies')) return `${w.slice(0, -3)}y`
  if (w.endsWith('ns')) return `${w.slice(0, -2)}m`
  if (/(res|zes|ches|shes)$/.test(w)) return w.slice(0, -2)
  if (/[^s]s$/.test(w)) return w.slice(0, -1)
  return w
}

/** Chave de som para o erro de digitação mais comum: serveja, camaraum, baude, meza, keijo. */
const sounds = new Map<string, string>()

export function sound(w: string): string {
  const known = sounds.get(w)
  if (known !== undefined) return known
  const s = spell(w)
  if (sounds.size < 20_000) sounds.set(w, s)
  return s
}

const spell = (w: string) =>
  stem(w)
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

/** De 0 a 1. Zero quer dizer palavra diferente. */
export function similar(a: string, b: string): number {
  if (a === b) return 1
  if (stem(a) === stem(b)) return 0.98
  const x = sound(a)
  const y = sound(b)
  if (x === y && x.length > 1) return 0.92
  const n = Math.min(x.length, y.length)
  const max = n >= 9 ? 2 : n >= 7 ? 1 : 0
  if (max === 0 || x[0] !== y[0]) return 0
  const d = distance(x, y, max)
  return d <= max ? 0.86 - d * 0.04 : 0
}
