import { decide, itemById, sizeFor, VENUES, type MenuItem, type Order, type OrderLine, type Person } from '@mesa/core'
import { ruleById } from '@mesa/core'
import type { Audience, Interpretation } from './contract.ts'

/** Uma amostra de cada tipo de álcool: quem não pode nenhum deles é "quem não bebe". */
const STRONG: MenuItem[] = (['beer', 'wine', 'cocktail', 'spirit'] as const).map(
  (d) => VENUES.flatMap((v) => v.items).find((i) => i.drink === d && i.alcohol === 'alcoholic') as MenuItem,
)

/** O motivo não importa e não sai daqui: lei, saúde, dieta e gosto dão a mesma resposta. */
export const drinksAlcohol = (p: Pick<Person, 'needs'>) => !p.needs.some((n) => STRONG.every((i) => ruleById(n).match(i).length > 0))

/** Troca "quem bebe" por pessoas. Isso acontece aqui, com o perfil, e não no interpretador. */
export function resolveAudience(a: Audience, item: MenuItem, people: readonly Person[], hostId: string): string[] {
  const kind = a.kind === 'unclear' ? (item.alcohol === 'alcoholic' ? 'drinkers' : 'table') : a.kind
  const base =
    kind === 'people'
      ? people.filter((p) => a.people.includes(p.id))
      : kind === 'me'
        ? people.filter((p) => p.id === hostId)
        : kind === 'drinkers'
          ? people.filter(drinksAlcohol)
          : kind === 'nonDrinkers'
            ? people.filter((p) => !drinksAlcohol(p))
            : people
  return base.filter((p) => !a.except.includes(p.id)).map((p) => p.id)
}

export interface Applied {
  order: Order
  /** linhas em que o sistema completou o que a frase não disse */
  assumed: { line: string; what: 'audience' | 'qty' }[]
}

/** Aplica a interpretação ao pedido. Nenhuma linha daqui decide quem pode comer. */
export function apply(order: Order, reading: Interpretation, people: readonly Person[], hostId: string): Applied {
  const lines: OrderLine[] = order.lines.map((l) => ({ ...l }))
  const assumed: Applied['assumed'] = []
  let n = lines.reduce((m, l) => Math.max(m, Number(l.id.slice(1)) || 0), 0)
  const removed = new Map<string, OrderLine>()

  for (const x of reading.intents) {
    if (x.op === 'remove') {
      const at = lines.findIndex((l) => l.item === x.item)
      if (at >= 0) removed.set(x.item, lines.splice(at, 1)[0] as OrderLine)
      continue
    }
    const item = itemById(x.item)
    const inherited = x.audience.kind === 'unclear' && x.replaces ? removed.get(x.replaces)?.audience : undefined
    const audience = inherited ?? resolveAudience(x.audience, item, people, hostId)
    if (!audience.length) continue
    const eaters = people.filter((p) => audience.includes(p.id) && decide(p, item).verdict === 'in').length
    const qty = x.each ? Math.max(1, eaters) : (x.qty ?? sizeFor(item, Math.max(1, eaters)))
    const same = lines.find((l) => l.item === x.item && l.audience.length === audience.length && l.audience.every((id) => audience.includes(id)))
    if (same) {
      same.qty += qty
      continue
    }
    const id = `l${++n}`
    lines.push({ id, item: x.item, qty, audience })
    if (x.audience.kind === 'unclear' && !inherited) assumed.push({ line: id, what: 'audience' })
    if (x.qty === null && !x.each) assumed.push({ line: id, what: 'qty' })
  }
  return { order: { ...order, lines }, assumed }
}
