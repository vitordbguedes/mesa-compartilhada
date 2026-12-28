import type { Interpretation } from '@mesa/language'

/**
 * [categoria, restaurante, frase, esperado]
 *
 * O esperado usa uma notação curta para dar para revisar a base lendo:
 *   2 q-bucket @bebe !joao     dois baldes para quem bebe, menos o João
 *   _ q-picanha @mesa          quantidade não dita
 *   cada q-cola @mesa          um para cada pessoa
 *   1 q-tower @-               destino não dito
 *   - q-ipa                    tirar do pedido
 *   ?? coxinha                 não existe no cardápio (ou a pessoa não está na mesa)
 */
export type Case = [category: string, venue: string, text: string, expected: string]

const AUDIENCE = { mesa: 'table', bebe: 'drinkers', naobebe: 'nonDrinkers', eu: 'me', '-': 'unclear' } as const
const NAME = Object.fromEntries(Object.entries(AUDIENCE).map(([pt, en]) => [en, pt]))

export interface Parts {
  /** chave: operação e item */
  items: Map<string, { qty: string; audience: string }>
  unknown: string[]
}

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function parseExpected(expected: string): Parts {
  const out: Parts = { items: new Map(), unknown: [] }
  for (const raw of expected.split(';')) {
    const s = raw.trim()
    if (!s) continue
    const words = s.split(/\s+/)
    if (words[0] === '??') {
      out.unknown.push(fold(words[1] ?? ''))
      continue
    }
    if (words[0] === '-') {
      out.items.set(`- ${words[1]}`, { qty: '', audience: '' })
      continue
    }
    const [qty = '', item = '', who = '', except = ''] = words
    // o mesmo item pode aparecer duas vezes, para pessoas diferentes
    let key = `+ ${item}`
    if (out.items.has(key)) key = `+ ${item}#2`
    out.items.set(key, { qty, audience: normalizeAudience(who.slice(1), except.slice(1)) })
  }
  return out
}

const normalizeAudience = (who: string, except: string) => {
  const base = who in AUDIENCE ? who : who.split(',').sort().join(',')
  return except ? `${base} !${except.split(',').sort().join(',')}` : base
}

export function toParts(x: Interpretation): Parts {
  const out: Parts = { items: new Map(), unknown: x.unresolved.map((u) => fold(u.text).split(' ')[0] as string) }
  for (const i of x.intents) {
    if (i.op === 'remove') {
      out.items.set(`- ${i.item}`, { qty: '', audience: '' })
      continue
    }
    const who = i.audience.kind === 'people' ? i.audience.people.join(',') : (NAME[i.audience.kind] ?? i.audience.kind)
    let key = `+ ${i.item}`
    if (out.items.has(key)) key = `+ ${i.item}#2`
    out.items.set(key, { qty: i.each ? 'cada' : i.qty === null ? '_' : String(i.qty), audience: normalizeAudience(who, i.audience.except.join(',')) })
  }
  return out
}
