/** Texto nas três línguas da interface. Toda frase que chega à tela nasce com as três. */
export interface Text {
  pt: string
  en: string
  es: string
}
export type Locale = keyof Text

/**
 * O que um item pode conter e que alguma regra conhece.
 * As classes de alergia seguem o Anexo III da RDC 727/2022 da Anvisa. Moluscos e gergelim não
 * estão naquela lista, mas entram aqui porque travam a refeição de quem reage a eles.
 */
export type Allergen =
  | 'crustaceans'
  | 'molluscs'
  | 'fish'
  | 'peanut'
  | 'treenuts'
  | 'milk'
  | 'egg'
  | 'soy'
  | 'sesame'
  | 'gluten'

export type Meat = 'beef' | 'pork' | 'poultry' | 'lamb'

export type Flavor =
  | 'onion'
  | 'cilantro'
  | 'mushroom'
  | 'olive'
  | 'chili'
  | 'pickles'
  | 'eggplant'
  | 'garlic'
  | 'ginger'
  | 'tomato'

export type Trait = 'sugar' | 'carb' | 'raw'

export type Ingredient = Allergen | Meat | Flavor | Trait

/** Onde o item é feito. É aqui que o traço de um prato passa para outro. */
export type Station = 'fryer' | 'grill' | 'stove' | 'oven' | 'cold' | 'bar' | 'sealed'

export type Drink = 'beer' | 'wine' | 'sparkling' | 'cocktail' | 'spirit' | 'soda' | 'sodaZero' | 'juice' | 'tea' | 'water'

/** `zero` é a cerveja 0,0%. Bebida com menos de 0,5% já é "não alcoólica" pelo Decreto 12.709/2025. */
export type Alcohol = 'none' | 'zero' | 'alcoholic'

export type Section = 'share' | 'main' | 'side' | 'dessert' | 'alcohol' | 'soft'

export interface MenuItem {
  id: string
  name: Text
  about: Text
  /** centavos */
  price: number
  /** quantas pessoas uma unidade serve */
  serves: number
  section: Section
  station: Station
  contains: Ingredient[]
  /** nome comum da espécie, como a rotulagem pede: "crustáceos (camarão)" */
  species?: Text
  drink?: Drink
  alcohol: Alcohol
  /** feito em equipamento que não recebe outro ingrediente (fritadeira só de batata, água separada) */
  dedicated?: boolean
  certified?: ('halal' | 'kosher')[]
  /** unidades que contam para o desconto por quantidade: um balde com 6 vale 6 */
  units?: number
  promo?: PromoId
  /** outras formas de pedir o mesmo item */
  aka?: { pt?: string[]; en?: string[]; es?: string[] }
}

export type PromoId = 'beer' | 'soda' | 'pizza' | 'taco' | 'cocktail'

export type Scene = 'bar' | 'home'

export interface Venue {
  id: string
  name: string
  kind: Text
  scenes: Scene[]
  /** centavos; só vale para o jantar em casa */
  deliveryFee: number
  items: MenuItem[]
}

/** O motivo de uma regra. É privado: só a própria pessoa vê. */
export type Level = 'allergy' | 'law' | 'health' | 'diet' | 'drink' | 'taste'

/** O que o sistema faz com a regra. */
export type Behavior = 'lock' | 'ask' | 'suggest'

export type Verdict = 'in' | Behavior

export type PayMethod = 'credit' | 'pix' | 'voucher'

export interface Person {
  id: string
  name: string
  /** ids das regras que a pessoa marcou. Guarda o efeito, nunca a causa. */
  needs: string[]
  /** alergia que reage a traço ou vapor: muda o protocolo da cozinha */
  severe?: boolean
  wallet?: PayMethod
  /** saldo do vale-refeição em centavos */
  voucher?: number
}

export type Choice = 'asked' | 'accepted' | 'declined'

export interface OrderLine {
  id: string
  item: string
  qty: number
  /** para quem o item foi pedido, antes de qualquer regra */
  audience: string[]
  /** o que cada pessoa respondeu no próprio celular */
  choices?: Record<string, Choice>
}

export interface Order {
  venue: string
  scene: Scene
  lines: OrderLine[]
  /** resposta da cozinha para cada pergunta de preparo separado */
  kitchen?: Record<string, 'yes' | 'no'>
  /** gorjeta em porcentagem inteira */
  tip?: number
}
