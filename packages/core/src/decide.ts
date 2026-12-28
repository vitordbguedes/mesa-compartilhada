import type { Behavior, Level, MenuItem, Person, Text, Verdict } from './types.ts'
import { INGREDIENT, isAllergen, LEVELS, list } from './vocab.ts'
import { ruleById, type Match, type Rule } from './rules.ts'

export interface Hit {
  rule: Rule
  because: Match[]
}

export interface Decision {
  verdict: Verdict
  /** todas as regras que se aplicaram, da mais forte para a mais fraca */
  hits: Hit[]
}

const STRENGTH: Record<Verdict, number> = { in: 0, suggest: 1, ask: 2, lock: 3 }

export const strength = (v: Verdict) => STRENGTH[v]
const stronger = (a: Verdict, b: Behavior): Verdict => (STRENGTH[b] > STRENGTH[a] ? b : a)
const order = (l: Level) => LEVELS.indexOf(l)

/** Cruza uma pessoa com um item. Sem modelo, sem sorteio e sem estado: a mesma entrada dá sempre a mesma resposta. */
export function decide(person: Pick<Person, 'needs'>, item: MenuItem): Decision {
  const hits: Hit[] = []
  let verdict: Verdict = 'in'
  for (const id of new Set(person.needs)) {
    const rule = ruleById(id)
    const because = rule.match(item)
    if (!because.length) continue
    hits.push({ rule, because })
    verdict = stronger(verdict, rule.behavior)
  }
  hits.sort((a, b) => order(a.rule.level) - order(b.rule.level) || a.rule.id.localeCompare(b.rule.id))
  return { verdict, hits }
}

const SPECIAL: Record<Exclude<Match, keyof typeof INGREDIENT>, Text> = {
  alcohol: { pt: 'álcool', en: 'alcohol', es: 'alcohol' },
  zeroBeer: { pt: 'cerveja 0,0%', en: '0.0% beer', es: 'cerveza 0,0%' },
  drinkType: { pt: 'outra bebida', en: 'a different drink', es: 'otra bebida' },
  uncertified: { pt: 'carne sem certificação no cardápio', en: 'meat with no certification on the menu', es: 'carne sin certificación en el menú' },
  meatAndMilk: { pt: 'carne com leite no mesmo prato', en: 'meat and milk in the same dish', es: 'carne con leche en el mismo plato' },
}

const isIngredient = (m: Match): m is keyof typeof INGREDIENT => m in INGREDIENT

/** Nome do que acionou a regra. Quando o item diz a espécie, ela aparece: "crustáceos (camarão)". */
export function matchText(m: Match, item: MenuItem): Text {
  if (!isIngredient(m)) return SPECIAL[m]
  const base = INGREDIENT[m]
  if (item.species && isAllergen(m) && (m === 'crustaceans' || m === 'molluscs' || m === 'fish'))
    return { pt: `${base.pt} (${item.species.pt})`, en: `${base.en} (${item.species.en})`, es: `${base.es} (${item.species.es})` }
  return base
}

/** A frase que só a própria pessoa lê. */
export function explain(hit: Hit, item: MenuItem): Text {
  const pt = list(hit.because.map((m) => matchText(m, item).pt), 'pt')
  const en = list(hit.because.map((m) => matchText(m, item).en), 'en')
  const es = list(hit.because.map((m) => matchText(m, item).es), 'es')
  return { pt: `${hit.rule.label.pt}: tem ${pt}.`, en: `${hit.rule.label.en}: contains ${en}.`, es: `${hit.rule.label.es}: contiene ${es}.` }
}
