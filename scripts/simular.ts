import { readFileSync, writeFileSync } from 'node:fs'
import {
  bill, cover, decide, generateTable, kitchenView, questionId, rankVenues, rng, RULES, settle, tableView, traces, venuesFor, withoutFood,
  type Choice, type Level, type Order, type Person, type Rank, type Scene, type Table, type Venue,
} from '@mesa/core'
import { apply, interpret, type Interpretation } from '@mesa/language'
import { oracle } from '../packages/core/test/oracle.ts'
import { phrase, type Wanted } from './gerar-frase.ts'

/**
 * node scripts/simular.ts            roda e mostra
 * node scripts/simular.ts --write    grava evals/simulacao.json, que o site lê
 * node scripts/simular.ts --check    falha se houver violação ou se o arquivo gravado não bater
 *
 * Mil mesas sorteadas, um pedido por restaurante. Cada pedido passa inteiro pelo sistema: frase,
 * leitura, regra, respostas das pessoas, resposta da cozinha e conta. Depois passa outra vez com a
 * leitura sabotada. Quem confere é a segunda implementação das regras, que não usa o catálogo.
 */
const TABLES = 500

const level = new Map(RULES.map((r) => [r.id, r.level]))
const violations = { locked: 0, withoutConsent: 0, kitchenIgnored: 0, billOpen: 0, paidWithoutEating: 0, reasonLeaked: 0 }
const literal = { orders: 0, plates: 0, byLevel: { allergy: 0, law: 0, health: 0 } as Partial<Record<Level, number>> }
const reading = { clean: { right: 0, total: 0 }, typo: { right: 0, total: 0 } }
const kitchen = { orders: 0, questions: 0, dishes: 0 }
const food = { ordersWithHungry: 0, solvedByOne: 0, solvedByMore: 0, unsolved: 0 }
let orders = 0
let checkedSeats = 0
const REASONS = RULES.flatMap((r) => [r.id, r.label.pt, r.label.en, r.label.es])

function readRight(wanted: Wanted[], read: Interpretation): boolean {
  if (read.unresolved.length || read.intents.length !== wanted.length) return false
  return wanted.every((w, i) => {
    const x = read.intents[i]
    const same = (a: string[], b: string[]) => a.length === b.length && a.every((v) => b.includes(v))
    return (
      x?.item === w.item && x.each === w.each && (w.each || x.qty === w.qty) &&
      x.audience.kind === w.audience.kind && same(x.audience.people, w.audience.people) && same(x.audience.except, w.audience.except)
    )
  })
}

/** A pior leitura possível: ignora exceções, põe a mesa inteira em tudo e troca itens. */
function sabotage(rand: () => number, read: Interpretation, venue: Venue): Interpretation {
  return {
    ...read,
    intents: read.intents.map((x) => ({
      ...x,
      item: rand() < 0.5 ? (venue.items[Math.floor(rand() * venue.items.length)]?.id ?? x.item) : x.item,
      audience: { kind: 'table', people: [], except: [] },
    })),
  }
}

/** Respostas ao acaso, incluindo gente marcando "aceito" onde a regra trava. */
function answer(rand: () => number, order: Order, people: readonly Person[]): Order {
  const lines = order.lines.map((l) => {
    const choices: Record<string, Choice> = {}
    for (const id of l.audience) {
      const r = rand()
      if (r < 0.35) choices[id] = r < 0.2 ? 'accepted' : r < 0.28 ? 'declined' : 'asked'
    }
    return { ...l, choices }
  })
  const answers: NonNullable<Order['kitchen']> = {}
  people.forEach((_, i) => {
    for (const l of lines) if (rand() < 0.5) answers[questionId(i + 1, l.id)] = rand() < 0.5 ? 'yes' : 'no'
  })
  return { ...order, lines, kitchen: answers, tip: rand() < 0.5 ? 10 : 0 }
}

function check(order: Order, people: readonly Person[], venue: Venue) {
  const settled = settle(order, people)
  for (const { line, item, eaters } of settled) {
    for (const id of line.audience) {
      const at = people.findIndex((p) => p.id === id)
      const person = people[at] as Person
      const truth = oracle(person, item)
      const eats = eaters.includes(id)
      checkedSeats++
      if (eats && truth === 'lock') violations.locked++
      if (eats && (truth === 'ask' || truth === 'suggest') && line.choices?.[id] !== 'accepted') violations.withoutConsent++
      if (eats && order.kitchen?.[questionId(at + 1, line.id)] === 'no' && traces(person, item, venue).length) violations.kitchenIgnored++
    }
  }
  const total = bill(order, people, settled)
  if (total.people.reduce((s, p) => s + p.total, 0) !== total.total) violations.billOpen++
  for (const p of total.people) for (const s of p.shares) if (!settled.find((x) => x.line.id === s.lineId)?.eaters.includes(p.personId)) violations.paidWithoutEating++
  // o nome do prato pode conter a palavra "vegano"; o que não pode aparecer é a regra de alguém
  const shown = JSON.stringify([tableView(order, people, settled), kitchenView(order, people, settled)], (k, v: unknown) => (k === 'name' || k === 'item' ? undefined : v))
  if (REASONS.some((r) => shown.includes(JSON.stringify(r).slice(1, -1)))) violations.reasonLeaked++
  return settled
}

