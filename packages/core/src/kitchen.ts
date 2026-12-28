import type { Allergen, Locale, MenuItem, Order, Person, Station, Text } from './types.ts'
import { questionId, type SettledLine } from './settle.ts'
import { allergensOf, traces } from './cross.ts'
import { INGREDIENT, isAllergen, list, STATION } from './vocab.ts'
import { venueById } from './menus.ts'

/**
 * O aviso que a cozinha recebe.
 *
 * Ela precisa saber o que manter longe de qual prato. Não precisa saber de quem é o prato nem por
 * que a pessoa ficou fora de outro item. Por isso aqui só existe número de lugar.
 */
export interface Question {
  id: string
  seat: number
  item: Text
  station: Station
  allergens: Allergen[]
  text: Text
  answer?: 'yes' | 'no'
}

export interface Plate {
  seat: number
  avoid: Allergen[]
  severe: boolean
  dishes: { lineId: string; name: Text; station: Station }[]
}

export interface Ticket {
  lines: { lineId: string; qty: number; name: Text; station: Station; contains: Text | null; keepAway: number[] }[]
  plates: Plate[]
  questions: Question[]
  steps: Text[]
}

const all = (f: (l: Locale) => string): Text => ({ pt: f('pt'), en: f('en'), es: f('es') })
const names = (xs: readonly Allergen[], l: Locale) => list(xs.map((a) => INGREDIENT[a][l]), l)
const seatsText = (xs: readonly number[], l: Locale) =>
  l === 'pt'
    ? `${xs.length > 1 ? 'dos lugares' : 'do lugar'} ${list(xs.map(String), l)}`
    : l === 'es'
      ? `${xs.length > 1 ? 'de los asientos' : 'del asiento'} ${list(xs.map(String), l)}`
      : `${xs.length > 1 ? 'seats' : 'seat'} ${list(xs.map(String), l)}`

/** "ALÉRGICOS: CONTÉM CRUSTÁCEOS (CAMARÃO) E GLÚTEN", no formato da rotulagem de embalados. */
export function allergenLabel(item: MenuItem): Text | null {
  const found = item.contains.filter(isAllergen)
  if (!found.length) return null
  const word = (a: Allergen, l: Locale) =>
    item.species && (a === 'crustaceans' || a === 'fish' || a === 'molluscs') ? `${INGREDIENT[a][l]} (${item.species[l]})` : INGREDIENT[a][l]
  return {
    pt: `ALÉRGICOS: CONTÉM ${list(found.map((a) => word(a, 'pt')), 'pt').toUpperCase()}`,
    en: `ALLERGENS: CONTAINS ${list(found.map((a) => word(a, 'en')), 'en').toUpperCase()}`,
    es: `ALÉRGENOS: CONTIENE ${list(found.map((a) => word(a, 'es')), 'es').toUpperCase()}`,
  }
}

const ASK: Record<'fryer' | 'grill' | 'stove' | 'oven' | 'cold', (a: string, l: Locale) => string> = {
  fryer: (a, l) =>
    l === 'pt' ? `Dá para fritar em óleo que não recebeu ${a}?` : l === 'es' ? `¿Se puede freír en aceite que no haya tocado ${a}?` : `Can you fry it in oil that has not touched ${a}?`,
  grill: (a, l) =>
    l === 'pt' ? `Dá para usar frigideira limpa, sem contato com ${a}?` : l === 'es' ? `¿Se puede usar una sartén limpia, sin contacto con ${a}?` : `Can you use a clean pan, with no contact with ${a}?`,
  stove: (a, l) =>
    l === 'pt' ? `Dá para usar panela e colher limpas, sem contato com ${a}?` : l === 'es' ? `¿Se pueden usar olla y cuchara limpias, sin contacto con ${a}?` : `Can you use a clean pot and spoon, with no contact with ${a}?`,
  oven: (a, l) =>
    l === 'pt' ? `Dá para assar em forma separada, longe de ${a}?` : l === 'es' ? `¿Se puede hornear en una bandeja aparte, lejos de ${a}?` : `Can you bake it on a separate tray, away from ${a}?`,
  cold: (a, l) =>
    l === 'pt'
      ? `Dá para montar com tábua, faca e luvas limpas, sem contato com ${a}?`
      : l === 'es'
        ? `¿Se puede emplatar con tabla, cuchillo y guantes limpios, sin contacto con ${a}?`
        : `Can you plate it with a clean board, knife and gloves, with no contact with ${a}?`,
}

