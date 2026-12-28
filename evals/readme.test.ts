import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { RULES, VENUES } from '@mesa/core'
import first from './primeira-rodada.json' with { type: 'json' }
import spanish from './primeira-rodada-espanhol.json' with { type: 'json' }
import simulation from './simulacao.json' with { type: 'json' }

const read = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')

describe('os números dos LEIA-ME saem do código', () => {
  it.each([
    ['README.md', 'pt-BR'],
    ['README.en.md', 'en-US'],
  ])('%s', (file, tag) => {
    const text = read(file)
    const n = (x: number) => new Intl.NumberFormat(tag).format(x)
    const share = Math.round((simulation.literal.orders / simulation.orders) * 100)
    const numbers = [
      RULES.length,
      VENUES.reduce((s, v) => s + v.items.length, 0),
      simulation.tables,
      simulation.orders,
      simulation.seatsChecked,
      simulation.literal.orders,
      first.exact.right + spanish.exact.right,
      first.exact.total + spanish.exact.total,
      first.exact.right,
      spanish.exact.right,
    ]
    for (const x of numbers) expect(text).toContain(n(x))
    expect(text).toContain(`${share}%`)
  })
})