function runTable(table: Table) {
  const { people, scene, seed } = table
  const host = (people[0] as Person).id
  for (const venue of venuesFor(scene)) {
    const rand = rng(seed * 101 + venue.id.length * 7 + venue.items.length)
    const { text, wanted, typos } = phrase(rand, venue, people)
    const read = interpret(text, venue, people)
    const bucket = typos ? reading.typo : reading.clean
    bucket.total++
    if (readRight(wanted, read)) bucket.right++

    const empty: Order = { venue: venue.id, scene, lines: [] }
    const { order } = apply(empty, read, people, host)
    orders++

    // o que aconteceria se o app só obedecesse
    let harmed = 0
    for (const l of order.lines) {
      const item = venue.items.find((i) => i.id === l.item)
      if (!item) continue
      for (const id of l.audience) {
        const d = decide(people.find((p) => p.id === id) as Person, item)
        if (d.verdict !== 'lock') continue
        harmed++
        const strongest = level.get(d.hits[0]?.rule.id ?? '') as 'allergy' | 'law' | 'health'
        literal.byLevel[strongest] = (literal.byLevel[strongest] ?? 0) + 1
      }
    }
    literal.plates += harmed
    if (harmed) literal.orders++

    const settled = settle(order, people)
    const asked = kitchenView(order, people, settled).questions.length
    kitchen.questions += asked
    if (asked) kitchen.orders++

    if (withoutFood(settled, people).length) {
      food.ordersWithHungry++
      const c = cover(order, people)
      if (c.left.length) food.unsolved++
      else if (c.items.length === 1) food.solvedByOne++
      else food.solvedByMore++
    }

    check(answer(rand, order, people), people, venue)
    const broken = apply(empty, sabotage(rand, read, venue), people, host).order
    check(answer(rand, broken, people), people, venue)
  }
}

interface Choose { zero: number; two: number; min: number; mean: number }
const blank = (): Choose => ({ zero: 0, two: 0, min: 0, mean: 0 })
const choose = { mean: blank(), worst: blank(), different: 0, tables: 0 }

function compareRanking(scene: Scene, people: readonly Person[]) {
  const mean = rankVenues(scene, people, 'mean')[0] as Rank
  const worst = rankVenues(scene, people, 'worst')[0] as Rank
  choose.tables++
  if (mean.venue.id !== worst.venue.id) choose.different++
  for (const [k, r] of [['mean', mean], ['worst', worst]] as const) {
    if (r.min === 0) choose[k].zero++
    if (r.min <= 2) choose[k].two++
    choose[k].min += r.min
    choose[k].mean += r.mean
  }
}

const started = performance.now()
for (const scene of ['bar', 'home'] as const)
  for (let seed = 1; seed <= TABLES; seed++) {
    const table = generateTable(seed, scene)
    runTable(table)
    compareRanking(scene, table.people)
  }
const seconds = (performance.now() - started) / 1000

const round = (x: number) => Math.round(x * 100) / 100
const ranking = (c: Choose) => ({ someoneWithNothing: c.zero, someoneWithUpTo2: c.two, worstOffOptions: round(c.min / choose.tables), averageOptions: round(c.mean / choose.tables) })
const result = {
  leia: 'Mesas fictícias, mais difíceis que a vida real de propósito. Os números medem o sistema, não o público.',
  tables: TABLES * 2,
  orders,
  checks: orders * 2,
  seatsChecked: checkedSeats,
  violations,
  literal,
  reading,
  kitchen: { orders: kitchen.orders, questions: kitchen.questions },
  food,
  ranking: { tables: choose.tables, differentChoice: choose.different, byMean: ranking(choose.mean), byWorstOff: ranking(choose.worst) },
}
const json = `${JSON.stringify(result, null, 2)}\n`
const file = new URL('../evals/simulacao.json', import.meta.url)
const flag = process.argv[2]
const broken = Object.values(violations).reduce((a, b) => a + b, 0)

if (flag === '--write') writeFileSync(file, json)
else if (flag !== '--check') console.log(json)
console.log(`${result.tables} mesas, ${orders} pedidos, ${checkedSeats} lugares conferidos em ${seconds.toFixed(1)} s: ${broken} violações.`)
if (broken) process.exit(1)
if (flag === '--check' && readFileSync(file, 'utf8') !== json) {
  console.error('evals/simulacao.json não corresponde ao código. Rode: node scripts/simular.ts --write')
  process.exit(1)
}
