import { createContext, use, useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react'
import {
  bill, cover, generateTable, itemById, sampleFor, selfView, settle, sizeFor, ticket, venueById, withoutFood,
  type Bill, type Choice, type Cover, type Locale, type Order, type Person, type Scene, type SettledLine, type Ticket, type Venue,
} from '@mesa/core'
import { apply, interpret, type Interpretation } from '@mesa/language'

/** O pedido que já está na mesa quando o site abre. */
export const FIRST: Record<Scene, Record<Locale, string>> = {
  bar: {
    pt: 'Camarão ao alho pra mesa, balde de cerveja pra quem bebe e uma cerveja 0,0% pro Wesley',
    en: 'Garlic shrimp for the table, a bucket of beer for those who drink and a 0.0% beer for Wesley',
    es: 'Gambas al ajillo para la mesa, cubo de cerveza para quien bebe y una cerveza 0,0% para Wesley',
  },
  home: {
    pt: 'Mezze e falafel pra mesa, uma lata de cola zero pra Rosa e água com gás pra quem não bebe',
    en: 'Mezze and falafel for the table, one cola zero for Rosa and sparkling water for those who do not drink',
    es: 'Mezze y falafel para la mesa, una cola zero en lata para Rosa y agua con gas para quien no bebe',
  },
}
const FIRST_VENUE: Record<Scene, string> = { bar: 'quintal', home: 'libano' }

export interface Said {
  text: string
  reading: Interpretation
  /** linhas do pedido que nasceram desta frase */
  lines: string[]
}

export interface TableState {
  scene: Scene
  people: Person[]
  hostId: string
  order: Order
  said: Said | null
  selected: string
}

export type Action =
  | { do: 'say'; text: string; locale: Locale }
  | { do: 'add'; item: string }
  | { do: 'drop'; line: string }
  | { do: 'qty'; line: string; qty: number }
  | { do: 'include'; line: string; person: string }
  | { do: 'choose'; line: string; person: string; choice: Choice | null }
  | { do: 'kitchen'; question: string; answer: 'yes' | 'no' | null }
  | { do: 'tip'; tip: number }
  | { do: 'venue'; venue: string }
  | { do: 'scene'; scene: Scene; locale: Locale }
  | { do: 'select'; person: string }
  | { do: 'person'; person: Person }
  | { do: 'leave'; person: string }
  | { do: 'join'; name: string }
  | { do: 'shuffle'; seed: number }
  | { do: 'empty' }

const blank = (venue: string, scene: Scene): Order => ({ venue, scene, lines: [], tip: scene === 'bar' ? 10 : 0 })

function say(state: TableState, text: string, locale: Locale): TableState {
  const reading = interpret(text, venueById(state.order.venue), state.people, locale)
  const before = new Set(state.order.lines.map((l) => l.id))
  const { order } = apply(state.order, reading, state.people, state.hostId)
  return { ...state, order, said: { text, reading, lines: order.lines.filter((l) => !before.has(l.id)).map((l) => l.id) } }
}

export function opening(scene: Scene, locale: Locale): TableState {
  const people = sampleFor(scene).map((p) => ({ ...p }))
  const start: TableState = {
    scene,
    people,
    hostId: (people[0] as Person).id,
    order: blank(FIRST_VENUE[scene], scene),
    said: null,
    selected: scene === 'bar' ? 'ayumi' : 'livia',
  }
  return say(start, FIRST[scene][locale], locale)
}

const line = (state: TableState, id: string, change: (l: Order['lines'][number]) => Order['lines'][number]): TableState => ({
  ...state,
  order: { ...state.order, lines: state.order.lines.map((l) => (l.id === id ? change(l) : l)) },
})

export function reduce(state: TableState, a: Action): TableState {
  switch (a.do) {
    case 'say':
      return say(state, a.text, a.locale)
    case 'add': {
      const audience = state.people.map((p) => p.id)
      const id = `l${state.order.lines.reduce((m, l) => Math.max(m, Number(l.id.slice(1)) || 0), 0) + 1}`
      const draft: Order = { ...state.order, lines: [...state.order.lines, { id, item: a.item, qty: 1, audience }] }
      const eaters = settle(draft, state.people).find((s) => s.line.id === id)?.eaters.length ?? 1
      return line({ ...state, order: draft }, id, (l) => ({ ...l, qty: sizeFor(itemById(a.item), Math.max(1, eaters)) }))
    }
    case 'drop':
      return { ...state, order: { ...state.order, lines: state.order.lines.filter((l) => l.id !== a.line) } }
    case 'qty':
      return line(state, a.line, (l) => ({ ...l, qty: Math.max(1, Math.min(99, a.qty)) }))
    case 'include':
      return line(state, a.line, (l) => ({ ...l, audience: l.audience.includes(a.person) ? l.audience.filter((p) => p !== a.person) : [...l.audience, a.person] }))
    case 'choose':
      return line(state, a.line, (l) => {
        const { [a.person]: _, ...rest } = l.choices ?? {}
        return { ...l, choices: a.choice ? { ...rest, [a.person]: a.choice } : rest }
      })
    case 'kitchen': {
      const { [a.question]: _, ...rest } = state.order.kitchen ?? {}
      return { ...state, order: { ...state.order, kitchen: a.answer ? { ...rest, [a.question]: a.answer } : rest } }
    }
    case 'tip':
      return { ...state, order: { ...state.order, tip: a.tip } }
    case 'venue':
      return { ...state, said: null, order: { ...blank(a.venue, state.scene), tip: state.order.tip ?? 0 } }
    case 'scene':
      return opening(a.scene, a.locale)
    case 'select':
      return { ...state, selected: a.person }
    case 'person':
      return { ...state, people: state.people.map((p) => (p.id === a.person.id ? a.person : p)) }
    case 'leave': {
      if (state.people.length <= 2 || a.person === state.hostId) return state
      const people = state.people.filter((p) => p.id !== a.person)
      return {
        ...state,
        people,
        selected: state.selected === a.person ? state.hostId : state.selected,
        // as respostas da cozinha são por número de lugar, e os lugares mudaram
        order: { ...state.order, kitchen: {}, lines: state.order.lines.map((l) => ({ ...l, audience: l.audience.filter((p) => p !== a.person) })) },
      }
    }
    case 'join': {
      if (state.people.length >= 14) return state
      const id = `n${state.people.reduce((m, p) => Math.max(m, Number(p.id.slice(1)) || 0), 0) + 1}`
      return { ...state, people: [...state.people, { id, name: a.name, needs: [], wallet: 'pix' }], selected: id }
    }
    case 'shuffle': {
      const { people } = generateTable(a.seed, state.scene)
      return { ...state, people, hostId: (people[0] as Person).id, selected: (people[1] as Person).id, said: null, order: blank(state.order.venue, state.scene) }
    }
    case 'empty':
      return { ...state, said: null, order: blank(state.order.venue, state.scene) }
  }
}

interface History {
  past: TableState[]
  now: TableState
}
type Move = Action | { do: 'undo' } | { do: 'restart'; locale: Locale }

const REMEMBER: ReadonlySet<Action['do']> = new Set(['say', 'add', 'drop', 'qty', 'empty', 'venue', 'include', 'shuffle', 'leave'])

function reduceHistory(h: History, m: Move): History {
  if (m.do === 'undo') {
    const back = h.past.at(-1)
    return back ? { past: h.past.slice(0, -1), now: { ...back, selected: h.now.selected } } : h
  }
  if (m.do === 'restart') return { past: [], now: opening(h.now.scene, m.locale) }
  const now = reduce(h.now, m)
  return { past: REMEMBER.has(m.do) ? [...h.past.slice(-19), h.now] : h.past, now }
}

export interface Table extends TableState {
  venue: Venue
  host: Person
  settled: SettledLine[]
  bill: Bill
  ticket: Ticket
  hungry: Person[]
  suggestion: Cover
  seatOf: (id: string) => number
  nameOf: (id: string) => string
  view: (id: string) => ReturnType<typeof selfView>
  canUndo: boolean
  act: (m: Move) => void
}

const Context = createContext<Table | null>(null)

const OPENING = new Set(Object.values(FIRST).flatMap((byLocale) => Object.values(byLocale)))

export function TableProvider({ children, locale }: { children: ReactNode; locale: Locale }) {
  const [{ now, past }, act] = useReducer(reduceHistory, null, () => ({ past: [], now: opening('bar', locale) }))
  const seen = useRef(locale)
  useEffect(() => {
    if (seen.current === locale) return
    seen.current = locale
    if (past.length === 0 && now.said && OPENING.has(now.said.text)) act({ do: 'restart', locale })
  }, [locale, now.said, past.length])
  const table = useMemo<Table>(() => {
    const { order, people } = now
    const settled = settle(order, people)
    const total = bill(order, people, settled)
    return {
      ...now,
      venue: venueById(order.venue),
      host: people.find((p) => p.id === now.hostId) ?? (people[0] as Person),
      settled,
      bill: total,
      ticket: ticket(order, people, settled),
      hungry: withoutFood(settled, people),
      suggestion: order.lines.length ? cover(order, people) : { items: [], left: [] },
      seatOf: (id) => people.findIndex((p) => p.id === id) + 1,
      nameOf: (id) => people.find((p) => p.id === id)?.name ?? id,
      view: (id) => selfView(order, people, id, settled, total),
      canUndo: past.length > 0,
      act,
    }
  }, [now, past.length])
  return <Context value={table}>{children}</Context>
}

export function useTable(): Table {
  const table = use(Context)
  if (!table) throw new Error('useTable fora do TableProvider')
  return table
}
