import type { Allergen, Behavior, Flavor, Ingredient, Level, MenuItem, Text } from './types.ts'
import { INGREDIENT } from './vocab.ts'

/**
 * As regras da mesa, como dados.
 *
 * Cada pessoa marca quais valem para ela. O sistema guarda o efeito ("sem álcool por saúde") e
 * nunca a causa (gestação, remédio, tratamento): a decisão não precisa da causa, e dado de saúde
 * que não existe não vaza.
 *
 * O nível diz por que a regra existe e define a ordem de precedência. O comportamento diz o que
 * o sistema faz:
 *   lock     ninguém inclui a pessoa, nem o anfitrião, nem ela mesma
 *   ask      fica fora até a própria pessoa aceitar, item por item
 *   suggest  fica fora por padrão e ela entra com um toque
 */
export interface Rule {
  id: string
  level: Level
  behavior: Behavior
  label: Text
  /** ingredientes (ou a bebida) que acionaram a regra; vazio quando ela não se aplica */
  match: (item: MenuItem) => Match[]
  basis: Text
  sources?: SourceId[]
}

export type Match = Ingredient | 'alcohol' | 'zeroBeer' | 'drinkType' | 'uncertified' | 'meatAndMilk'

export type SourceId =
  | 'rdc727'
  | 'ascia'
  | 'woo2011'
  | 'fryer2021'
  | 'fryer2026'
  | 'cdc2017'
  | 'eca'
  | 'ctb'
  | 'dec12709'
  | 'lgpd'
  | 'pat2026'

const BEHAVIOR: Record<Level, Behavior> = {
  allergy: 'lock',
  law: 'lock',
  health: 'lock',
  diet: 'ask',
  drink: 'suggest',
  taste: 'suggest',
}

const rule = (
  id: string,
  level: Level,
  label: Text,
  match: Rule['match'],
  basis: Text,
  sources?: SourceId[],
): Rule => ({ id, level, behavior: BEHAVIOR[level], label, match, basis, sources })

const has =
  (...xs: Ingredient[]) =>
  (item: MenuItem): Match[] =>
    item.contains.filter((c) => xs.includes(c))

const alcoholic = (item: MenuItem): Match[] => (item.alcohol === 'alcoholic' ? ['alcohol'] : [])

const LIST_BASIS: Text = {
  pt: 'Está na lista de alergênicos de declaração obrigatória da Anvisa.',
  en: 'On the Brazilian list of allergens that must be declared on labels.',
  es: 'Está en la lista brasileña de alérgenos de declaración obligatoria en el etiquetado.',
}
const EXTRA_BASIS: Text = {
  pt: 'Não está na lista da Anvisa, mas trava do mesmo jeito: quem reage não pode depender da lista.',
  en: 'Not on the Brazilian list, but it locks the same way: people who react cannot depend on the list.',
  es: 'No está en la lista brasileña, pero bloquea igual: quien reacciona no puede depender de la lista.',
}

const ALLERGY_LABEL: Record<Allergen, Text> = {
  crustaceans: { pt: 'Alergia a camarão e outros crustáceos', en: 'Allergic to shrimp and other crustaceans', es: 'Alergia al camarón y otros crustáceos' },
  molluscs: { pt: 'Alergia a moluscos (lula, polvo, mexilhão)', en: 'Allergic to molluscs (squid, octopus, mussels)', es: 'Alergia a moluscos (calamar, pulpo, mejillón)' },
  fish: { pt: 'Alergia a peixe', en: 'Allergic to fish', es: 'Alergia al pescado' },
  peanut: { pt: 'Alergia a amendoim', en: 'Allergic to peanut', es: 'Alergia al cacahuete' },
  treenuts: { pt: 'Alergia a castanhas', en: 'Allergic to tree nuts', es: 'Alergia a frutos secos' },
  milk: { pt: 'Alergia à proteína do leite', en: 'Allergic to milk protein', es: 'Alergia a la proteína de la leche' },
  egg: { pt: 'Alergia a ovo', en: 'Allergic to egg', es: 'Alergia al huevo' },
  soy: { pt: 'Alergia a soja', en: 'Allergic to soy', es: 'Alergia a la soja' },
  sesame: { pt: 'Alergia a gergelim', en: 'Allergic to sesame', es: 'Alergia al sésamo' },
  gluten: { pt: 'Glúten: nunca, nem traço', en: 'Gluten: never, not even traces', es: 'Gluten: nunca, ni rastro' },
}

