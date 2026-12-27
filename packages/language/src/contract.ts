/**
 * O contrato entre a língua e a decisão.
 *
 * Quem interpreta (o código local ou um modelo) só pode dizer o que a pessoa falou: qual item,
 * quantos e para quem. Não existe campo para "pode comer" nem para "ignore a regra". Um
 * interpretador errado, ou enganado por um texto malicioso, consegue no máximo pedir o prato
 * errado. A regra roda depois e não lê nada daqui além destes campos.
 */
export type AudienceKind = 'table' | 'drinkers' | 'nonDrinkers' | 'people' | 'me' | 'unclear'

export interface Audience {
  kind: AudienceKind
  /** ids, só quando kind é people */
  people: string[]
  /** ids que a frase tirou: "menos o Igor" */
  except: string[]
}

export type Span = [start: number, end: number]

export interface Intent {
  op: 'add' | 'remove'
  item: string
  /** null: a frase não disse quantos, o sistema dimensiona pelo número de pessoas */
  qty: number | null
  /** "uma para cada um" */
  each: boolean
  audience: Audience
  /** troca: herda o destino do item que saiu */
  replaces?: string
  spans: Span[]
}

export interface Unresolved {
  text: string
  reason: 'item' | 'person'
  span: Span
}

export interface Interpretation {
  source: 'local' | 'model'
  intents: Intent[]
  unresolved: Unresolved[]
}

const KINDS: AudienceKind[] = ['table', 'drinkers', 'nonDrinkers', 'people', 'me', 'unclear']
const MAX_INTENTS = 40
const MAX_QTY = 99

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string') : [])

/**
 * Porta de entrada para qualquer interpretação de fora. Recebe `unknown` e devolve só o que este
 * restaurante e esta mesa conhecem. O que não reconhece é descartado, nunca adivinhado.
 */
export function sanitize(raw: unknown, known: { items: ReadonlySet<string>; people: ReadonlySet<string> }): Interpretation | null {
  if (!isRecord(raw) || !Array.isArray(raw.intents)) return null
  const intents: Intent[] = []
  for (const x of raw.intents.slice(0, MAX_INTENTS)) {
    if (!isRecord(x) || typeof x.item !== 'string' || !known.items.has(x.item)) continue
    const a = isRecord(x.audience) ? x.audience : {}
    const people = strings(a.people).filter((p) => known.people.has(p))
    const except = strings(a.except).filter((p) => known.people.has(p))
    const said = KINDS.find((k) => k === a.kind) ?? 'unclear'
    const kind = said === 'people' && people.length === 0 ? 'unclear' : said
    const n = typeof x.qty === 'number' && Number.isInteger(x.qty) && x.qty >= 1 ? Math.min(x.qty, MAX_QTY) : null
    intents.push({
      op: x.op === 'remove' ? 'remove' : 'add',
      item: x.item,
      qty: n,
      each: x.each === true,
      audience: { kind, people: kind === 'people' ? [...new Set(people)] : [], except: [...new Set(except)] },
      ...(typeof x.replaces === 'string' && known.items.has(x.replaces) ? { replaces: x.replaces } : {}),
      spans: [],
    })
  }
  const unresolved: Unresolved[] = (Array.isArray(raw.unresolved) ? raw.unresolved : []).slice(0, 10).flatMap((u) =>
    isRecord(u) && typeof u.text === 'string'
      ? [{ text: u.text.slice(0, 60), reason: u.reason === 'person' ? ('person' as const) : ('item' as const), span: [0, 0] as Span }]
      : [],
  )
  return { source: 'model', intents, unresolved }
}
