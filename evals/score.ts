import { SAMPLE_BAR, SAMPLE_HOME, venueById } from '@mesa/core'
import { interpret } from '@mesa/language'
import { parseExpected, toParts, type Case } from './formato.ts'

const HOME = new Set(['forno9', 'nonna', 'kaigan', 'horta'])
const HOME_ONLY = SAMPLE_HOME.filter((p) => !SAMPLE_BAR.some((q) => q.id === p.id)).map((p) => p.id)

/** Três restaurantes servem às duas mesas. Neles, os nomes da frase dizem qual é. */
export const peopleOf = (venue: string, expected = '') =>
  HOME.has(venue) || HOME_ONLY.some((id) => new RegExp(`[@!,]${id}\\b`).test(expected)) ? SAMPLE_HOME : SAMPLE_BAR

export interface Row {
  category: string
  venue: string
  text: string
  /** item certo, quantidade certa, destino certo e nada a mais */
  exact: boolean
  items: boolean
  qty: boolean
  audience: boolean
  expected: string
  got: string
}

function score([category, venue, text, expected]: Case): Row {
  const want = parseExpected(expected)
  const got = toParts(interpret(text, venueById(venue), peopleOf(venue, expected)))
  const sameItems = want.items.size === got.items.size && [...want.items.keys()].every((k) => got.items.has(k))
  const sameUnknown = want.unknown.length === got.unknown.length && want.unknown.every((u) => got.unknown.includes(u))
  const shared = [...want.items].filter(([k]) => got.items.has(k))
  const qty = sameItems && shared.every(([k, v]) => got.items.get(k)?.qty === v.qty)
  const audience = sameItems && shared.every(([k, v]) => got.items.get(k)?.audience === v.audience)
  const show = [...got.items].map(([k, v]) => `${v.qty} ${k} @${v.audience}`.trim()).concat(got.unknown.map((u) => `?? ${u}`))
  return { category, venue, text, items: sameItems && sameUnknown, qty, audience, exact: sameItems && sameUnknown && qty && audience, expected, got: show.join('; ') }
}

export const run = (cases: Case[]) => cases.map(score)

export function summary(rows: Row[]) {
  const pct = (f: (r: Row) => boolean) => ({ right: rows.filter(f).length, total: rows.length })
  const byCategory = Object.fromEntries(
    [...new Set(rows.map((r) => r.category))].map((c) => {
      const some = rows.filter((r) => r.category === c)
      return [c, { right: some.filter((r) => r.exact).length, total: some.length }]
    }),
  )
  return { exact: pct((r) => r.exact), items: pct((r) => r.items), qty: pct((r) => r.qty), audience: pct((r) => r.audience), byCategory }
}