const allergy = (a: Allergen): Rule => {
  const extra = a === 'molluscs' || a === 'sesame'
  if (a === 'crustaceans')
    return rule(
      'allergy.crustaceans',
      'allergy',
      ALLERGY_LABEL[a],
      has(a),
      {
        pt: 'Quem reage a camarão costuma precisar evitar todos os crustáceos, então a regra trava a classe inteira, não só o camarão.',
        en: 'People who react to shrimp are usually advised to avoid every crustacean, so the rule locks the whole class, not just shrimp.',
        es: 'Quien reacciona al camarón suele tener que evitar todos los crustáceos, así que la regla bloquea la clase entera, no solo el camarón.',
      },
      ['rdc727', 'ascia', 'woo2011'],
    )
  if (a === 'gluten')
    return rule(
      'allergy.gluten',
      'allergy',
      ALLERGY_LABEL[a],
      has(a),
      {
        pt: 'Vale para quem não pode nem traço. O sistema não pergunta o diagnóstico. Preparo em equipamento dividido vira pergunta para a cozinha.',
        en: 'For people who cannot have even traces. The system never asks for the diagnosis. Shared equipment becomes a question for the kitchen.',
        es: 'Vale para quien no puede ni rastro. El sistema no pregunta el diagnóstico. El equipo compartido se convierte en pregunta para la cocina.',
      },
      ['rdc727', 'fryer2021', 'fryer2026'],
    )
  if (a === 'milk')
    return rule(
      'allergy.milk',
      'allergy',
      ALLERGY_LABEL[a],
      has(a),
      {
        pt: 'Alergia à proteína é diferente de intolerância à lactose: uma trava, a outra pede aceite.',
        en: 'A protein allergy is not lactose intolerance: one locks, the other asks for consent.',
        es: 'La alergia a la proteína no es intolerancia a la lactosa: una bloquea, la otra pide aceptación.',
      },
      ['rdc727'],
    )
  return rule(`allergy.${a}`, 'allergy', ALLERGY_LABEL[a], has(a), extra ? EXTRA_BASIS : LIST_BASIS, extra ? undefined : ['rdc727'])
}

const TASTE: Flavor[] = ['onion', 'cilantro', 'mushroom', 'olive', 'chili', 'pickles', 'eggplant', 'garlic', 'ginger', 'tomato']

const TASTE_BASIS: Text = {
  pt: 'Preferência. Não trava nada: serve para o pedido chegar do jeito que a pessoa gosta.',
  en: 'A preference. It never locks anything: it just gets the order the way the person likes it.',
  es: 'Preferencia. No bloquea nada: sirve para que el pedido llegue como a la persona le gusta.',
}
const DIET_BASIS: Text = {
  pt: 'Escolha da pessoa. Só ela abre exceção, e a exceção vale para um item, não para a noite.',
  en: 'The person’s choice. Only they can make an exception, and it covers one item, not the whole night.',
  es: 'Elección de la persona. Solo ella abre una excepción, y la excepción vale para un ítem, no para la noche.',
}
const DRINK_BASIS: Text = {
  pt: 'Preferência de bebida. O sistema sugere outra e segue.',
  en: 'A drink preference. The system suggests another one and moves on.',
  es: 'Preferencia de bebida. El sistema sugiere otra y sigue.',
}

const MEATS: Ingredient[] = ['beef', 'pork', 'poultry', 'lamb']
const SEAFOOD: Ingredient[] = ['crustaceans', 'molluscs']

const certified = (kind: 'halal' | 'kosher', item: MenuItem): Match[] =>
  item.contains.some((c) => c === 'beef' || c === 'poultry' || c === 'lamb') && !item.certified?.includes(kind) ? ['uncertified'] : []

const onlyDrinks = (allowed: MenuItem['drink'][]) => (item: MenuItem): Match[] =>
  item.alcohol === 'alcoholic' && !allowed.includes(item.drink) ? ['drinkType'] : []

