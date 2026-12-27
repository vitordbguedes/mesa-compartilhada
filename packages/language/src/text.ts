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

const PATTERN = /0[.,]0\s?%?|\d+|[\p{L}]+(?:['’][\p{L}]+)?|[,.;:!?\n]/gu

export function tokenize(text: string): Token[] {
  return [...text.matchAll(PATTERN)].map((m) => {
    const raw = m[0]
    const zero = /^0[.,]0/.test(raw)
    return {
      raw,
      norm: zero ? 'zero' : fold(raw).replace(/['’]/g, ''),
      span: [m.index, m.index + raw.length],
      sep: /^[,.;:!?\n]$/.test(raw),
    }
  })
}

/** Singular aproximado em português e inglês. Erra em palavra rara, e o som corrige. */
export function stem(w: string): string {
  if (w.length <= 3) return w
  if (/(oes|aes)$/.test(w)) return `${w.slice(0, -3)}ao`
  if (/ais$/.test(w)) return `${w.slice(0, -2)}l`
  if (/eis$/.test(w)) return `${w.slice(0, -3)}el`
  if (/ies$/.test(w)) return `${w.slice(0, -3)}y`
  if (/ns$/.test(w)) return `${w.slice(0, -2)}m`
  if (/(res|zes|ches|shes)$/.test(w)) return w.slice(0, -2)
  if (/[^s]s$/.test(w)) return w.slice(0, -1)
  return w
}

/** Chave de som para o erro de digitação mais comum: serveja, camaraum, baude, meza, keijo. */
export function sound(w: string): string {
  return stem(w)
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
}

/** Distância de edição com troca de letras vizinhas, limitada: acima de `max` devolve max + 1. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let before: number[] = []
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1]
      let d = Math.min((prev[j] as number) + 1, (row[j - 1] as number) + 1, (prev[j - 1] as number) + (same ? 0 : 1))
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
  const max = n >= 8 ? 2 : n >= 5 ? 1 : 0
  if (max === 0 || x[0] !== y[0]) return 0
  const d = distance(x, y, max)
  return d <= max ? 0.86 - d * 0.04 : 0
}
