import { VENUES, type Person, type Venue } from '@mesa/core'
import { toPortuguese } from './spanish.ts'
import { similar, stems, tokenize, type Token } from './text.ts'
import { AND, isFood, known } from './words.ts'

/** Palavras que ligam o nome do prato e podem faltar ou sobrar: "mandioca frita", "mandioca, a frita". */
const LINK = new Set(['de', 'da', 'do', 'das', 'dos', 'ao', 'a', 'com', 'c', 'na', 'no', 'em', 'of', 'with', 'in', 'the', 'o'])
/** Embalagem não identifica o prato. */
const PACK = new Set(['lata', 'can'])

interface Phrase {
  item: string
  words: string[]
  /** a frase original tem "e": alho e óleo */
  hasAnd: boolean
  /** nome oficial vence apelido no empate */
  official: boolean
}

export interface Lexicon {
  venue: string
  phrases: Phrase[]
}

/**
 * Toda palavra que está em algum cardápio, em qualquer idioma. Uma delas nunca é erro de digitação
 * de outra: sem isso, "fritas" lia "frutas" onde não há batata frita com esse nome.
 */
const REAL = new Set(
  VENUES.flatMap((v) => v.items).flatMap((i) =>
    [...Object.values(i.name), ...Object.values(i.aka ?? {}).flat()].flatMap((s) => tokenize(s).flatMap((t) => (t.sep ? [] : stems(t.norm)))),
  ),
)
const isReal = (w: string) => known(w) || isFood(w) || stems(w).some((x) => REAL.has(x))

/** O cardápio em português e inglês. Com `spanish`, entram também os nomes em espanhol. */
export function buildLexicon(venue: Venue, spanish = false): Lexicon {
  const phrases: Phrase[] = []
  const add = (item: string, text: string, official: boolean) => {
    const all = tokenize(text)
    const tokens = (spanish ? toPortuguese(all) : all).filter((t) => !t.sep)
    const words = tokens.map((t) => t.norm).filter((w) => !LINK.has(w) && !AND.has(w) && !PACK.has(w))
    if (words.length) phrases.push({ item, words, hasAnd: tokens.some((t) => AND.has(t.norm)), official })
  }
  for (const i of venue.items) {
    add(i.id, i.name.pt, true)
    add(i.id, i.name.en, true)
    for (const s of [...(i.aka?.pt ?? []), ...(i.aka?.en ?? [])]) add(i.id, s, false)
    if (!spanish) continue
    add(i.id, i.name.es, true)
    for (const s of i.aka?.es ?? []) add(i.id, s, false)
  }
  return { venue: venue.id, phrases }
}

export interface ItemMatch {
  item: string
  from: number
  /** índice do token depois do último usado */
  to: number
  score: number
  /** primeira palavra do nome, para completar "duas de calabresa e uma portuguesa" */
  head: string
}

/** Tenta casar uma frase do cardápio a partir do token `at`. `prefix` são palavras subentendidas. */
function matchAt(p: Phrase, tokens: readonly Token[], at: number, prefix: readonly string[]): ItemMatch | null {
  let i = at
  let score = 0
  let implied = 0
  for (let w = 0; w < p.words.length; w++) {
    const word = p.words[w] as string
    if (w < prefix.length) {
      if (similar(prefix[w] as string, word) < 0.9) return null
      implied++
      continue
    }
    let skipped = 0
    for (;;) {
      const t = tokens[i]
      if (!t || t.sep) return null
      const near = similar(t.norm, word)
      const s = near < 0.98 && isReal(t.norm) ? 0 : near
      if (s > 0) {
        score += s
        i++
        break
      }
      const link = LINK.has(t.norm) || (p.hasAnd && AND.has(t.norm))
      if (!link || (i === at && w === implied) || ++skipped > 2) return null
      i++
    }
  }
  return { item: p.item, from: at, to: i, score: score + (p.official ? 0.01 : 0), head: p.words[0] as string }
}

export function findItems(lex: Lexicon, tokens: readonly Token[], taken: readonly boolean[], prefix: readonly string[] = []): ItemMatch[] {
  const all: ItemMatch[] = []
  for (let at = 0; at < tokens.length; at++) {
    if (taken[at] || tokens[at]?.sep || LINK.has(tokens[at]?.norm ?? '')) continue
    for (const p of lex.phrases) {
      if (p.words.length <= prefix.length) continue
      const m = matchAt(p, tokens, at, prefix)
      if (m && m.score / (p.words.length - prefix.length) >= 0.8) all.push(m)
    }
  }
  all.sort((a, b) => b.score - a.score || a.from - b.from)
  const used = [...taken]
  const out: ItemMatch[] = []
  for (const m of all) {
    let free = true
    for (let i = m.from; i < m.to; i++) if (used[i]) free = false
    if (!free) continue
    for (let i = m.from; i < m.to; i++) used[i] = true
    out.push(m)
  }
  return out.sort((a, b) => a.from - b.from)
}

export function findPerson(people: readonly Pick<Person, 'id' | 'name'>[], token: Token): string | null {
  let best: { id: string; s: number } | null = null
  for (const p of people) {
    const first = tokenize(p.name)[0]
    if (!first) continue
    const s = similar(token.norm, first.norm)
    if (s > (best?.s ?? 0)) best = { id: p.id, s }
  }
  return best && best.s >= 0.8 ? best.id : null
}