export const RULES: readonly Rule[] = [
  // 1. Alergia
  allergy('crustaceans'),
  allergy('molluscs'),
  allergy('fish'),
  allergy('peanut'),
  allergy('treenuts'),
  allergy('milk'),
  allergy('egg'),
  allergy('soy'),
  allergy('sesame'),
  allergy('gluten'),

  // 2. Lei
  rule(
    'law.minor',
    'law',
    { pt: 'Menor de 18 anos', en: 'Under 18', es: 'Menor de 18 años' },
    (item) => (item.alcohol === 'alcoholic' ? ['alcohol'] : item.alcohol === 'zero' ? ['zeroBeer'] : []),
    {
      pt: 'Servir bebida alcoólica a menor é crime (ECA, art. 243). Barrar também a cerveja 0,0% é decisão de produto, não lei.',
      en: 'Serving alcohol to minors is a crime in Brazil (ECA, art. 243). Blocking 0.0% beer as well is a product decision, not law.',
      es: 'Servir bebida alcohólica a un menor es delito en Brasil (ECA, art. 243). Bloquear también la cerveza 0,0% es decisión de producto, no ley.',
    },
    ['eca', 'dec12709'],
  ),
  rule(
    'law.driver',
    'law',
    { pt: 'Vai dirigir', en: 'Driving tonight', es: 'Va a conducir' },
    alcoholic,
    {
      pt: 'Qualquer concentração de álcool no sangue sujeita o motorista a penalidade (CTB, art. 276). Cerveja 0,0% passa.',
      en: 'In Brazil any blood alcohol level makes the driver liable (Traffic Code, art. 276). 0.0% beer is fine.',
      es: 'En Brasil cualquier concentración de alcohol en sangre sujeta al conductor a sanción (Código de Tránsito, art. 276). La cerveza 0,0% pasa.',
    },
    ['ctb', 'dec12709'],
  ),

  // 3. Saúde
  rule(
    'health.noAlcohol',
    'health',
    { pt: 'Sem álcool, por saúde', en: 'No alcohol, for health reasons', es: 'Sin alcohol, por salud' },
    alcoholic,
    {
      pt: 'O sistema não pergunta o motivo. Ninguém na mesa fica sabendo que existe um.',
      en: 'The system never asks why. Nobody at the table learns that there is a reason.',
      es: 'El sistema no pregunta el motivo. Nadie en la mesa se entera de que existe uno.',
    },
    ['lgpd'],
  ),
  rule(
    'health.noRaw',
    'health',
    { pt: 'Nada cru, por saúde', en: 'Nothing raw, for health reasons', es: 'Nada crudo, por salud' },
    has('raw'),
    { pt: 'Vale para peixe, carne e ovo crus. O motivo também não é pedido.', en: 'Covers raw fish, meat and egg. The reason is not asked either.', es: 'Cubre pescado, carne y huevo crudos. El motivo tampoco se pide.' },
    ['lgpd'],
  ),

  // 4. Dieta ou convicção
  rule('diet.vegan', 'diet', { pt: 'Vegano', en: 'Vegan', es: 'Vegano' }, has(...MEATS, 'fish', ...SEAFOOD, 'egg', 'milk'), DIET_BASIS),
  rule('diet.vegetarian', 'diet', { pt: 'Vegetariano', en: 'Vegetarian', es: 'Vegetariano' }, has(...MEATS, 'fish', ...SEAFOOD), DIET_BASIS),
  rule('diet.pescatarian', 'diet', { pt: 'Pescetariano', en: 'Pescatarian', es: 'Pescetariano' }, has(...MEATS), DIET_BASIS),
  rule('diet.noRedMeat', 'diet', { pt: 'Sem carne vermelha', en: 'No red meat', es: 'Sin carne roja' }, has('beef', 'pork', 'lamb'), DIET_BASIS),
  rule('diet.noPork', 'diet', { pt: 'Sem carne de porco', en: 'No pork', es: 'Sin carne de cerdo' }, has('pork'), {
    pt: 'O sistema não pergunta se é gosto, saúde ou religião. Convicção religiosa é dado sensível na LGPD.',
    en: 'The system does not ask whether it is taste, health or religion. Religious belief is sensitive data under Brazilian law.',
    es: 'El sistema no pregunta si es gusto, salud o religión. La convicción religiosa es dato sensible según la ley brasileña.',
  }, ['lgpd']),
  rule('diet.noSeafood', 'diet', { pt: 'Sem frutos do mar', en: 'No seafood', es: 'Sin marisco' }, has(...SEAFOOD), DIET_BASIS),
  rule('diet.noLactose', 'diet', { pt: 'Evita lactose', en: 'Avoids lactose', es: 'Evita la lactosa' }, has('milk'), {
    pt: 'Intolerância incomoda, mas a dose é da pessoa. Por isso pede aceite em vez de travar.',
    en: 'Intolerance is uncomfortable, but the dose is the person’s call. So it asks instead of locking.',
    es: 'La intolerancia molesta, pero la dosis la decide la persona. Por eso pide aceptación en vez de bloquear.',
  }),
  rule('diet.noGluten', 'diet', { pt: 'Evita glúten', en: 'Avoids gluten', es: 'Evita el gluten' }, has('gluten'), {
    pt: 'Para quem evita por escolha. Quem não pode nem traço marca a regra de cima, que trava.',
    en: 'For people who avoid it by choice. Anyone who cannot have traces picks the rule above, which locks.',
    es: 'Para quien lo evita por elección. Quien no puede ni rastro marca la regla de arriba, que bloquea.',
  }),
  rule('diet.noEgg', 'diet', { pt: 'Não come ovo', en: 'No egg', es: 'No come huevo' }, has('egg'), DIET_BASIS),
  rule('diet.noSugar', 'diet', { pt: 'Evita açúcar', en: 'Avoids sugar', es: 'Evita el azúcar' }, has('sugar'), DIET_BASIS),
  rule('diet.lowCarb', 'diet', { pt: 'Pouco carboidrato', en: 'Low carb', es: 'Poco carbohidrato' }, has('carb'), DIET_BASIS),
  rule(
    'diet.halal',
    'diet',
    { pt: 'Halal', en: 'Halal', es: 'Halal' },
    (item) => [...has('pork')(item), ...alcoholic(item), ...certified('halal', item)],
    {
      pt: 'Porco e álcool ficam fora. Outra carne sem certificação também fica fora até a pessoa decidir: o cardápio não prova o abate.',
      en: 'Pork and alcohol stay out. Other meat without certification also stays out until the person decides: a menu cannot prove how it was slaughtered.',
      es: 'El cerdo y el alcohol quedan fuera. Otra carne sin certificación también queda fuera hasta que la persona decida: el menú no prueba el sacrificio.',
    },
    ['lgpd'],
  ),
  rule(
    'diet.kosher',
    'diet',
    { pt: 'Kosher', en: 'Kosher', es: 'Kosher' },
    (item) => {
      const meat = item.contains.some((c) => c === 'beef' || c === 'poultry' || c === 'lamb')
      return [
        ...has('pork', ...SEAFOOD)(item),
        ...certified('kosher', item),
        ...(meat && item.contains.includes('milk') ? (['meatAndMilk'] as Match[]) : []),
      ]
    },
    {
      pt: 'Porco, frutos do mar e carne com leite ficam fora. Carne sem certificação também, até a pessoa decidir.',
      en: 'Pork, seafood and meat with milk stay out. Uncertified meat too, until the person decides.',
      es: 'El cerdo, el marisco y la carne con leche quedan fuera. La carne sin certificación también, hasta que la persona decida.',
    },
    ['lgpd'],
  ),

  // 5. Bebida
  rule('drink.noAlcohol', 'drink', { pt: 'Não bebe álcool', en: 'Does not drink alcohol', es: 'No bebe alcohol' }, alcoholic, DRINK_BASIS),
  rule('drink.onlyBeer', 'drink', { pt: 'De álcool, só cerveja', en: 'Only beer', es: 'De alcohol, solo cerveza' }, onlyDrinks(['beer']), DRINK_BASIS),
  rule('drink.onlyWine', 'drink', { pt: 'De álcool, só vinho', en: 'Only wine', es: 'De alcohol, solo vino' }, onlyDrinks(['wine', 'sparkling']), DRINK_BASIS),
  rule(
    'drink.noSoda',
    'drink',
    { pt: 'Não bebe refrigerante', en: 'No soda', es: 'No bebe refresco' },
    (item) => (item.drink === 'soda' || item.drink === 'sodaZero' ? ['drinkType'] : []),
    DRINK_BASIS,
  ),
  rule(
    'drink.onlyZero',
    'drink',
    { pt: 'Refrigerante só zero', en: 'Only sugar-free soda', es: 'Refresco solo zero' },
    (item) => (item.drink === 'soda' ? ['drinkType'] : []),
    DRINK_BASIS,
  ),

  // 6. Gosto
  ...TASTE.map((f) =>
    rule(`taste.${f}`, 'taste', { pt: `Sem ${INGREDIENT[f].pt}`, en: `No ${INGREDIENT[f].en}`, es: `Sin ${INGREDIENT[f].es}` }, has(f), TASTE_BASIS),
  ),
  rule('taste.raw', 'taste', { pt: 'Prefere nada cru', en: 'Prefers nothing raw', es: 'Prefiere nada crudo' }, has('raw'), TASTE_BASIS),
]