export function ticket(order: Order, people: readonly Person[], settled: readonly SettledLine[]): Ticket {
  const venue = venueById(order.venue)
  const cooked = settled.filter((s) => s.item.station !== 'sealed')
  const guarded = people
    .map((person, i) => ({ person, seat: i + 1, avoid: allergensOf(person) }))
    .filter((g) => g.avoid.length > 0)

  const plates: Plate[] = []
  const questions: Question[] = []
  for (const { person, seat, avoid } of guarded) {
    const dishes: Plate['dishes'] = []
    for (const { line, item, seats } of cooked) {
      const s = seats[person.id]
      const refused = s?.mark === 'out' && s.cause === 'kitchen'
      if (s?.mark !== 'in' && !refused) continue
      const risk = traces(person, item, venue)
      if (risk.length) {
        const id = questionId(seat, line.id)
        const answer = order.kitchen?.[id]
        questions.push({
          id,
          seat,
          item: item.name,
          station: item.station,
          allergens: risk,
          text: all((l) => ASK[item.station as keyof typeof ASK](names(risk, l), l)),
          ...(answer ? { answer } : {}),
        })
      }
      if (!refused) dishes.push({ lineId: line.id, name: item.name, station: item.station })
    }
    plates.push({ seat, avoid, severe: !!person.severe, dishes })
  }

  const lines = settled
    .filter((s) => s.eaters.length > 0)
    .map(({ line, item }) => ({
      lineId: line.id,
      qty: line.qty,
      name: item.name,
      station: item.station,
      contains: allergenLabel(item),
      keepAway: guarded.filter((g) => g.avoid.some((a) => item.contains.includes(a))).map((g) => g.seat),
    }))

  return { lines, plates, questions, steps: steps(order, plates, lines) }
}

function steps(order: Order, plates: readonly Plate[], lines: Ticket['lines']): Text[] {
  const eating = plates.filter((p) => p.dishes.length > 0)
  const exposed = lines.filter((l) => l.keepAway.length > 0)
  const out: Text[] = []
  if (eating.length) {
    const seats = eating.map((p) => p.seat)
    out.push(
      all((l) =>
        l === 'pt' ? `Fazer primeiro os pratos ${seatsText(seats, l)}.` : l === 'es' ? `Preparar primero los platos ${seatsText(seats, l)}.` : `Cook the dishes for ${seatsText(seats, l)} first.`,
      ),
    )
    const stations = [...new Set(eating.flatMap((p) => p.dishes.map((d) => d.station)))].filter((s) => s !== 'bar')
    if (stations.length)
      out.push(
        all((l) => {
          const where = list(stations.map((s) => STATION[s][l]), l)
          return l === 'pt'
            ? `Limpar antes: ${where}. Lavar as mãos e trocar as luvas.`
            : l === 'es'
              ? `Limpiar antes: ${where}. Lavarse las manos y cambiar los guantes.`
              : `Clean first: ${where}. Wash hands and change gloves.`
        }),
      )
    out.push(
      all((l) =>
        order.scene === 'home'
          ? l === 'pt'
            ? 'Embalar esses pratos à parte, lacrar e escrever o número do lugar na tampa.'
            : l === 'es'
              ? 'Empaquetar esos platos aparte, precintarlos y escribir el número del asiento en la tapa.'
              : 'Pack those dishes separately, seal them and write the seat number on the lid.'
          : l === 'pt'
            ? 'Servir esses pratos separados, com o número do lugar.'
            : l === 'es'
              ? 'Servir esos platos por separado, con el número del asiento.'
              : 'Serve those dishes separately, with the seat number.',
      ),
    )
  }
  const severe = plates.filter((p) => p.severe && exposed.some((l) => l.keepAway.includes(p.seat)))
  for (const p of severe)
    out.push(
      all((l) =>
        l === 'pt'
          ? `Lugar ${p.seat} reage até a vapor de ${names(p.avoid, l)}: servir longe dele.`
          : l === 'es'
            ? `El asiento ${p.seat} reacciona incluso al vapor de ${names(p.avoid, l)}: servir lejos de ahí.`
            : `Seat ${p.seat} reacts even to vapor from ${names(p.avoid, l)}: serve it far from there.`,
      ),
    )
  return out
}
