import type { Allergen, MenuItem, Person, Station, Venue } from './types.ts'
import { isAllergen } from './vocab.ts'
import { ruleById } from './rules.ts'

/**
 * Traço de um prato para outro.
 *
 * O cardápio diz o que o prato leva. Ele não diz o que passou pela mesma fritadeira. Mandioca frita
 * não tem glúten, mas o óleo que fritou o bolinho de bacalhau tem. Aqui o motor cruza as praças da
 * cozinha e encontra esses casos. Ele não decide sozinho: vira pergunta para quem está no fogão.
 */
const SHARED: readonly Station[] = ['fryer', 'grill', 'stove', 'oven', 'cold']

const cache = new WeakMap<Venue, Map<Station, Set<Allergen>>>()

/** O que passa por cada praça neste restaurante, sem contar equipamento exclusivo. */
export function stationLoad(venue: Venue): Map<Station, Set<Allergen>> {
  const known = cache.get(venue)
  if (known) return known
  const load = new Map<Station, Set<Allergen>>()
  for (const item of venue.items) {
    if (item.dedicated || !SHARED.includes(item.station)) continue
    const set = load.get(item.station) ?? new Set<Allergen>()
    for (const c of item.contains) if (isAllergen(c)) set.add(c)
    load.set(item.station, set)
  }
  cache.set(venue, load)
  return load
}

/** Alergênicos que travam esta pessoa. Só o nível alergia chega à cozinha. */
export function allergensOf(person: Pick<Person, 'needs'>): Allergen[] {
  const out: Allergen[] = []
  for (const id of new Set(person.needs)) {
    if (ruleById(id).level !== 'allergy') continue
    const a = id.slice('allergy.'.length)
    if (isAllergen(a as Allergen)) out.push(a as Allergen)
  }
  return out.sort()
}

/** Alergênicos que o prato não leva, mas que passam pelo mesmo equipamento. */
export function traces(person: Pick<Person, 'needs'>, item: MenuItem, venue: Venue): Allergen[] {
  if (item.dedicated || !SHARED.includes(item.station)) return []
  const load = stationLoad(venue).get(item.station)
  if (!load) return []
  return allergensOf(person).filter((a) => load.has(a) && !item.contains.includes(a))
}
