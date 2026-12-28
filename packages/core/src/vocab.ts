import type { Allergen, Ingredient, Level, Section, Station, Text } from './types.ts'

const t = (pt: string, en: string, es: string): Text => ({ pt, en, es })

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
  crustaceans: t('crustáceos', 'crustaceans', 'crustáceos'),
  molluscs: t('moluscos', 'molluscs', 'moluscos'),
  fish: t('peixe', 'fish', 'pescado'),
  peanut: t('amendoim', 'peanut', 'cacahuete'),
  treenuts: t('castanhas', 'tree nuts', 'frutos secos'),
  milk: t('leite', 'milk', 'leche'),
  egg: t('ovo', 'egg', 'huevo'),
  soy: t('soja', 'soy', 'soja'),
  sesame: t('gergelim', 'sesame', 'sésamo'),
  gluten: t('glúten', 'gluten', 'gluten'),
  beef: t('carne bovina', 'beef', 'carne de vacuno'),
  pork: t('carne de porco', 'pork', 'carne de cerdo'),
  poultry: t('frango', 'chicken', 'pollo'),
  lamb: t('cordeiro', 'lamb', 'cordero'),
  onion: t('cebola', 'onion', 'cebolla'),
  cilantro: t('coentro', 'cilantro', 'cilantro'),
  mushroom: t('cogumelo', 'mushroom', 'seta'),
  olive: t('azeitona', 'olive', 'aceituna'),
  chili: t('pimenta', 'chili', 'chile'),
  pickles: t('picles', 'pickles', 'pepinillos'),
  eggplant: t('berinjela', 'eggplant', 'berenjena'),
  garlic: t('alho', 'garlic', 'ajo'),
  ginger: t('gengibre', 'ginger', 'jengibre'),
  tomato: t('tomate', 'tomato', 'tomate'),
  sugar: t('açúcar', 'sugar', 'azúcar'),
  carb: t('pão, massa, arroz ou batata', 'bread, pasta, rice or potato', 'pan, pasta, arroz o patata'),
  raw: t('ingrediente cru', 'raw ingredient', 'ingrediente crudo'),
}

export const STATION: Record<Station, Text> = {
  fryer: t('fritadeira', 'fryer', 'freidora'),
  grill: t('chapa', 'grill', 'plancha'),
  stove: t('fogão', 'stove', 'fogón'),
  oven: t('forno', 'oven', 'horno'),
  cold: t('bancada fria', 'cold station', 'estación fría'),
  bar: t('bar', 'bar', 'bar'),
  sealed: t('lacrado', 'sealed', 'precintado'),
}

export const SECTION: Record<Section, Text> = {
  share: t('Para dividir', 'To share', 'Para compartir'),
  main: t('Pratos', 'Mains', 'Platos'),
  side: t('Acompanhamentos', 'Sides', 'Guarniciones'),
  dessert: t('Sobremesas', 'Desserts', 'Postres'),
  alcohol: t('Com álcool', 'Alcohol', 'Con alcohol'),
  soft: t('Sem álcool', 'Alcohol free', 'Sin alcohol'),
}

export const LEVEL: Record<Level, Text> = {
  allergy: t('Alergia', 'Allergy', 'Alergia'),
  law: t('Lei', 'Law', 'Ley'),
  health: t('Saúde', 'Health', 'Salud'),
  diet: t('Dieta ou convicção', 'Diet or belief', 'Dieta o convicción'),
  drink: t('Bebida', 'Drinks', 'Bebida'),
  taste: t('Gosto', 'Taste', 'Gusto'),
}

export const LEVELS = Object.keys(LEVEL) as Level[]

/** "a", "a e b", "a, b e c" */
export function list(xs: string[], locale: keyof Text = 'pt'): string {
  if (xs.length < 2) return xs[0] ?? ''
  const and = locale === 'pt' ? 'e' : locale === 'es' ? 'y' : 'and'
  return `${xs.slice(0, -1).join(', ')} ${and} ${xs[xs.length - 1]}`
}
