import type { MenuItem, Order, Person, Scene, Venue } from './types.ts'
import { decide } from './decide.ts'
import { traces } from './cross.ts'
import { isMeal, settle, withoutFood } from './settle.ts'
import { venueById, venuesFor } from './menus.ts'

export interface Cover {
  items: { item: MenuItem; feeds: string[] }[]
  /** quem continua sem comida mesmo com a sugestão */
  left: string[]
}

/**
 * Menor número de pratos que faz todo mundo comer.
 *
 * É um problema de cobertura de conjuntos. Como um cardápio tem poucas dezenas de pratos, dá para
 * testar todas as combinações de até três, sem heurística. No empate vale: menos perguntas para a
 * cozinha, mais gente da mesa podendo comer junto, menor preço.
 */
export function cover(order: Order, people: readonly Person[], maxItems = 3): Cover {
  const venue = venueById(order.venue)
  const hungry = withoutFood(settle(order, people), people)
  if (!hungry.length) return { items: [], left: [] }
  const already = new Set(order.lines.map((l) => l.item))
  const options = venue.items
    .filter((item) => isMeal(item) && !already.has(item.id))
    .map((item) => {
      let mask = 0
      let doubts = 0
      hungry.forEach((p, i) => {
        if (decide(p, item).verdict !== 'in') return
        mask |= 1 << i
        if (traces(p, item, venue).length) doubts++
      })
      const reach = people.filter((p) => decide(p, item).verdict === 'in').length
      return { item, mask, doubts, reach }
    })
    .filter((o) => o.mask !== 0)

  const full = (1 << hungry.length) - 1
  type Pick = typeof options
  let best: { picks: Pick; key: number[] } | null = null
  const better = (a: number[], b: number[]) => {
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return (a[i] as number) < (b[i] as number)
    return false
  }
  const consider = (picks: Pick) => {
    const mask = picks.reduce((m, p) => m | p.mask, 0)
    const missing = bits(full & ~mask)
    const key = [
      missing,
      picks.length,
      picks.reduce((s, p) => s + p.doubts, 0),
      -picks.reduce((s, p) => s + p.reach, 0) / picks.length,
      picks.reduce((s, p) => s + p.item.price, 0),
    ]
    if (!best || better(key, best.key)) best = { picks, key }
  }
  const walk = (start: number, picks: Pick) => {
    if (picks.length) consider(picks)
    if (picks.length === maxItems) return
    for (let i = start; i < options.length; i++) walk(i + 1, [...picks, options[i] as Pick[number]])
  }
  walk(0, [])

  const chosen = (best as { picks: Pick } | null)?.picks ?? []
  const reached = chosen.reduce((m, p) => m | p.mask, 0)
  return {
    items: chosen.map(({ item, mask }) => ({ item, feeds: hungry.filter((_, i) => mask & (1 << i)).map((p) => p.id) })),
    left: hungry.filter((_, i) => !(reached & (1 << i))).map((p) => p.id),
  }
}

function bits(x: number): number {
  let n = 0
  for (let v = x; v; v &= v - 1) n++
  return n
}

export interface Rank {
  venue: Venue
  /** pratos que cada pessoa pode pedir sem abrir exceção */
  options: Record<string, number>
  min: number
  mean: number
  worst: string[]
}

/** Quantos pratos de cada restaurante servem a cada pessoa. */
export function options(venue: Venue, people: readonly Person[]): Rank {
  const meals = venue.items.filter(isMeal)
  const count: Record<string, number> = {}
  for (const p of people) count[p.id] = meals.filter((i) => decide(p, i).verdict === 'in').length
  const values = Object.values(count)
  const min = values.length ? Math.min(...values) : 0
  return {
    venue,
    options: count,
    min,
    mean: values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0,
    worst: people.filter((p) => count[p.id] === min).map((p) => p.id),
  }
}

/**
 * Onde pedir. `worst` ordena pela pessoa com menos opções (na literatura de recomendação para
 * grupos, "least misery"). `mean` ordena pela média e serve de comparação: ela escolhe lugares em
 * que quase todo mundo come bem e alguém não come nada.
 */
export function rankVenues(scene: Scene, people: readonly Person[], by: 'worst' | 'mean' = 'worst'): Rank[] {
  const ranks = venuesFor(scene).map((v) => options(v, people))
  return ranks.sort((a, b) =>
    by === 'worst'
      ? b.min - a.min || a.worst.length - b.worst.length || b.mean - a.mean
      : b.mean - a.mean || b.min - a.min,
  )
}
