import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import {
  bill,
  cover,
  decide,
  isMeal,
  itemById,
  payment,
  rankVenues,
  SAMPLE_BAR,
  settle,
  splitByWeight,
  splitEvenly,
  venueById,
  withoutFood,
  type Order,
} from '../src/index.ts'
import { situation } from './arb.ts'
import { oracle } from './oracle.ts'

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const everyone = SAMPLE_BAR.map((p) => p.id)

describe('quem come o quê', () => {
  it('nenhuma resposta, do anfitrião, da pessoa ou da cozinha, desfaz uma trava', () => {
    fc.assert(
      fc.property(situation, ({ people, order }) => {
        for (const s of settle(order, people))
          for (const id of s.eaters) expect(oracle(people.find((p) => p.id === id)!, s.item)).not.toBe('lock')
      }),
      { numRuns: 400 },
    )
  })

  it('só entra em item com restrição quem aceitou no próprio celular', () => {
    fc.assert(
      fc.property(situation, ({ people, order }) => {
        for (const s of settle(order, people))
          for (const id of s.eaters)
            if (decide(people.find((p) => p.id === id)!, s.item).verdict !== 'in') expect(s.line.choices?.[id]).toBe('accepted')
      }),
      { numRuns: 400 },
    )
  })

  it('quem recusa fica fora e quem não foi citado não aparece', () => {
    const order: Order = {
      venue: 'quintal',
      scene: 'bar',
      lines: [{ id: 'a', item: 'q-potatoes', qty: 1, audience: ['nina', 'ruan'], choices: { ruan: 'declined' } }],
    }
    const [line] = settle(order, SAMPLE_BAR)
    expect(line?.eaters).toEqual(['nina'])
    expect(Object.keys(line?.seats ?? {})).toEqual(['nina', 'ruan'])
  })

  it('se a cozinha diz que não garante, o prato sai de quem tem a trava e continua para os outros', () => {
    const base: Order = { venue: 'quintal', scene: 'bar', lines: [{ id: 'a', item: 'q-cassava', qty: 3, audience: everyone }] }
    expect(settle(base, SAMPLE_BAR)[0]?.eaters).toHaveLength(12)
    const refused = settle({ ...base, kitchen: { '4:a': 'no' } }, SAMPLE_BAR)[0]
    expect(refused?.eaters).not.toContain('igor')
    expect(refused?.eaters).toHaveLength(11)
    expect(refused?.seats.igor).toEqual({ mark: 'out', cause: 'kitchen' })
  })
})

