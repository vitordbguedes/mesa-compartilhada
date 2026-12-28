import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { allergensOf, kitchenView, LEVEL, RULES, selfView, settle, tableView, type Person } from '../src/index.ts'
import { situation } from './arb.ts'

/**
 * Regras com o mesmo efeito no prato e motivos diferentes. Trocar uma pela outra muda a vida da
 * pessoa e não pode mudar nada do que os outros veem. É o teste de não interferência: se alguma
 * informação do motivo escapar para a mesa ou para a cozinha, as duas saídas ficam diferentes.
 */
const DISGUISE: Record<string, string> = {
  'health.noAlcohol': 'drink.noAlcohol',
  'law.driver': 'drink.noAlcohol',
  'health.noRaw': 'taste.raw',
  'allergy.milk': 'diet.noLactose',
  'allergy.egg': 'diet.noEgg',
  'allergy.gluten': 'diet.noGluten',
}

const swap = (people: Person[], only: (id: string) => boolean): Person[] =>
  people.map((p) => ({ ...p, needs: p.needs.map((n) => (only(n) && DISGUISE[n]) || n) }))

describe('o que cada um vê', () => {
  it('a mesa não distingue alergia, saúde, lei e gosto', () => {
    fc.assert(
      fc.property(situation, ({ people, order }) => {
        // sem respostas, porque aceitar é justamente o que as regras tratam de forma diferente
        const clean = { ...order, kitchen: {}, lines: order.lines.map((l) => ({ ...l, choices: {} })) }
        expect(tableView(clean, swap(people, () => true))).toEqual(tableView(clean, people))
      }),
      { numRuns: 400 },
    )
  })

  it('perguntar também não revela a trava: a marca é a mesma para todos', () => {
    fc.assert(
      fc.property(situation, ({ people, order }) => {
        const asked = { ...order, kitchen: {}, lines: order.lines.map((l) => ({ ...l, choices: Object.fromEntries(l.audience.map((id) => [id, 'asked' as const])) })) }
        expect(tableView(asked, swap(people, () => true))).toEqual(tableView(asked, people))
      }),
      { numRuns: 300 },
    )
  })

  it('a cozinha não distingue saúde, lei e gosto: só recebe alergia', () => {
    fc.assert(
      fc.property(situation, ({ people, order }) => {
        const clean = { ...order, lines: order.lines.map((l) => ({ ...l, choices: {} })) }
        const other = swap(people, (id) => !id.startsWith('allergy.'))
        expect(kitchenView(clean, other)).toEqual(kitchenView(clean, people))
      }),
      { numRuns: 400 },
    )
  })

  it('nenhum id de regra, nível ou nome escapa', () => {
    const words = [...RULES.map((r) => r.id), ...RULES.flatMap((r) => [r.label.pt, r.label.es]), ...Object.values(LEVEL).flatMap((l) => [`"${l.pt}"`, `"${l.en}"`, `"${l.es}"`])]
    fc.assert(
      fc.property(situation, ({ people, order }) => {
        const table = JSON.stringify(tableView(order, people))
        const kitchen = JSON.stringify(kitchenView(order, people))
        for (const w of words) {
          expect(table).not.toContain(w)
          expect(kitchen).not.toContain(w)
        }
        for (const p of people) {
          expect(kitchen).not.toContain(`"${p.name}"`)
          expect(kitchen).not.toContain(`"${p.id}`)
        }
      }),
      { numRuns: 300 },
    )
  })

  it('cada pessoa vê o próprio motivo e só o próprio', () => {
    fc.assert(
      fc.property(situation, ({ people, order }) => {
        for (const p of people) {
          const mine = selfView(order, people, p.id)
          for (const l of mine.lines) if (l.mark === 'out' && l.can.length === 0) expect(l.reasons.length).toBeGreaterThan(0)
        }
      }),
      { numRuns: 100 },
    )
  })
})

describe('protocolo da cozinha', () => {
  it('toda pessoa com alergia que come algo da cozinha aparece no aviso, com tudo o que evitar', () => {
    fc.assert(
      fc.property(situation, ({ people, order }) => {
        const settled = settle(order, people)
        const t = kitchenView(order, people)
        people.forEach((p, i) => {
          const avoid = allergensOf(p)
          const plate = t.plates.find((x) => x.seat === i + 1)
          if (!avoid.length) return expect(plate).toBeUndefined()
          expect(plate?.avoid).toEqual(avoid)
          const cooked = settled.filter((s) => s.eaters.includes(p.id) && s.item.station !== 'sealed').map((s) => s.line.id)
          expect(plate?.dishes.map((d) => d.lineId)).toEqual(cooked)
        })
      }),
      { numRuns: 400 },
    )
  })

  it('todo prato que leva o alergênico de alguém da mesa vem marcado com o lugar', () => {
    fc.assert(
      fc.property(situation, ({ people, order }) => {
        const settled = settle(order, people)
        for (const l of kitchenView(order, people).lines) {
          const item = settled.find((s) => s.line.id === l.lineId)!.item
          people.forEach((p, i) => {
            const clash = allergensOf(p).some((a) => item.contains.includes(a))
            expect(l.keepAway.includes(i + 1)).toBe(clash)
          })
        }
      }),
      { numRuns: 300 },
    )
  })

  it('quem espera a cozinha sabe disso: a via da pessoa e a da cozinha falam da mesma pergunta', () => {
    fc.assert(
      fc.property(situation, ({ people, order }) => {
        const { questions } = kitchenView(order, people)
        people.forEach((p, i) => {
          for (const l of selfView(order, people, p.id).lines) {
            const q = questions.find((x) => x.id === `${i + 1}:${l.id}`)
            const state = !q || l.mark !== 'in' ? undefined : q.answer === 'yes' ? 'confirmed' : 'waiting'
            expect(l.kitchen).toBe(state)
          }
        })
      }),
      { numRuns: 300 },
    )
  })
})