const BY_ID = new Map(RULES.map((r) => [r.id, r]))

export function ruleById(id: string): Rule {
  const r = BY_ID.get(id)
  if (!r) throw new Error(`Regra desconhecida: ${id}`)
  return r
}

export const isRule = (id: string) => BY_ID.has(id)

/** Conferidas em 27/12/2026. O link e a frase de cada uma estão em docs/fontes.md. */
export const SOURCES: Record<SourceId, { label: Text; url: string }> = {
  rdc727: {
    label: { pt: 'Anvisa, RDC 727/2022, Anexo III', en: 'Anvisa, RDC 727/2022, Annex III', es: 'Anvisa, RDC 727/2022, Anexo III' },
    url: 'https://antigo.anvisa.gov.br/documents/10181/6503668/(1)RDC_727_2022_COMP.pdf/8167fbac-395a-4189-ab43-024e4d3aa667',
  },
  ascia: {
    label: { pt: 'ASCIA, perguntas sobre alergia a frutos do mar, 2024', en: 'ASCIA, Seafood allergy FAQ, 2024', es: 'ASCIA, preguntas sobre alergia a mariscos, 2024' },
    url: 'https://www.allergy.org.au/images/pc/ASCIA_PC_Seafood_Allergy_FAQ_2024.pdf',
  },
  woo2011: {
    label: { pt: 'Woo e Bahna, Clinical and Translational Allergy, 2011', en: 'Woo and Bahna, Clinical and Translational Allergy, 2011', es: 'Woo y Bahna, Clinical and Translational Allergy, 2011' },
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3294628',
  },
  fryer2021: {
    label: { pt: 'Thompson e outros, Frontiers in Nutrition, 2021', en: 'Thompson et al., Frontiers in Nutrition, 2021', es: 'Thompson y otros, Frontiers in Nutrition, 2021' },
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8021893',
  },
  fryer2026: {
    label: { pt: 'Weisbrod e outros, Nutrients, 2026', en: 'Weisbrod et al., Nutrients, 2026', es: 'Weisbrod y otros, Nutrients, 2026' },
    url: 'https://news-medical.net/news/20261022/Are-shared-fryers-really-off-limits-for-people-with-celiac-disease.aspx',
  },
  cdc2017: {
    label: { pt: 'CDC, MMWR 66(15), 2017', en: 'CDC, MMWR 66(15), 2017', es: 'CDC, MMWR 66(15), 2017' },
    url: 'https://www.cdc.gov/mmwr/volumes/66/wr/mm6615a2.htm',
  },
  eca: {
    label: { pt: 'Lei 8.069/1990 (ECA), art. 243', en: 'Law 8,069/1990 (ECA), art. 243', es: 'Ley 8.069/1990 (ECA), art. 243' },
    url: 'https://www.planalto.gov.br/ccivil_03/leis/l8069.htm',
  },
  ctb: {
    label: { pt: 'Lei 9.503/1997 (CTB), art. 276, redação da Lei 12.760/2012', en: 'Law 9,503/1997 (Traffic Code), art. 276', es: 'Ley 9.503/1997 (Código de Tránsito), art. 276' },
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/L12760.htm',
  },
  dec12709: {
    label: { pt: 'Decreto 12.709/2025, art. 11', en: 'Decree 12,709/2025, art. 11', es: 'Decreto 12.709/2025, art. 11' },
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12709.htm',
  },
  lgpd: {
    label: { pt: 'Lei 13.709/2018 (LGPD), arts. 5º, 6º e 11', en: 'Law 13,709/2018 (LGPD), arts. 5, 6 and 11', es: 'Ley 13.709/2018 (LGPD), arts. 5, 6 y 11' },
    url: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm',
  },
  pat2026: {
    label: { pt: 'Ministério do Trabalho notifica 115 empresas de vale-refeição, 31/08/2026', en: 'Labor Ministry notifies 115 meal voucher companies, Aug 31, 2026', es: 'El Ministerio de Trabajo notifica a 115 empresas de vales de comida, 31/08/2026' },
    url: 'https://www.agazeta.com.br/economia/governo-notifica-gigantes-de-vale-refeicao-por-permitir-compra-de-bebida-alcoolica-0826',
  },
}
