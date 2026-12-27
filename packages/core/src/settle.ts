import type { MenuItem, Order, OrderLine, Person, Verdict } from './types.ts'
import { decide } from './decide.ts'
import { itemById, venueById } from './menus.ts'
import { traces } from './cross.ts'

export type Seat =
  | { mark: 'in'; via: 'rule' | 'consent' }
  | { mark: 'asked' }
  | { mark: 'out'; cause: 'rule' | 'declined' | 'kitchen' }

export interface SettledLine {
  line: OrderLine
  item: MenuItem
  /** só quem o pedido incluiu; quem não foi citado não aparece */
  seats: Record<string, Seat>
  verdicts: Record<string, Verdict>
  eaters: string[]
}

/** A pergunta à cozinha leva o número do lugar, nunca quem senta nele. */
export const questionId = (seat: number, lineId: string) => `${seat}:${lineId}`

/**
 * Junta regra, resposta da pessoa e resposta da cozinha em um estado por cadeira.
 * A trava é a primeira coisa testada e nada depois dela consegue desfazê-la.
 */
export function settle(order: Order, people: readonly Person[]): SettledLine[] {
  const byId = new Map(people.map((p, i) => [p.id, { person: p, number: i + 1 }]))
  const venue = venueById(order.venue)
  return order.lines.map((line) => {
    const item = itemById(line.item)
    const seats: SettledLine['seats'] = {}
    const verdicts: SettledLine['verdicts'] = {}
    for (const id of new Set(line.audience)) {
      const found = byId.get(id)
      if (!found) continue
      const { person, number } = found
      const { verdict } = decide(person, item)
      const choice = line.choices?.[id]
      verdicts[id] = verdict
      seats[id] = seat()

      function seat(): Seat {
        if (verdict === 'lock') {
          if (choice === 'asked') return { mark: 'asked' }
          return { mark: 'out', cause: choice === 'declined' ? 'declined' : 'rule' }
        }
        if (choice === 'declined') return { mark: 'out', cause: 'declined' }
        if (verdict !== 'in' && choice !== 'accepted') return choice === 'asked' ? { mark: 'asked' } : { mark: 'out', cause: 'rule' }
        const refused = order.kitchen?.[questionId(number, line.id)] === 'no' && traces(person, item, venue).length > 0
        if (refused) return { mark: 'out', cause: 'kitchen' }
        return { mark: 'in', via: verdict === 'in' ? 'rule' : 'consent' }
      }
    }
    const eaters = people.filter((p) => seats[p.id]?.mark === 'in').map((p) => p.id)
    return { line, item, seats, verdicts, eaters }
  })
}

/** Acompanhamento, sobremesa e bebida não contam como jantar: amendoim não alimenta ninguém. */
export const isMeal = (item: MenuItem) => item.section === 'share' || item.section === 'main'

/** Quem ainda não tem nenhum prato no pedido. */
export function withoutFood(settled: readonly SettledLine[], people: readonly Person[]): Person[] {
  const fed = new Set(settled.filter((s) => isMeal(s.item)).flatMap((s) => s.eaters))
  return people.filter((p) => !fed.has(p.id))
}

/** Unidades para servir um grupo: um prato que serve 4 vira 2 para 6 pessoas. */
export const sizeFor = (item: MenuItem, eaters: number) => Math.max(1, Math.ceil(eaters / item.serves))
