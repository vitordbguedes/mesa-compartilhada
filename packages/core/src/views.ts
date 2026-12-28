import type { Order, Person, Text } from './types.ts'
import { decide, explain } from './decide.ts'
import { questionId, settle, withoutFood, type SettledLine } from './settle.ts'
import { traces } from './cross.ts'
import { venueById } from './menus.ts'
import { bill, payment, type Bill, type Payment, type PersonBill } from './bill.ts'
import { ticket, type Ticket } from './kitchen.ts'

/**
 * Três leitores, três documentos.
 *
 * A mesa vê quem está em cada prato. A cozinha vê o que manter longe de qual lugar. Só a própria
 * pessoa vê o motivo. O motivo não é escondido na tela: ele não entra no dado que sai daqui.
 */

export type Mark = 'in' | 'out' | 'asked'

export interface TableView {
  lines: { id: string; name: Text; qty: number; seats: { person: string; mark: Mark }[] }[]
  /** quem ainda não tem comida, para o anfitrião completar o pedido sem perguntar o porquê */
  hungry: string[]
  total: number
}

export function tableView(order: Order, people: readonly Person[], settled = settle(order, people)): TableView {
  return {
    lines: settled.map(({ line, item, seats }) => ({
      id: line.id,
      name: item.name,
      qty: line.qty,
      seats: people.flatMap((p) => {
        const s = seats[p.id]
        return s ? [{ person: p.id, mark: s.mark }] : []
      }),
    })),
    hungry: withoutFood(settled, people).map((p) => p.id),
    total: bill(order, people, settled).total,
  }
}

export const kitchenView = (order: Order, people: readonly Person[], settled = settle(order, people)): Ticket =>
  ticket(order, people, settled)

export interface SelfLine {
  id: string
  name: Text
  mark: Mark
  /** por que ficou fora ou o que precisa decidir; só existe nesta visão */
  reasons: Text[]
  /** o que a pessoa pode fazer aqui */
  can: ('accept' | 'decline')[]
  /** existe risco de traço no preparo: a cozinha ainda deve a resposta ou já confirmou */
  kitchen?: 'waiting' | 'confirmed'
}

export interface SelfView {
  lines: SelfLine[]
  bill: PersonBill
  payment: Payment
}

const KITCHEN_NO: Text = {
  pt: 'A cozinha respondeu que não consegue garantir o preparo separado.',
  en: 'The kitchen said it cannot guarantee separate preparation.',
  es: 'La cocina respondió que no puede garantizar la preparación por separado.',
}

export function selfView(
  order: Order,
  people: readonly Person[],
  me: string,
  settled = settle(order, people),
  total: Bill = bill(order, people, settled),
): SelfView {
  const seatNumber = people.findIndex((p) => p.id === me) + 1
  const person = people[seatNumber - 1]
  if (!person) throw new Error(`Pessoa fora da mesa: ${me}`)
  const venue = venueById(order.venue)
  const mine = total.people.find((b) => b.personId === me) as PersonBill
  return {
    lines: settled.flatMap((s) => {
      const seat = s.seats[me]
      if (!seat) return []
      const { verdict, hits } = decide(person, s.item)
      const reasons = hits.map((h) => explain(h, s.item))
      if (seat.mark === 'out' && seat.cause === 'kitchen') reasons.push(KITCHEN_NO)
      const can: SelfLine['can'] = []
      if (verdict !== 'lock' && seat.mark !== 'in' && !(seat.mark === 'out' && seat.cause === 'kitchen')) can.push('accept')
      if (seat.mark !== 'out') can.push('decline')
      const line: SelfLine = { id: s.line.id, name: s.item.name, mark: seat.mark, reasons, can }
      if (seat.mark === 'in' && traces(person, s.item, venue).length > 0)
        line.kitchen = order.kitchen?.[questionId(seatNumber, s.line.id)] === 'yes' ? 'confirmed' : 'waiting'
      return [line]
    }),
    bill: mine,
    payment: payment(person, mine),
  }
}

export type { SettledLine }
