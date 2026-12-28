import type { MenuItem, Order, PayMethod, Person, PromoId, Text } from './types.ts'
import type { SettledLine } from './settle.ts'
import { splitByWeight, splitEvenly } from './split.ts'
import { venueById } from './menus.ts'

/** Desconto por quantidade. As faixas são hipótese do protótipo, não preço de mercado. */
export const PROMOS: Record<PromoId, { label: Text; tiers: { min: number; pct: number }[] }> = {
  beer: { label: { pt: 'cervejas', en: 'beers', es: 'cervezas' }, tiers: [{ min: 6, pct: 10 }, { min: 12, pct: 15 }] },
  soda: { label: { pt: 'refrigerantes', en: 'sodas', es: 'refrescos' }, tiers: [{ min: 6, pct: 10 }, { min: 12, pct: 15 }] },
  pizza: { label: { pt: 'pizzas', en: 'pizzas', es: 'pizzas' }, tiers: [{ min: 3, pct: 10 }, { min: 5, pct: 15 }] },
  taco: { label: { pt: 'porções de taco', en: 'taco plates', es: 'raciones de taco' }, tiers: [{ min: 4, pct: 10 }, { min: 8, pct: 15 }] },
  cocktail: { label: { pt: 'drinks', en: 'cocktails', es: 'cócteles' }, tiers: [{ min: 4, pct: 10 }, { min: 8, pct: 15 }] },
}

export interface Share {
  lineId: string
  item: MenuItem
  /** centavos desta pessoa neste item, já com desconto */
  amount: number
  /** entre quantas pessoas o item foi dividido */
  among: number
}

export interface PersonBill {
  personId: string
  shares: Share[]
  items: number
  delivery: number
  tip: number
  total: number
}

export interface Bill {
  people: PersonBill[]
  /** soma dos itens antes do desconto */
  items: number
  discount: number
  delivery: number
  tip: number
  total: number
  promos: { id: PromoId; units: number; pct: number }[]
  /** itens que ninguém come: saem da conta e o app avisa */
  orphans: string[]
}

export function bill(order: Order, people: readonly Person[], settled: readonly SettledLine[]): Bill {
  const charged = settled.filter((s) => s.eaters.length > 0)
  const units = new Map<PromoId, number>()
  for (const { item, line } of charged)
    if (item.promo) units.set(item.promo, (units.get(item.promo) ?? 0) + line.qty * (item.units ?? 1))
  const promos = [...units].flatMap(([id, n]) => {
    const tier = PROMOS[id].tiers.findLast((t) => n >= t.min)
    return tier ? [{ id, units: n, pct: tier.pct }] : []
  })
  const pct = new Map(promos.map((p) => [p.id, p.pct]))

  const bills = new Map<string, PersonBill>(
    people.map((p) => [p.id, { personId: p.id, shares: [], items: 0, delivery: 0, tip: 0, total: 0 }]),
  )
  let items = 0
  let discount = 0
  charged.forEach(({ item, line, eaters }, index) => {
    const gross = item.price * line.qty
    const off = item.promo ? Math.round((gross * (pct.get(item.promo) ?? 0)) / 100) : 0
    items += gross
    discount += off
    const parts = splitEvenly(gross - off, eaters.length, index)
    eaters.forEach((id, i) => {
      const b = bills.get(id) as PersonBill
      const amount = parts[i] as number
      b.shares.push({ lineId: line.id, item, amount, among: eaters.length })
      b.items += amount
    })
  })

  const payers = [...bills.values()].filter((b) => b.shares.length > 0)
  const delivery = order.scene === 'home' && payers.length > 0 ? venueById(order.venue).deliveryFee : 0
  const tip = payers.length > 0 ? Math.round(((items - discount) * (order.tip ?? 0)) / 100) : 0
  const deliveryParts = splitEvenly(delivery, payers.length)
  const tipParts = splitByWeight(tip, payers.map((b) => b.items))
  payers.forEach((b, i) => {
    b.delivery = deliveryParts[i] as number
    b.tip = tipParts[i] as number
    b.total = b.items + b.delivery + b.tip
  })

  return {
    people: people.map((p) => bills.get(p.id) as PersonBill),
    items,
    discount,
    delivery,
    tip,
    total: items - discount + delivery + tip,
    promos,
    orphans: settled.filter((s) => s.eaters.length === 0).map((s) => s.line.id),
  }
}

export interface Payment {
  parts: { method: PayMethod; amount: number }[]
  note?: Text
}

/** O vale-refeição paga comida e bebida sem álcool. O resto vai para o Pix ou o cartão, sem ninguém fazer conta. */
export function payment(person: Person, b: PersonBill): Payment {
  const method = person.wallet ?? 'pix'
  if (b.total === 0) return { parts: [] }
  if (method !== 'voucher') return { parts: [{ method, amount: b.total }] }
  const eligible = b.shares.filter((s) => s.item.alcohol !== 'alcoholic').reduce((a, s) => a + s.amount, 0)
  const covered = Math.min(eligible, person.voucher ?? 0)
  const rest = b.total - covered
  const parts: Payment['parts'] = []
  if (covered > 0) parts.push({ method: 'voucher', amount: covered })
  if (rest > 0) parts.push({ method: 'pix', amount: rest })
  const short = (person.voucher ?? 0) < eligible
  return {
    parts,
    ...(rest > 0
      ? {
          note: short
            ? { pt: 'O saldo do vale não cobriu toda a comida.', en: 'The voucher balance did not cover all the food.', es: 'El saldo del vale no cubrió toda la comida.' }
            : { pt: 'O vale paga a comida. Álcool, gorjeta e entrega ficam no Pix.', en: 'The voucher pays for food. Alcohol, tip and delivery go to Pix.', es: 'El vale paga la comida. El alcohol, la propina y la entrega van por Pix.' },
        }
      : {}),
  }
}
