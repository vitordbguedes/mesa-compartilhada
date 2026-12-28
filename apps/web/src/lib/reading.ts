import { itemById, type Locale, type Order, type Person } from '@mesa/core'
import { resolveAudience, type Intent } from '@mesa/language'
import { say } from '../locale.tsx'
import type { Said } from '../table.tsx'

/** Quantas pessoas a frase alcança, antes de qualquer regra. */
export const decideAudience = (x: Intent, people: readonly Person[], hostId: string) => resolveAudience(x.audience, itemById(x.item), people, hostId).length

export interface Piece {
  from: number
  to: number
  kind: 'item' | 'who' | 'missing'
  note: string
}

/** O que foi lido em cada pedaço da frase, na ordem em que aparece. */
export function explain(said: Said, order: Order, people: readonly Person[], hostId: string, l: Locale): Piece[] {
  const pieces: Piece[] = []
  for (const x of said.reading.intents) {
    const [first, ...rest] = x.spans
    const line = order.lines.find((o) => said.lines.includes(o.id) && o.item === x.item)
    if (first) {
      const qty = line?.qty ?? x.qty
      const note =
        x.op === 'remove'
          ? say(l, 'sai do pedido', 'leaves the order', 'sale del pedido')
          : x.each
            ? say(l, 'um por pessoa', 'one each', 'uno por persona')
            : x.qty === null
              ? say(l, `calculei ${qty ?? 1}`, `worked out ${qty ?? 1}`, `calculé ${qty ?? 1}`)
              : `${x.qty}`
      pieces.push({ from: first[0], to: first[1], kind: 'item', note })
    }
    const who = decideAudience(x, people, hostId)
    rest.forEach((s, i) => {
      if (pieces.some((p) => p.from === s[0])) return
      pieces.push({
        from: s[0],
        to: s[1],
        kind: 'who',
        note:
          i === 0
            ? say(l, `${who} ${who === 1 ? 'pessoa' : 'pessoas'}`, `${who} ${who === 1 ? 'person' : 'people'}`, `${who} ${who === 1 ? 'persona' : 'personas'}`)
            : say(l, 'fica fora', 'left out', 'queda fuera'),
      })
    })
  }
  for (const u of said.reading.unresolved)
    pieces.push({
      from: u.span[0],
      to: u.span[1],
      kind: 'missing',
      note: u.reason === 'person' ? say(l, 'não está na mesa', 'not at the table', 'no está en la mesa') : say(l, 'não está no cardápio', 'not on the menu', 'no está en el menú'),
    })
  return pieces.sort((a, b) => a.from - b.from)
}
