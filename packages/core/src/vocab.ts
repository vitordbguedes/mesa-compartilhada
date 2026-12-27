import type { Allergen, Ingredient, Level, Section, Station, Text } from './types.ts'

const t = (pt: string, en: string): Text => ({ pt, en })

export const ALLERGENS: readonly Allergen[] = [
  'crustaceans',
  'molluscs',
  'fish',
  'peanut',
  'treenuts',
  'milk',
  'egg',
  'soy',
  'sesame',
  'gluten',
]

export const isAllergen = (x: Ingredient): x is Allergen => (ALLERGENS as readonly string[]).includes(x)

export const INGREDIENT: Record<Ingredient, Text> = {
  crustaceans: t('crustáceos', 'crustaceans'),
  molluscs: t('moluscos', 'molluscs'),
  fish: t('peixe', 'fish'),
  peanut: t('amendoim', 'peanut'),
  treenuts: t('castanhas', 'tree nuts'),
  milk: t('leite', 'milk'),
  egg: t('ovo', 'egg'),
  soy: t('soja', 'soy'),
  sesame: t('gergelim', 'sesame'),
  gluten: t('glúten', 'gluten'),
  beef: t('carne bovina', 'beef'),
  pork: t('carne de porco', 'pork'),
  poultry: t('frango', 'chicken'),
  lamb: t('cordeiro', 'lamb'),
  onion: t('cebola', 'onion'),
  cilantro: t('coentro', 'cilantro'),
  mushroom: t('cogumelo', 'mushroom'),
  olive: t('azeitona', 'olive'),
  chili: t('pimenta', 'chili'),
  pickles: t('picles', 'pickles'),
  eggplant: t('berinjela', 'eggplant'),
  garlic: t('alho', 'garlic'),
  ginger: t('gengibre', 'ginger'),
  tomato: t('tomate', 'tomato'),
  sugar: t('açúcar', 'sugar'),
  carb: t('pão, massa, arroz ou batata', 'bread, pasta, rice or potato'),
  raw: t('ingrediente cru', 'raw ingredient'),
}

export const STATION: Record<Station, Text> = {
  fryer: t('fritadeira', 'fryer'),
  grill: t('chapa', 'grill'),
  stove: t('fogão', 'stove'),
  oven: t('forno', 'oven'),
  cold: t('bancada fria', 'cold station'),
  bar: t('bar', 'bar'),
  sealed: t('lacrado', 'sealed'),
}

export const SECTION: Record<Section, Text> = {
  share: t('Para dividir', 'To share'),
  main: t('Pratos', 'Mains'),
  side: t('Acompanhamentos', 'Sides'),
  dessert: t('Sobremesas', 'Desserts'),
  alcohol: t('Com álcool', 'Alcohol'),
  soft: t('Sem álcool', 'Alcohol free'),
}

export const LEVEL: Record<Level, Text> = {
  allergy: t('Alergia', 'Allergy'),
  law: t('Lei', 'Law'),
  health: t('Saúde', 'Health'),
  diet: t('Dieta ou convicção', 'Diet or belief'),
  drink: t('Bebida', 'Drinks'),
  taste: t('Gosto', 'Taste'),
}

export const LEVELS = Object.keys(LEVEL) as Level[]

/** "a", "a e b", "a, b e c" */
export function list(xs: string[], locale: keyof Text = 'pt'): string {
  if (xs.length < 2) return xs[0] ?? ''
  return `${xs.slice(0, -1).join(', ')} ${locale === 'pt' ? 'e' : 'and'} ${xs[xs.length - 1]}`
}
