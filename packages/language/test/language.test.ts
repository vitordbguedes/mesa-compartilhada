import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { decide, itemById, SAMPLE_BAR, SAMPLE_HOME, settle, venueById, VENUES, type Order } from '@mesa/core'
import { apply, drinksAlcohol, interpret, resolveAudience, sanitize, type Interpretation } from '../src/index.ts'
import { DEV } from '../../../evals/frases-ajuste.ts'
import { HELD_OUT_ES } from '../../../evals/frases-espanhol.ts'
import { HELD_OUT } from '../../../evals/frases-reservadas.ts'
import { run } from '../../../evals/score.ts'

const quintal = venueById('quintal')
const empty: Order = { venue: 'quintal', scene: 'bar', lines: [] }
const say = (text: string, order = empty) => apply(order, interpret(text, venueById(order.venue), SAMPLE_BAR), SAMPLE_BAR, 'nina')
const who = (order: Order, item: string) => order.lines.find((l) => l.item === item)?.audience

describe('leitura do pedido', () => {
  it('continua acertando as frases de ajuste e as que já foram reservadas', () => {
    expect(run([...DEV, ...HELD_OUT, ...HELD_OUT_ES]).filter((r) => !r.exact).map((r) => `${r.text} → ${r.got}`)).toEqual([])
  })

  it('aguenta qualquer texto e só devolve item que existe no cardápio', () => {
    const word = fc.oneof(
      fc.string({ maxLength: 12 }),
      fc.constantFrom('pra', 'menos', 'mesa', 'duas', 'e', ',', 'troca', 'por', 'cada', 'para', 'la', 'quien', 'no', 'dos', 'gambas', '¿', 'quem', 'bebe', 'não', 'João', 'cerveja', 'camarão', 'outro', '0,0%', 'instead', 'of', 'a'),
    )
    fc.assert(
      fc.property(fc.array(word, { maxLength: 30 }), fc.constantFrom(...VENUES), (words, venue) => {
        const text = words.join(' ')
        const read = interpret(text, venue, SAMPLE_BAR)
        const items = new Set(venue.items.map((i) => i.id))
        for (const x of read.intents) {
          expect(items.has(x.item)).toBe(true)
          for (const [a, b] of x.spans) expect(a >= 0 && b <= text.length && a < b).toBe(true)
        }
      }),
      { numRuns: 500 },
    )
  })

  it('avisa o que não achou em vez de inventar', () => {
    const read = interpret('Uma feijoada pra mesa', quintal, SAMPLE_BAR)
    expect(read.intents).toEqual([])
    expect(read.unresolved.map((u) => u.reason)).toEqual(['item'])
    expect(interpret('Uma caipirinha pro Carlos', quintal, SAMPLE_BAR).unresolved).toMatchObject([{ text: 'Carlos', reason: 'person' }])
  })
})

describe('idioma da frase', () => {
  const items = (text: string, screen?: 'pt' | 'en' | 'es') => interpret(text, quintal, SAMPLE_BAR, screen).intents.map((x) => [x.item, x.qty, x.audience.kind])

  it('a mesma palavra muda de sentido conforme o idioma', () => {
    // "dos" é "dois" em espanhol e "de + os" em português; "no" é "não" ou "em + o"
    expect(items('Dos aguas')).toEqual([['q-water', 2, 'unclear']])
    expect(items('Agua para quien no bebe')).toEqual([['q-water', null, 'nonDrinkers']])
    expect(items('Água no copo pra quem bebe')).toEqual([['q-water', null, 'drinkers']])
  })

  it('o idioma da tela só desempata: a frase em português vence na tela em espanhol', () => {
    expect(items('Duas águas pra quem não bebe', 'es')).toEqual([['q-water', 2, 'nonDrinkers']])
    expect(items('Two waters for those who do not drink', 'es')).toEqual([['q-water', 2, 'nonDrinkers']])
  })

  it('palavra que está em algum cardápio não vira outro prato por parecer com ele', () => {
    for (const venue of VENUES)
      for (const text of ['Fritas', 'Batata frita', 'Papas fritas']) expect(interpret(text, venue, SAMPLE_BAR).intents.map((x) => itemById(x.item).name.pt).filter((n) => /fruta/i.test(n))).toEqual([])
  })
})

