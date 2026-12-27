import type { Person, Scene } from './types.ts'
import { pick, rng, shuffle } from './rng.ts'
import { RULES } from './rules.ts'

/**
 * Mesas sorteadas para teste. A mistura é mais difícil que a vida real de propósito: toda mesa tem
 * pelo menos uma alergia que trava, alguém que dirige e uma dieta. Não é uma estimativa da população.
 */
const NAMES = [
  'Ana', 'Artur', 'Aline', 'André', 'Bianca', 'Breno', 'Bruna', 'Caio', 'Camilo', 'Cecília', 'Clara', 'Dani', 'Davi', 'Débora', 'Duda',
  'Elias', 'Érica', 'Fábio', 'Flora', 'Gabi', 'Gil', 'Hana', 'Heitor', 'Helena', 'Iara', 'Igor', 'Ivo', 'Jonas', 'Júlia', 'Kauã',
  'Laís', 'Larissa', 'Léo', 'Lívia', 'Luan', 'Maia', 'Marina', 'Mateus', 'Mel', 'Murilo', 'Nair', 'Nina', 'Noa', 'Omar', 'Otávio',
  'Paulo', 'Pietra', 'Rafa', 'Renan', 'Rosa', 'Ruan', 'Samir', 'Sofia', 'Taís', 'Téo', 'Ugo', 'Vera', 'Wesley', 'Yara', 'Zeca',
]

const ids = (level: string) => RULES.filter((r) => r.level === level).map((r) => r.id)
const ALLERGY = ids('allergy')
const HEALTH = ids('health')
const DIET = ids('diet')
const DRINK = ids('drink')
const TASTE = ids('taste')

export interface Table {
  seed: number
  scene: Scene
  people: Person[]
}

export function generateTable(seed: number, scene: Scene, size = scene === 'bar' ? 12 : 8): Table {
  const rand = rng(seed * 2 + (scene === 'bar' ? 0 : 1))
  const names = shuffle(rand, NAMES).slice(0, size)
  const people: Person[] = names.map((name, i) => {
    const needs: string[] = []
    if (rand() < 0.22) needs.push(pick(rand, ALLERGY))
    if (scene === 'home' && rand() < 0.12) needs.push('law.minor')
    else if (rand() < 0.15) needs.push('law.driver')
    if (rand() < 0.1) needs.push(pick(rand, HEALTH))
    if (rand() < 0.4) needs.push(pick(rand, DIET))
    if (rand() < 0.4) needs.push(pick(rand, DRINK))
    if (rand() < 0.5) needs.push(pick(rand, TASTE))
    const wallet = pick(rand, ['pix', 'credit', 'voucher'] as const)
    return {
      id: `p${i + 1}`,
      name,
      needs: [...new Set(needs)],
      ...(needs[0]?.startsWith('allergy') && rand() < 0.4 ? { severe: true } : {}),
      wallet,
      ...(wallet === 'voucher' ? { voucher: 2000 + Math.floor(rand() * 6000) } : {}),
    }
  })
  const ensure = (level: string, options: string[]) => {
    if (people.some((p) => p.needs.some((n) => n.startsWith(`${level}.`)))) return
    const p = people[1 + Math.floor(rand() * (people.length - 1))] as Person
    p.needs.push(pick(rand, options))
  }
  ensure('allergy', ALLERGY)
  ensure('law', ['law.driver'])
  ensure('diet', DIET)
  return { seed, scene, people }
}

/** A mesa que abre no site. Doze pessoas fictícias em um bar. */
export const SAMPLE_BAR: readonly Person[] = [
  { id: 'nina', name: 'Nina', needs: [], wallet: 'credit' },
  { id: 'wesley', name: 'Wesley', needs: ['law.driver'], wallet: 'pix' },
  { id: 'ayumi', name: 'Ayumi', needs: ['allergy.crustaceans'], severe: true, wallet: 'credit' },
  { id: 'igor', name: 'Igor', needs: ['allergy.gluten'], wallet: 'pix' },
  { id: 'larissa', name: 'Larissa', needs: ['health.noAlcohol', 'health.noRaw'], wallet: 'voucher', voucher: 6000 },
  { id: 'samir', name: 'Samir', needs: ['diet.noPork', 'drink.noAlcohol'], wallet: 'pix' },
  { id: 'helena', name: 'Helena', needs: ['diet.vegan'], wallet: 'credit' },
  { id: 'bianca', name: 'Bianca', needs: ['health.noAlcohol'], wallet: 'pix' },
  { id: 'joao', name: 'João', needs: ['taste.cilantro'], wallet: 'voucher', voucher: 4000 },
  { id: 'thais', name: 'Thaís', needs: ['drink.onlyWine'], wallet: 'credit' },
  { id: 'marina', name: 'Marina', needs: ['diet.noLactose'], wallet: 'pix' },
  { id: 'ruan', name: 'Ruan', needs: [], wallet: 'credit' },
]

/** O jantar em casa. Oito pessoas fictícias. */
export const SAMPLE_HOME: readonly Person[] = [
  { id: 'caio', name: 'Caio', needs: [], wallet: 'credit' },
  { id: 'duda', name: 'Duda', needs: ['law.minor'], wallet: 'pix' },
  { id: 'omar', name: 'Omar', needs: ['diet.halal'], wallet: 'credit' },
  { id: 'livia', name: 'Lívia', needs: ['allergy.treenuts', 'allergy.peanut'], severe: true, wallet: 'pix' },
  { id: 'teo', name: 'Téo', needs: ['diet.vegetarian', 'taste.mushroom'], wallet: 'voucher', voucher: 5500 },
  { id: 'rosa', name: 'Rosa', needs: ['diet.noLactose', 'drink.onlyZero'], wallet: 'pix' },
  { id: 'jonas', name: 'Jonas', needs: ['law.driver'], wallet: 'credit' },
  { id: 'mel', name: 'Mel', needs: ['allergy.milk'], wallet: 'pix' },
]

export const sampleFor = (scene: Scene) => (scene === 'bar' ? SAMPLE_BAR : SAMPLE_HOME)
