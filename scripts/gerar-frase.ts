import { pick, shuffle, type Locale, type MenuItem, type Person, type Venue } from '@mesa/core'
import type { Audience } from '@mesa/language'

/**
 * Escreve um pedido como alguém escreveria, a partir de uma intenção sorteada. Serve para testar
 * muitas mesas, não para medir compreensão: frase de molde é mais fácil que frase de gente. A
 * medida de compreensão está em evals/, com frases escritas à mão.
 */
export interface Wanted {
  item: string
  qty: number | null
  each: boolean
  audience: Audience
}

export interface Phrase {
  text: string
  wanted: Wanted[]
  typos: number
}

type Rand = () => number

const COUNT = {
  pt: ['', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis'],
  en: ['', 'one', 'two', 'three', 'four', 'five', 'six'],
  es: ['', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis'],
}

/** As mesmas intenções, ditas em cada idioma. */
const SAY = {
  pt: { open: ['', 'Quero ', 'Manda ', 'Vamos pedir '], table: ['pra mesa', 'pra todo mundo', 'pra dividir', 'pra galera'], drinkers: 'pra quem bebe', others: 'pra quem não bebe', each: 'pra cada um', to: 'pra', and: 'e', except: (n: string) => `pra mesa, menos ${n}` },
  en: { open: ['', 'I want ', 'Can we get '], table: ['for the table', 'for everyone', 'to share'], drinkers: 'for those who drink', others: 'for those who do not drink', each: 'for each', to: 'for', and: 'and', except: (n: string) => `for everyone except ${n}` },
  es: { open: ['', 'Quiero ', 'Tráenos ', 'Vamos a pedir '], table: ['para la mesa', 'para todos', 'para compartir', 'para todo el mundo'], drinkers: 'para quien bebe', others: 'para quien no bebe', each: 'para cada uno', to: 'para', and: 'y', except: (n: string) => `para la mesa, menos ${n}` },
}

/** Em português e espanhol o núcleo vem primeiro ("bolinhos de bacalhau"); em inglês, por último ("cod fritters with lime"). */
function plural(l: Locale, name: string): string {
  if (l === 'es') return name.replace(/^\p{L}+/u, (w) => (w.endsWith('s') ? w : /[lnrd]$/.test(w) ? `${w}es` : `${w}s`))
  if (l === 'pt')
    return name.replace(/^\p{L}+/u, (w) =>
      w.endsWith('s') ? w : w.endsWith('ão') ? `${w.slice(0, -2)}ões` : w.endsWith('m') ? `${w.slice(0, -1)}ns` : /[rz]$/.test(w) ? `${w}es` : /[aeo]l$/.test(w) ? `${w.slice(0, -1)}is` : `${w}s`,
    )
  return name.replace(/^(.*?)(\p{L}+)(?=$| with | and | in | of |,| \d)/u, (_, before: string, w: string) => `${before}${w.endsWith('s') ? w : /(ch|sh|x)$/.test(w) ? `${w}es` : `${w}s`}`)
}

/** Um erro de digitação comum: letra que faltou ou duas letras vizinhas trocadas. */
function typo(rand: Rand, w: string): string {
  const i = 1 + Math.floor(rand() * (w.length - 2))
  return rand() < 0.5 ? w.slice(0, i) + w.slice(i + 1) : w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)
}

const people = (kind: Audience['kind'], ids: string[] = [], except: string[] = []): Audience => ({ kind, people: ids, except })

function target(rand: Rand, l: Locale, item: MenuItem, table: readonly Person[]): { said: string; audience: Audience; each: boolean } {
  const [a, b] = shuffle(rand, table) as [Person, Person]
  const w = SAY[l]
  const r = rand()
  if (item.alcohol === 'alcoholic' && r < 0.6) return { said: w.drinkers, audience: people('drinkers'), each: false }
  if (item.alcohol === 'none' && item.drink && r < 0.4) return { said: w.others, audience: people('nonDrinkers'), each: false }
  if (r < 0.65) return { said: pick(rand, w.table), audience: people('table'), each: false }
  if (r < 0.75) return { said: w.except(a.name), audience: people('table', [], [a.id]), each: false }
  if (r < 0.82) return { said: w.each, audience: people('table'), each: true }
  if (r < 0.93) return { said: `${w.to} ${a.name}`, audience: people('people', [a.id]), each: false }
  return { said: `${w.to} ${a.name} ${w.and} ${b.name}`, audience: people('people', [a.id, b.id]), each: false }
}

export function phrase(rand: Rand, venue: Venue, table: readonly Person[]): Phrase {
  const spoken = rand()
  const l: Locale = spoken < 0.6 ? 'pt' : spoken < 0.8 ? 'en' : 'es'
  const chosen = shuffle(rand, venue.items).slice(0, 2 + Math.floor(rand() * 3))
  const wanted: Wanted[] = []
  let typos = 0
  const parts = chosen.map((item) => {
    const { said, audience, each } = target(rand, l, item, table)
    const qty = each ? 1 : rand() < 0.5 ? null : 1 + Math.floor(rand() * 5)
    let name = rand() < 0.6 ? item.name[l].toLowerCase() : pick(rand, [...(item.aka?.[l] ?? []), item.name[l].toLowerCase()])
    if (qty && qty > 1 && name.length > 3) name = plural(l, name)
    if (rand() < 0.15) {
      const words = name.split(' ')
      const i = words.findIndex((w) => w.length >= 7)
      if (i >= 0) {
        words[i] = typo(rand, words[i] as string)
        name = words.join(' ')
        typos++
      }
    }
    wanted.push({ item: item.id, qty, each, audience })
    return `${qty ? `${COUNT[l][qty]} ` : ''}${name} ${said}`
  })
  const open = pick(rand, SAY[l].open)
  return { text: `${open}${parts.join('. ')}`, wanted, typos }
}
