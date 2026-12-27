import * as fc from 'fast-check'
import { generateTable, VENUES, type Choice, type Order, type Person, type Scene } from '../src/index.ts'

/** Mesa e pedido sorteados, com respostas que a interface nunca deixaria passar: aceite em cima de trava, por exemplo. */
export const situation: fc.Arbitrary<{ people: Person[]; order: Order }> = fc
  .record({ seed: fc.nat(1_000_000), scene: fc.constantFrom<Scene>('bar', 'home'), size: fc.integer({ min: 2, max: 14 }) })
  .chain(({ seed, scene, size }) => {
    const { people } = generateTable(seed, scene, size)
    const venues = VENUES.filter((v) => v.scenes.includes(scene))
    return fc.constantFrom(...venues).chain((venue) =>
      fc
        .array(
          fc.record({
            item: fc.constantFrom(...venue.items.map((i) => i.id)),
            qty: fc.integer({ min: 1, max: 6 }),
            audience: fc.subarray(people.map((p) => p.id)),
            choices: fc.dictionary(fc.constantFrom(...people.map((p) => p.id)), fc.constantFrom<Choice>('asked', 'accepted', 'declined')),
          }),
          { maxLength: 7 },
        )
        .chain((lines) =>
          fc.record({
            people: fc.constant(people),
            order: fc.record({
              venue: fc.constant(venue.id),
              scene: fc.constant(scene),
              tip: fc.constantFrom(0, 10, 13),
              lines: fc.constant(lines.map((l, i) => ({ id: `l${i}`, ...l }))),
              kitchen: fc.dictionary(
                fc.tuple(fc.integer({ min: 1, max: people.length }), fc.nat(6)).map(([s, l]) => `${s}:l${l}`),
                fc.constantFrom<'yes' | 'no'>('yes', 'no'),
              ),
            }),
          }),
        ),
    )
  })
