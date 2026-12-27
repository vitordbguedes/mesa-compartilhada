import type { MenuItem, Person, Verdict } from '../src/index.ts'

/**
 * Segunda implementação das regras, escrita sem olhar para a primeira: uma tabela plana com o que
 * cada marcação proíbe e a força da proibição. Se alguém mudar uma regra no catálogo sem querer,
 * as duas deixam de concordar e o teste aponta o prato.
 */
type Row = [force: 1 | 2 | 3, forbids: string]

const MEAT = 'beef pork poultry lamb'
const SEA = 'crustaceans molluscs'

const TABLE: Record<string, Row> = {
  'allergy.crustaceans': [3, 'crustaceans'],
  'allergy.molluscs': [3, 'molluscs'],
  'allergy.fish': [3, 'fish'],
  'allergy.peanut': [3, 'peanut'],
  'allergy.treenuts': [3, 'treenuts'],
  'allergy.milk': [3, 'milk'],
  'allergy.egg': [3, 'egg'],
  'allergy.soy': [3, 'soy'],
  'allergy.sesame': [3, 'sesame'],
  'allergy.gluten': [3, 'gluten'],
  'law.minor': [3, '@alcoholic @zero'],
  'law.driver': [3, '@alcoholic'],
  'health.noAlcohol': [3, '@alcoholic'],
  'health.noRaw': [3, 'raw'],
  'diet.vegan': [2, `${MEAT} fish ${SEA} egg milk`],
  'diet.vegetarian': [2, `${MEAT} fish ${SEA}`],
  'diet.pescatarian': [2, MEAT],
  'diet.noRedMeat': [2, 'beef pork lamb'],
  'diet.noPork': [2, 'pork'],
  'diet.noSeafood': [2, SEA],
  'diet.noLactose': [2, 'milk'],
  'diet.noGluten': [2, 'gluten'],
  'diet.noEgg': [2, 'egg'],
  'diet.noSugar': [2, 'sugar'],
  'diet.lowCarb': [2, 'carb'],
  'diet.halal': [2, 'pork @alcoholic beef-halal poultry-halal lamb-halal'],
  'diet.kosher': [2, `pork ${SEA} beef-kosher poultry-kosher lamb-kosher @meatmilk`],
  'drink.noAlcohol': [1, '@alcoholic'],
  'drink.onlyBeer': [1, '#wine #sparkling #cocktail #spirit'],
  'drink.onlyWine': [1, '#beer #cocktail #spirit'],
  'drink.noSoda': [1, '#soda #sodaZero'],
  'drink.onlyZero': [1, '#soda'],
  'taste.onion': [1, 'onion'],
  'taste.cilantro': [1, 'cilantro'],
  'taste.mushroom': [1, 'mushroom'],
  'taste.olive': [1, 'olive'],
  'taste.chili': [1, 'chili'],
  'taste.pickles': [1, 'pickles'],
  'taste.eggplant': [1, 'eggplant'],
  'taste.garlic': [1, 'garlic'],
  'taste.ginger': [1, 'ginger'],
  'taste.tomato': [1, 'tomato'],
  'taste.raw': [1, 'raw'],
}

export const KNOWN = Object.keys(TABLE)

function tags(item: MenuItem): Set<string> {
  const out = new Set<string>(item.contains)
  if (item.alcohol !== 'none') out.add(`@${item.alcohol}`)
  if (item.drink && item.alcohol !== 'zero') out.add(`#${item.drink}`)
  for (const m of ['beef', 'poultry', 'lamb'] as const) {
    if (!item.contains.includes(m)) continue
    for (const seal of ['halal', 'kosher'] as const) if (!item.certified?.includes(seal)) out.add(`${m}-${seal}`)
    if (item.contains.includes('milk')) out.add('@meatmilk')
  }
  return out
}

const WORD: Record<number, Verdict> = { 0: 'in', 1: 'suggest', 2: 'ask', 3: 'lock' }

export function oracle(person: Pick<Person, 'needs'>, item: MenuItem): Verdict {
  const t = tags(item)
  let force = 0
  for (const need of person.needs) {
    const row = TABLE[need]
    if (!row) throw new Error(`O oráculo não conhece ${need}`)
    if (row[1].split(' ').some((x) => t.has(x))) force = Math.max(force, row[0])
  }
  return WORD[force] as Verdict
}