describe('conta', () => {
  it('dividir em partes iguais fecha no centavo e ninguém paga mais que 1 centavo a mais', () => {
    fc.assert(
      fc.property(fc.nat(1_000_000), fc.integer({ min: 1, max: 30 }), fc.nat(50), (total, n, offset) => {
        const parts = splitEvenly(total, n, offset)
        expect(sum(parts)).toBe(total)
        expect(Math.max(...parts) - Math.min(...parts)).toBeLessThanOrEqual(1)
      }),
    )
  })

  it('dividir por peso fecha no centavo e respeita a proporção', () => {
    fc.assert(
      fc.property(fc.nat(1_000_000), fc.array(fc.nat(100_000), { minLength: 1, maxLength: 20 }), (total, weights) => {
        const parts = splitByWeight(total, weights)
        expect(sum(parts)).toBe(total)
        const w = sum(weights)
        if (w > 0) parts.forEach((x, i) => expect(Math.abs(x - (total * weights[i]!) / w)).toBeLessThan(1.000001))
      }),
    )
  })

  it('a soma das partes é igual ao total e ninguém paga pelo que não come', () => {
    fc.assert(
      fc.property(situation, ({ people, order }) => {
        const settled = settle(order, people)
        const b = bill(order, people, settled)
        expect(sum(b.people.map((p) => p.total))).toBe(b.total)
        expect(b.items - b.discount + b.delivery + b.tip).toBe(b.total)
        for (const p of b.people)
          for (const s of p.shares) expect(settled.find((x) => x.line.id === s.lineId)?.eaters).toContain(p.personId)
      }),
      { numRuns: 400 },
    )
  })

  it('o que a pessoa paga é igual ao que ela deve, e o vale nunca paga álcool', () => {
    fc.assert(
      fc.property(situation, ({ people, order }) => {
        const b = bill(order, people, settle(order, people))
        for (const p of people) {
          const mine = b.people.find((x) => x.personId === p.id)!
          const plan = payment(p, mine)
          expect(sum(plan.parts.map((x) => x.amount))).toBe(mine.total)
          const voucher = plan.parts.find((x) => x.method === 'voucher')?.amount ?? 0
          expect(voucher).toBeLessThanOrEqual(p.voucher ?? 0)
          expect(voucher).toBeLessThanOrEqual(sum(mine.shares.filter((s) => s.item.alcohol !== 'alcoholic').map((s) => s.amount)))
        }
      }),
      { numRuns: 400 },
    )
  })

  it('o balde conta 6 cervejas para o desconto', () => {
    const order: Order = { venue: 'quintal', scene: 'bar', lines: [{ id: 'a', item: 'q-bucket', qty: 1, audience: ['nina', 'ruan'] }] }
    const b = bill(order, SAMPLE_BAR, settle(order, SAMPLE_BAR))
    expect(b.promos).toEqual([{ id: 'beer', units: 6, pct: 10 }])
    expect(b.total).toBe(7490 - 749)
  })

  it('item que ninguém come sai da conta', () => {
    const order: Order = { venue: 'quintal', scene: 'bar', lines: [{ id: 'a', item: 'q-garlic-shrimp', qty: 1, audience: ['ayumi'] }] }
    const b = bill(order, SAMPLE_BAR, settle(order, SAMPLE_BAR))
    expect(b.total).toBe(0)
    expect(b.orphans).toEqual(['a'])
  })
})

describe('completar o pedido', () => {
  it('a sugestão alimenta quem estava sem prato, com o menor número de itens', () => {
    const order: Order = { venue: 'quintal', scene: 'bar', lines: [{ id: 'a', item: 'q-garlic-shrimp', qty: 3, audience: everyone }] }
    const hungry = withoutFood(settle(order, SAMPLE_BAR), SAMPLE_BAR).map((p) => p.id)
    expect(hungry).toEqual(['ayumi', 'igor', 'helena'])
    const c = cover(order, SAMPLE_BAR)
    expect(c.left).toEqual([])
    expect(c.items).toHaveLength(1)
    for (const { item, feeds } of c.items)
      for (const id of feeds) expect(decide(SAMPLE_BAR.find((p) => p.id === id)!, item).verdict).toBe('in')
  })

  it('nunca sugere um prato para quem não pode comer', () => {
    fc.assert(
      fc.property(situation, ({ people, order }) => {
        const c = cover(order, people, 2)
        for (const { item, feeds } of c.items) {
          expect(isMeal(item)).toBe(true)
          for (const id of feeds) expect(oracle(people.find((p) => p.id === id)!, item)).toBe('in')
        }
      }),
      { numRuns: 120 },
    )
  })
})

describe('onde pedir', () => {
  it('ordena pela pessoa com menos opções', () => {
    const r = rankVenues('bar', SAMPLE_BAR)
    for (let i = 1; i < r.length; i++) expect(r[i - 1]!.min).toBeGreaterThanOrEqual(r[i]!.min)
  })

  it('a contagem bate com a decisão prato a prato', () => {
    for (const r of rankVenues('bar', SAMPLE_BAR))
      for (const p of SAMPLE_BAR) {
        const n = venueById(r.venue.id).items.filter((i) => isMeal(i) && oracle(p, i) === 'in').length
        expect(r.options[p.id]).toBe(n)
      }
  })
})

it('os ids das mesas de exemplo existem no cardápio e nas regras', () => {
  expect(() => itemById('q-garlic-shrimp')).not.toThrow()
  for (const p of SAMPLE_BAR) expect(() => decide(p, itemById('q-garlic-shrimp'))).not.toThrow()
})
