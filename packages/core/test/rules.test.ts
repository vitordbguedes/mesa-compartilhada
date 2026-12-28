import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { decide, explain, itemById, LEVELS, RULES, strength, traces, VENUES, venueById, type Person } from '../src/index.ts'
import { KNOWN, oracle } from './oracle.ts'

const ITEMS = VENUES.flatMap((v) => v.items)
const ruleIds = RULES.map((r) => r.id)
const needs = fc.uniqueArray(fc.constantFrom(...ruleIds), { maxLength: 8 })
const item = fc.constantFrom(...ITEMS)

describe('catálogo de regras', () => {
  it('tem ids únicos, texto nas três línguas e fundamento', () => {
    expect(new Set(ruleIds).size).toBe(RULES.length)
    for (const r of RULES) {
      expect(LEVELS).toContain(r.level)
      for (const t of [r.label, r.basis]) {
        expect(t.pt.length).toBeGreaterThan(3)
        expect(t.en.length).toBeGreaterThan(3)
        expect(t.es.length).toBeGreaterThan(3)
      }
    }
  })

  it('alergia, lei e saúde sempre travam; dieta sempre pede aceite; bebida e gosto só sugerem', () => {
    const expected = { allergy: 'lock', law: 'lock', health: 'lock', diet: 'ask', drink: 'suggest', taste: 'suggest' }
    for (const r of RULES) expect(r.behavior, r.id).toBe(expected[r.level])
  })

  it('toda regra pega pelo menos um item e nenhuma pega todos', () => {
    for (const r of RULES) {
      const n = ITEMS.filter((i) => r.match(i).length > 0).length
      expect(n, r.id).toBeGreaterThan(0)
      expect(n, r.id).toBeLessThan(ITEMS.length)
    }
  })

  it('concorda com o oráculo em todos os pares regra e item', () => {
    expect([...KNOWN].sort()).toEqual([...ruleIds].sort())
    for (const r of RULES)
      for (const i of ITEMS) expect(decide({ needs: [r.id] }, i).verdict, `${r.id} x ${i.id}`).toBe(oracle({ needs: [r.id] }, i))
  })
})

describe('decisão', () => {
  it('é determinística e não depende da ordem das marcações', () => {
    fc.assert(
      fc.property(needs, item, fc.integer(), (n, i, k) => {
        const turned = n.length ? [...n.slice(k % n.length), ...n.slice(0, k % n.length)] : n
        const a = decide({ needs: n }, i)
        const b = decide({ needs: turned }, i)
        expect(b).toEqual(a)
      }),
    )
  })

  it('marcar mais uma regra nunca libera um item', () => {
    fc.assert(
      fc.property(needs, fc.constantFrom(...ruleIds), item, (n, extra, i) => {
        expect(strength(decide({ needs: [...n, extra] }, i).verdict)).toBeGreaterThanOrEqual(strength(decide({ needs: n }, i).verdict))
      }),
    )
  })

  it('traz o motivo mais forte primeiro e uma frase nas três línguas', () => {
    fc.assert(
      fc.property(needs, item, (n, i) => {
        const { hits, verdict } = decide({ needs: n }, i)
        expect(verdict === 'in').toBe(hits.length === 0)
        const order = hits.map((h) => LEVELS.indexOf(h.rule.level))
        expect(order).toEqual([...order].sort((a, b) => a - b))
        for (const h of hits) {
          expect(explain(h, i).pt).toMatch(/\.$/)
          expect(explain(h, i).en).toMatch(/\.$/)
          expect(explain(h, i).es).toMatch(/\.$/)
        }
      }),
    )
  })
})

describe('casos que a mesa de verdade traz', () => {
  const p = (...n: string[]): Pick<Person, 'needs'> => ({ needs: n })
  const v = (person: Pick<Person, 'needs'>, id: string) => decide(person, itemById(id)).verdict

  it('alergia a camarão trava qualquer prato com crustáceo, mas não o polvo', () => {
    expect(v(p('allergy.crustaceans'), 'q-garlic-shrimp')).toBe('lock')
    expect(v(p('allergy.crustaceans'), 'n-seafood')).toBe('lock')
    expect(v(p('allergy.crustaceans'), 'm-octopus-rice')).toBe('in')
  })

  it('alergia ao leite trava; evitar lactose pede aceite', () => {
    expect(v(p('allergy.milk'), 'q-mushrooms')).toBe('lock')
    expect(v(p('diet.noLactose'), 'q-mushrooms')).toBe('ask')
  })

  it('quem dirige toma cerveja 0,0%; menor de idade não', () => {
    expect(v(p('law.driver'), 'q-long-neck')).toBe('lock')
    expect(v(p('law.driver'), 'q-zero-beer')).toBe('in')
    expect(v(p('law.minor'), 'q-zero-beer')).toBe('lock')
  })

  it('cerveja 0,0% leva cevada: trava para quem não pode glúten', () => {
    expect(v(p('allergy.gluten'), 'q-zero-beer')).toBe('lock')
    expect(v(p('allergy.gluten'), 'q-gf-beer')).toBe('in')
  })

  it('halal pede aceite para carne sem certificação e libera a certificada', () => {
    expect(v(p('diet.halal'), 'q-fried-chicken')).toBe('ask')
    expect(v(p('diet.halal'), 'l-chicken-kafta')).toBe('in')
  })

  it('kosher separa carne e leite no mesmo prato', () => {
    const hits = decide(p('diet.kosher'), itemById('q-lasagna')).hits
    expect(hits[0]?.because).toContain('meatAndMilk')
  })
})

describe('traço na cozinha', () => {
  it('mandioca frita não leva glúten, mas divide a fritadeira com quem leva', () => {
    expect(traces({ needs: ['allergy.gluten'] }, itemById('q-cassava'), venueById('quintal'))).toEqual(['gluten'])
  })

  it('fritadeira exclusiva e item lacrado não geram dúvida', () => {
    expect(traces({ needs: ['allergy.gluten'] }, itemById('b-fries'), venueById('brasa'))).toEqual([])
    expect(traces({ needs: ['allergy.gluten'] }, itemById('q-gf-beer'), venueById('quintal'))).toEqual([])
  })

  it('dieta e gosto não chegam à cozinha', () => {
    expect(traces({ needs: ['diet.noGluten', 'taste.garlic'] }, itemById('q-cassava'), venueById('quintal'))).toEqual([])
  })
})

describe('cardápios', () => {
  it('prato com crustáceo, molusco ou peixe diz a espécie', () => {
    for (const i of ITEMS)
      if (i.contains.some((c) => c === 'crustaceans' || c === 'molluscs' || c === 'fish')) expect(i.species?.pt && i.species?.en && i.species?.es, i.id).toBeTruthy()
  })

  it('preço, porção e textos existem em todos os itens', () => {
    for (const i of ITEMS) {
      expect(Number.isInteger(i.price) && i.price > 0, i.id).toBe(true)
      expect(i.serves, i.id).toBeGreaterThan(0)
      for (const t of [i.name, i.about]) expect(t.pt && t.en && t.es, i.id).toBeTruthy()
    }
  })
})