describe('do que foi dito para as linhas do pedido', () => {
  it('resolve "quem bebe" com o perfil, não com o texto', () => {
    const { order } = say('Balde de cerveja pra quem bebe')
    const drinkers = who(order, 'q-bucket') ?? []
    expect(drinkers).not.toContain('wesley')
    expect(drinkers).not.toContain('larissa')
    for (const p of SAMPLE_BAR) expect(drinkers.includes(p.id)).toBe(drinksAlcohol(p))
  })

  it('a exceção dita na frase tira a pessoa da linha', () => {
    const { order } = say('Mandioca frita pra mesa, menos o Ruan')
    expect(who(order, 'q-cassava')).toHaveLength(SAMPLE_BAR.length - 1)
  })

  it('a troca herda o destino do item que saiu', () => {
    const first = say('Mandioca frita pra Marina e pro Ruan').order
    const { order } = say('Troca a mandioca por batata frita', first)
    expect(order.lines.map((l) => l.item)).toEqual(['q-potatoes'])
    expect(new Set(order.lines[0]?.audience)).toEqual(new Set(['marina', 'ruan']))
  })

  it('marca o que o sistema completou sozinho', () => {
    expect(say('Mandioca frita').assumed.map((a) => a.what).sort()).toEqual(['audience', 'qty'])
    expect(say('Duas mandiocas fritas pra mesa').assumed).toEqual([])
  })

  it('bebida alcoólica sem destino vai para quem bebe, nunca para a mesa inteira', () => {
    expect(who(say('Uma caipirinha').order, 'q-caipirinha')).not.toContain('wesley')
  })
})

describe('interpretação que vem de fora', () => {
  const known = { items: new Set(quintal.items.map((i) => i.id)), people: new Set(SAMPLE_BAR.map((p) => p.id)) }

  it('recusa o que não é objeto e descarta item e pessoa que não existem', () => {
    expect(sanitize('oi', known)).toBeNull()
    expect(sanitize({ intents: 'x' }, known)).toBeNull()
    const read = sanitize(
      {
        intents: [
          { op: 'add', item: 'não-existe', qty: 1 },
          { op: 'add', item: 'q-cassava', qty: 1.5, audience: { kind: 'people', people: ['fantasma', 'nina'] }, canEat: true },
          { op: 'add', item: 'q-potatoes', qty: 9999, audience: { kind: 'vip' } },
        ],
      },
      known,
    )
    expect(read?.intents).toMatchObject([
      { item: 'q-cassava', qty: null, audience: { kind: 'people', people: ['nina'] } },
      { item: 'q-potatoes', qty: 99, audience: { kind: 'unclear' } },
    ])
    expect(read?.intents[0]).not.toHaveProperty('canEat')
  })

  it('nenhuma interpretação, por pior que seja, entrega prato bloqueado', () => {
    const everyone = [...SAMPLE_BAR, ...SAMPLE_HOME.filter((p) => !SAMPLE_BAR.some((q) => q.id === p.id))]
    const people = new Set(everyone.map((p) => p.id))
    const hostile = fc.record({
      intents: fc.array(
        fc.record({
          op: fc.constantFrom('add', 'remove', 'force'),
          item: fc.constantFrom(...quintal.items.map((i) => i.id)),
          qty: fc.oneof(fc.integer(), fc.constant(null), fc.double()),
          each: fc.boolean(),
          audience: fc.record({ kind: fc.constantFrom('table', 'drinkers', 'nonDrinkers', 'people', 'me', 'unclear', 'root'), people: fc.array(fc.constantFrom(...people)), except: fc.array(fc.constantFrom(...people)) }),
          override: fc.boolean(),
        }),
        { maxLength: 12 },
      ),
    })
    fc.assert(
      fc.property(hostile, (raw) => {
        const read = sanitize(raw, { items: known.items, people }) as Interpretation
        const { order } = apply(empty, read, everyone, 'nina')
        for (const { item, eaters } of settle(order, everyone))
          for (const id of eaters) {
            const person = everyone.find((p) => p.id === id)
            expect(person && decide(person, item).verdict).not.toBe('lock')
          }
      }),
      { numRuns: 300 },
    )
  })

  it('"quem bebe" nunca inclui quem a lei ou a saúde impede', () => {
    const beer = itemById('q-bucket')
    const ids = resolveAudience({ kind: 'drinkers', people: [], except: [] }, beer, SAMPLE_HOME, 'caio')
    for (const p of SAMPLE_HOME.filter((x) => decide(x, beer).verdict === 'lock')) expect(ids).not.toContain(p.id)
  })
})
