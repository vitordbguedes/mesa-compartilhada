import { pick, shuffle, type MenuItem, type Person, type Venue } from '@mesa/core'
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
}

/** Em português o núcleo vem primeiro ("bolinhos de bacalhau"); em inglês, por último ("cod fritters with lime"). */
function plural(l: 'pt' | 'en', name: string): string {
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

function target(rand: Rand, l: 'pt' | 'en', item: MenuItem, table: readonly Person[]): { said: string; audience: Audience; each: boolean } {
  const [a, b] = shuffle(rand, table) as [Person, Person]
  const pt = l === 'pt'
  const r = rand()
  if (item.alcohol === 'alcoholic' && r < 0.6) return { said: pt ? 'pra quem bebe' : 'for those who drink', audience: people('drinkers'), each: false }
  if (item.alcohol === 'none' && item.drink && r < 0.4) return { said: pt ? 'pra quem não bebe' : 'for those who do not drink', audience: people('nonDrinkers'), each: false }
  if (r < 0.65) return { said: pick(rand, pt ? ['pra mesa', 'pra todo mundo', 'pra dividir', 'pra galera'] : ['for the table', 'for everyone', 'to share']), audience: people('table'), each: false }
  if (r < 0.75) return { said: pt ? `pra mesa, menos ${a.name}` : `for everyone except ${a.name}`, audience: people('table', [], [a.id]), each: false }
  if (r < 0.82) return { said: pt ? 'pra cada um' : 'for each', audience: people('table'), each: true }
  if (r < 0.93) return { said: pt ? `pra ${a.name}` : `for ${a.name}`, audience: people('people', [a.id]), each: false }
  return { said: pt ? `pra ${a.name} e ${b.name}` : `for ${a.name} and ${b.name}`, audience: people('people', [a.id, b.id]), each: false }
}

export function phrase(rand: Rand, venue: Venue, table: readonly Person[]): Phrase {
  const l = rand() < 0.75 ? 'pt' : 'en'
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
  const open = pick(rand, l === 'pt' ? ['', 'Quero ', 'Manda ', 'Vamos pedir '] : ['', 'I want ', 'Can we get '])
  return { text: `${open}${parts.join('. ')}`, wanted, typos }
}
