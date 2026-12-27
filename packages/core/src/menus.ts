import type { Alcohol, Drink, Ingredient, MenuItem, PromoId, Scene, Section, Station, Text, Venue } from './types.ts'

/**
 * Dez restaurantes fictícios. Os ingredientes, a praça da cozinha e o preço foram escritos à mão
 * e revisados item a item, porque o motor só é tão bom quanto a ficha do prato.
 */

type Extra = Partial<Pick<MenuItem, 'species' | 'dedicated' | 'certified' | 'units' | 'promo' | 'aka'>>

const cents = (reais: number) => Math.round(reais * 100)

const food = (
  id: string,
  section: Section,
  station: Station,
  serves: number,
  reais: number,
  name: [string, string],
  about: [string, string],
  contains: Ingredient[],
  extra: Extra = {},
): MenuItem => ({
  id,
  name: { pt: name[0], en: name[1] },
  about: { pt: about[0], en: about[1] },
  price: cents(reais),
  serves,
  section,
  station,
  contains,
  alcohol: 'none',
  ...extra,
})

const drink = (
  id: string,
  kind: Drink,
  serves: number,
  reais: number,
  name: [string, string],
  about: [string, string],
  contains: Ingredient[] = [],
  extra: Extra & { alcohol?: Alcohol; station?: Station } = {},
): MenuItem => {
  const strong = kind === 'beer' || kind === 'wine' || kind === 'sparkling' || kind === 'cocktail' || kind === 'spirit'
  const { alcohol = strong ? 'alcoholic' : 'none', station = 'sealed', ...rest } = extra
  const promo: PromoId | undefined = kind === 'beer' ? 'beer' : kind === 'soda' || kind === 'sodaZero' ? 'soda' : undefined
  return {
    id,
    name: { pt: name[0], en: name[1] },
    about: { pt: about[0], en: about[1] },
    price: cents(reais),
    serves,
    section: alcohol === 'alcoholic' ? 'alcohol' : 'soft',
    station,
    contains,
    drink: kind,
    alcohol,
    ...(promo ? { promo } : {}),
    ...rest,
  }
}

const SHRIMP: Text = { pt: 'camarão', en: 'shrimp' }

/** Bebidas sem álcool que quase toda casa tem. */
const softDrinks = (p: string, juices = true): MenuItem[] => [
  drink(`${p}-cola`, 'soda', 1, 7.9, ['Cola lata', 'Cola can'], ['350 ml, gelada', '350 ml, cold'], ['sugar'], { aka: { pt: ['coca', 'coca cola', 'coquinha'], en: ['coke', 'cola'] } }),
  drink(`${p}-cola-zero`, 'sodaZero', 1, 7.9, ['Cola zero lata', 'Cola zero can'], ['350 ml, sem açúcar', '350 ml, sugar free'], [], { aka: { pt: ['coca zero', 'cola sem açúcar'], en: ['coke zero', 'diet cola', 'diet coke'] } }),
  drink(`${p}-guarana`, 'soda', 1, 7.5, ['Guaraná lata', 'Guaraná can'], ['350 ml, gelado', '350 ml, cold'], ['sugar'], { aka: { pt: ['guaraná'], en: ['guarana'] } }),
  drink(`${p}-guarana-zero`, 'sodaZero', 1, 7.5, ['Guaraná zero lata', 'Guaraná zero can'], ['350 ml, sem açúcar', '350 ml, sugar free'], [], { aka: { pt: ['guaraná zero', 'guaraná diet'], en: ['guarana zero'] } }),
  drink(`${p}-lime-soda`, 'soda', 1, 7.5, ['Refrigerante de limão lata', 'Lemon-lime soda can'], ['350 ml, gelado', '350 ml, cold'], ['sugar'], { aka: { pt: ['refri de limão', 'soda limonada', 'soda'], en: ['lemon soda', 'lime soda'] } }),
  drink(`${p}-orange-soda`, 'soda', 1, 7.5, ['Refrigerante de laranja lata', 'Orange soda can'], ['350 ml, gelado', '350 ml, cold'], ['sugar'], { aka: { pt: ['refri de laranja'], en: ['orange soda'] } }),
  drink(`${p}-tonic`, 'soda', 1, 7.5, ['Água tônica lata', 'Tonic water can'], ['350 ml, vai bem com limão', '350 ml, good with lime'], ['sugar'], { aka: { pt: ['tônica'], en: ['tonic'] } }),
  ...(juices
    ? [
        drink(`${p}-orange-juice`, 'juice', 1, 12.9, ['Suco de laranja', 'Orange juice'], ['500 ml, espremido na hora, sem açúcar', '500 ml, freshly squeezed, no sugar'], [], { station: 'bar', aka: { pt: ['suco'], en: ['oj', 'juice'] } }),
        drink(`${p}-pineapple-juice`, 'juice', 1, 13.9, ['Suco de abacaxi com hortelã', 'Pineapple and mint juice'], ['500 ml, adoçado', '500 ml, sweetened'], ['sugar'], { station: 'bar', aka: { pt: ['suco de abacaxi'], en: ['pineapple juice'] } }),
        drink(`${p}-hibiscus-tea`, 'tea', 1, 9.9, ['Chá gelado de hibisco', 'Iced hibiscus tea'], ['400 ml, sem açúcar', '400 ml, no sugar'], [], { station: 'bar', aka: { pt: ['chá gelado', 'chá'], en: ['iced tea', 'tea'] } }),
      ]
    : []),
  drink(`${p}-water`, 'water', 1, 5.5, ['Água sem gás', 'Still water'], ['500 ml', '500 ml'], [], { aka: { pt: ['água', 'água mineral', 'aguinha'], en: ['water'] } }),
  drink(`${p}-sparkling-water`, 'water', 1, 5.9, ['Água com gás', 'Sparkling water'], ['500 ml', '500 ml'], [], { aka: { pt: ['água gasosa'], en: ['fizzy water'] } }),
]

const zeroBeer = (p: string): MenuItem =>
  drink(`${p}-zero-beer`, 'beer', 1, 12.9, ['Cerveja 0,0%', '0.0% beer'], ['355 ml, sem álcool, leva cevada', '355 ml, alcohol free, made with barley'], ['gluten'], {
    alcohol: 'zero',
    aka: { pt: ['cerveja sem álcool', 'cerveja zero', 'long neck zero', 'zero álcool', 'cerveja zero zero'], en: ['alcohol free beer', 'non alcoholic beer', 'zero beer'] },
  })

const longNeck = (p: string, reais: number): MenuItem =>
  drink(`${p}-long-neck`, 'beer', 1, reais, ['Long neck pilsen', 'Pilsner long neck'], ['355 ml', '355 ml'], ['gluten'], {
    aka: { pt: ['long neck', 'longneck', 'cerveja', 'breja', 'cervejinha', 'gelada'], en: ['long neck', 'beer', 'bottle of beer'] },
  })

export const VENUES: readonly Venue[] = [
  {
    id: 'quintal',
    name: 'Quintal 22',
    kind: { pt: 'Bar e petiscos', en: 'Bar and snacks' },
    scenes: ['bar'],
    deliveryFee: cents(9.9),
    items: [
      food('q-potatoes', 'share', 'oven', 4, 42.9, ['Batata rústica com alecrim', 'Rustic potatoes with rosemary'], ['Assada, com maionese verde vegana', 'Baked, with vegan green mayo'], ['carb'], { aka: { pt: ['batata', 'batata rústica', 'batatas'], en: ['potatoes', 'rustic potatoes'] } }),
      food('q-cassava', 'share', 'fryer', 4, 36.9, ['Mandioca frita', 'Fried cassava'], ['Cozida e frita, com sal grosso', 'Boiled, then fried, with coarse salt'], ['carb'], { aka: { pt: ['mandioca', 'aipim', 'macaxeira'], en: ['cassava', 'yuca', 'fried yuca'] } }),
      food('q-tapioca', 'share', 'fryer', 4, 44.9, ['Dadinho de tapioca', 'Tapioca and cheese cubes'], ['16 unidades com queijo coalho e geleia de pimenta', '16 pieces with coalho cheese and chili jam'], ['milk', 'sugar', 'chili', 'carb'], { aka: { pt: ['dadinho', 'dadinhos', 'dadinhos de tapioca'], en: ['tapioca cubes', 'tapioca'] } }),
      food('q-cod-fritters', 'share', 'fryer', 4, 58.9, ['Bolinho de bacalhau', 'Salt cod fritters'], ['12 unidades com bacalhau, batata, ovo e farinha de trigo', '12 pieces with cod, potato, egg and wheat flour'], ['fish', 'egg', 'gluten', 'carb'], { species: { pt: 'bacalhau', en: 'cod' }, aka: { pt: ['bolinho', 'bolinhos de bacalhau', 'bacalhau'], en: ['cod fritters', 'cod balls'] } }),
      food('q-garlic-shrimp', 'share', 'stove', 4, 89.9, ['Camarão ao alho e óleo', 'Garlic shrimp'], ['400 g salteados no azeite, com pão de fermentação natural', '400 g sautéed in olive oil, with sourdough bread'], ['crustaceans', 'gluten', 'garlic', 'carb'], { species: SHRIMP, aka: { pt: ['camarão', 'camarão ao alho', 'camarão alho e óleo'], en: ['shrimp', 'prawns', 'garlic prawns'] } }),
      food('q-fried-chicken', 'share', 'fryer', 4, 54.9, ['Frango a passarinho', 'Garlic fried chicken'], ['800 g com alho e limão, sem farinha', '800 g with garlic and lime, no flour'], ['poultry', 'garlic'], { aka: { pt: ['frango', 'passarinho', 'frango passarinho'], en: ['fried chicken', 'chicken'] } }),
      food('q-pork-crackling', 'share', 'fryer', 4, 46.9, ['Torresmo de rolo', 'Rolled pork crackling'], ['Com limão e molho de pimenta', 'With lime and chili sauce'], ['pork', 'chili'], { aka: { pt: ['torresmo'], en: ['pork rinds', 'crackling', 'pork crackling'] } }),
      food('q-shrimp-cocktail', 'side', 'cold', 1, 38.9, ['Coquetel de camarão', 'Shrimp cocktail'], ['Taça individual com molho rosé', 'Individual glass with rosé sauce'], ['crustaceans', 'egg'], { species: SHRIMP, aka: { pt: ['coquetel'], en: ['shrimp cocktail'] } }),
      food('q-peanuts', 'side', 'cold', 6, 19.9, ['Amendoim torrado', 'Roasted peanuts'], ['Com páprica', 'With paprika'], ['peanut'], { aka: { pt: ['amendoim'], en: ['peanuts'] } }),
      food('q-guacamole', 'share', 'cold', 4, 38.9, ['Guacamole com nachos', 'Guacamole with nachos'], ['Abacate, tomate, limão, coentro e cebola roxa, com nachos de milho', 'Avocado, tomato, lime, cilantro and red onion, with corn chips'], ['cilantro', 'onion', 'tomato', 'carb'], { aka: { pt: ['guacamole', 'guaca', 'nachos'], en: ['guacamole', 'guac', 'nachos'] } }),
      food('q-board', 'share', 'grill', 6, 169.9, ['Tábua do Quintal', 'Quintal mixed grill'], ['Picanha, linguiça de porco, frango, mandioca, vinagrete e farofa de bacon', 'Picanha, pork sausage, chicken, cassava, salsa and bacon farofa'], ['beef', 'pork', 'poultry', 'onion', 'tomato', 'carb'], { aka: { pt: ['tábua', 'tábua mista'], en: ['mixed grill', 'meat board', 'board'] } }),
      food('q-picanha', 'share', 'grill', 4, 139.9, ['Picanha na chapa', 'Grilled picanha'], ['600 g com cebola, arroz, farofa e vinagrete', '600 g with onion, rice, farofa and salsa'], ['beef', 'onion', 'tomato', 'carb'], { aka: { pt: ['picanha'], en: ['picanha', 'steak'] } }),
      food('q-chicken-veg', 'main', 'grill', 2, 58.9, ['Frango grelhado com legumes', 'Grilled chicken with vegetables'], ['Peito de frango, abobrinha, cenoura e brócolis no azeite', 'Chicken breast, zucchini, carrot and broccoli in olive oil'], ['poultry'], { aka: { pt: ['frango grelhado', 'frango com legumes'], en: ['grilled chicken'] } }),
      food('q-moqueca', 'main', 'stove', 4, 159.9, ['Moqueca de camarão', 'Shrimp moqueca'], ['Leite de coco, dendê e coentro, com arroz e pirão', 'Coconut milk, dendê oil and cilantro, with rice and pirão'], ['crustaceans', 'fish', 'cilantro', 'chili', 'carb'], { species: SHRIMP, aka: { pt: ['moqueca'], en: ['moqueca', 'shrimp stew'] } }),
      food('q-lasagna', 'main', 'oven', 3, 79.9, ['Lasanha à bolonhesa', 'Lasagna bolognese'], ['Massa sem ovo, ragu bovino, bechamel e parmesão', 'Egg-free pasta, beef ragù, béchamel and parmesan'], ['beef', 'gluten', 'milk', 'tomato', 'carb'], { aka: { pt: ['lasanha', 'lasanha bolonhesa', 'lasanha de carne'], en: ['lasagna', 'beef lasagna'] } }),
      food('q-veg-lasagna', 'main', 'oven', 3, 72.9, ['Lasanha de abobrinha e ricota', 'Zucchini and ricotta lasagna'], ['Com molho de tomate', 'With tomato sauce'], ['gluten', 'milk', 'tomato', 'carb'], { aka: { pt: ['lasanha de abobrinha', 'lasanha vegetariana'], en: ['veggie lasagna', 'zucchini lasagna'] } }),
      food('q-gnocchi', 'main', 'stove', 2, 54.9, ['Nhoque ao sugo', 'Gnocchi in tomato sauce'], ['Nhoque de batata sem ovo, pelati e manjericão', 'Egg-free potato gnocchi, tomato and basil'], ['gluten', 'tomato', 'carb'], { aka: { pt: ['nhoque', 'inhoque'], en: ['gnocchi'] } }),
      food('q-smash', 'main', 'grill', 1, 36.9, ['Smash Quintal', 'Quintal smash burger'], ['Dois discos de 90 g, cheddar, picles, cebola e pão brioche', 'Two 90 g patties, cheddar, pickles, onion and brioche bun'], ['beef', 'egg', 'gluten', 'milk', 'pickles', 'onion', 'carb'], { aka: { pt: ['smash', 'hambúrguer', 'burger', 'smash burger'], en: ['smash', 'burger', 'hamburger'] } }),
      food('q-chickpea-burger', 'main', 'grill', 1, 34.9, ['Burger de grão-de-bico', 'Chickpea burger'], ['Tomate, alface, maionese vegana e pão sem ovo', 'Tomato, lettuce, vegan mayo and egg-free bun'], ['gluten', 'tomato', 'carb'], { aka: { pt: ['burger vegano', 'hambúrguer de grão de bico', 'burger vegetariano'], en: ['vegan burger', 'veggie burger'] } }),
      food('q-salad', 'side', 'cold', 3, 39.9, ['Salada da horta', 'Garden salad'], ['Folhas, tomate-cereja, palmito e molho de limão', 'Leaves, cherry tomato, heart of palm and lemon dressing'], ['tomato'], { aka: { pt: ['salada'], en: ['salad'] } }),
      food('q-mushrooms', 'share', 'stove', 3, 46.9, ['Cogumelos na manteiga', 'Mushrooms in butter'], ['Shimeji e shiitake na manteiga de ervas', 'Shimeji and shiitake in herb butter'], ['milk', 'mushroom'], { aka: { pt: ['cogumelos', 'cogumelo'], en: ['mushrooms'] } }),
      food('q-brownie', 'dessert', 'oven', 2, 32.9, ['Brownie com sorvete', 'Brownie with ice cream'], ['Chocolate, castanhas e sorvete de creme', 'Chocolate, nuts and vanilla ice cream'], ['egg', 'milk', 'sugar', 'gluten', 'treenuts', 'carb'], { aka: { pt: ['brownie'], en: ['brownie'] } }),
      food('q-churros', 'dessert', 'fryer', 4, 29.9, ['Churros com doce de leite', 'Churros with dulce de leche'], ['12 unidades, massa sem ovo', '12 pieces, egg-free dough'], ['milk', 'gluten', 'sugar', 'carb'], { aka: { pt: ['churros'], en: ['churros'] } }),
      food('q-fruit', 'dessert', 'cold', 2, 19.9, ['Salada de frutas', 'Fruit salad'], ['Frutas da estação, sem açúcar', 'Seasonal fruit, no added sugar'], [], { aka: { pt: ['frutas'], en: ['fruit'] } }),
      drink('q-bucket', 'beer', 6, 74.9, ['Balde de cerveja', 'Beer bucket'], ['6 long necks pilsen no gelo', '6 pilsner long necks on ice'], ['gluten'], { units: 6, aka: { pt: ['balde', 'balde de long neck', 'balde de breja'], en: ['bucket', 'bucket of beer'] } }),
      longNeck('q', 13.9),
      drink('q-ipa', 'beer', 2, 32.9, ['IPA artesanal 600 ml', 'Craft IPA 600 ml'], ['Lupulada, para dois copos', 'Hoppy, pours two glasses'], ['gluten'], { aka: { pt: ['ipa', 'cerveja artesanal'], en: ['ipa', 'craft beer'] } }),
      drink('q-tower', 'beer', 5, 89.9, ['Torre de chope 2,5 L', 'Draft beer tower 2.5 L'], ['Pilsen tirado na hora', 'Pilsner, freshly poured'], ['gluten'], { station: 'bar', aka: { pt: ['torre', 'torre de chope', 'chope'], en: ['beer tower', 'tower', 'draft beer'] } }),
      zeroBeer('q'),
      drink('q-gf-beer', 'beer', 1, 18.9, ['Cerveja sem glúten', 'Gluten-free beer'], ['355 ml, feita com sorgo', '355 ml, made with sorghum'], [], { aka: { pt: ['cerveja de sorgo'], en: ['sorghum beer'] } }),
      drink('q-red-wine', 'wine', 5, 119.9, ['Vinho tinto Malbec', 'Malbec red wine'], ['750 ml, argentino, seco', '750 ml, Argentine, dry'], [], { aka: { pt: ['vinho tinto', 'malbec', 'vinho'], en: ['red wine', 'malbec', 'wine'] } }),
      drink('q-white-wine', 'wine', 5, 109.9, ['Vinho branco Sauvignon Blanc', 'Sauvignon Blanc white wine'], ['750 ml, chileno, cítrico', '750 ml, Chilean, citrusy'], [], { aka: { pt: ['vinho branco', 'sauvignon'], en: ['white wine', 'sauvignon'] } }),
      drink('q-sparkling', 'sparkling', 6, 99.9, ['Espumante brut', 'Brut sparkling wine'], ['750 ml, nacional', '750 ml, Brazilian'], [], { aka: { pt: ['espumante'], en: ['sparkling wine', 'bubbly'] } }),
      drink('q-caipirinha', 'cocktail', 4, 69.9, ['Jarra de caipirinha', 'Caipirinha pitcher'], ['1 L, cachaça, limão e açúcar', '1 L, cachaça, lime and sugar'], ['sugar'], { station: 'bar', aka: { pt: ['caipirinha', 'caipirinhas'], en: ['caipirinha'] } }),
      drink('q-gin', 'cocktail', 1, 34.9, ['Gin tônica', 'Gin and tonic'], ['Com limão-siciliano e zimbro', 'With lemon and juniper'], ['sugar'], { station: 'bar', promo: 'cocktail', aka: { pt: ['gin', 'gim', 'gim tônica'], en: ['gin', 'g and t', 'gin tonic'] } }),
      drink('q-whisky', 'spirit', 1, 29.9, ['Dose de whisky 12 anos', '12-year whisky shot'], ['50 ml', '50 ml'], [], { station: 'bar', aka: { pt: ['whisky', 'uísque'], en: ['whisky', 'whiskey'] } }),
      drink('q-mocktail', 'juice', 1, 19.9, ['Mocktail de maracujá', 'Passion fruit mocktail'], ['Maracujá, hortelã e água com gás, adoçado', 'Passion fruit, mint and sparkling water, sweetened'], ['sugar'], { station: 'bar', aka: { pt: ['mocktail', 'drink sem álcool'], en: ['mocktail', 'virgin cocktail'] } }),
      ...softDrinks('q'),
    ],
  },
  {
    id: 'kanpai',
    name: 'Kanpai Izakaya',
    kind: { pt: 'Boteco japonês', en: 'Japanese pub' },
    scenes: ['bar'],
    deliveryFee: cents(8.9),
    items: [
      food('kp-karaage', 'share', 'fryer', 4, 52.9, ['Karaagê de frango', 'Chicken karaage'], ['Frango no shoyu, gengibre e alho, empanado em trigo', 'Chicken in soy sauce, ginger and garlic, in wheat batter'], ['poultry', 'soy', 'gluten', 'ginger', 'garlic', 'carb'], { aka: { pt: ['karaage', 'frango frito'], en: ['karaage', 'fried chicken'] } }),
      food('kp-edamame', 'side', 'stove', 4, 24.9, ['Edamame com flor de sal', 'Edamame with sea salt'], ['Soja verde cozida', 'Steamed green soybeans'], ['soy'], { aka: { pt: ['edamame'], en: ['edamame'] } }),
      food('kp-pork-gyoza', 'share', 'grill', 3, 39.9, ['Guioza de porco', 'Pork gyoza'], ['8 unidades com repolho e alho', '8 pieces with cabbage and garlic'], ['pork', 'gluten', 'soy', 'garlic', 'carb'], { aka: { pt: ['guioza', 'gyoza'], en: ['gyoza', 'pork dumplings', 'dumplings'] } }),
      food('kp-veg-gyoza', 'share', 'grill', 3, 34.9, ['Guioza de legumes', 'Vegetable gyoza'], ['8 unidades com óleo de gergelim', '8 pieces with sesame oil'], ['gluten', 'soy', 'sesame', 'carb'], { aka: { pt: ['guioza vegana', 'gyoza de legumes'], en: ['veggie gyoza', 'vegetable dumplings'] } }),
      food('kp-tempura', 'share', 'fryer', 3, 64.9, ['Tempurá de camarão', 'Shrimp tempura'], ['Massa de trigo e ovo', 'Wheat and egg batter'], ['crustaceans', 'gluten', 'egg', 'carb'], { species: SHRIMP, aka: { pt: ['tempurá', 'camarão empanado', 'camarão'], en: ['tempura', 'shrimp'] } }),
      food('kp-shimeji', 'share', 'stove', 3, 36.9, ['Shimeji na manteiga', 'Butter shimeji'], ['Com shoyu', 'With soy sauce'], ['milk', 'soy', 'gluten', 'mushroom'], { aka: { pt: ['shimeji', 'cogumelo'], en: ['shimeji', 'mushrooms'] } }),
      food('kp-sunomono', 'side', 'cold', 2, 18.9, ['Sunomono', 'Sunomono'], ['Pepino agridoce com gergelim', 'Sweet and sour cucumber with sesame'], ['sugar', 'sesame'], { aka: { pt: ['pepino'], en: ['cucumber salad'] } }),
      food('kp-sashimi', 'share', 'cold', 4, 109.9, ['Sashimi do dia', 'Sashimi of the day'], ['20 fatias de salmão e atum crus, com shoyu', '20 slices of raw salmon and tuna, with soy sauce'], ['fish', 'soy', 'gluten', 'ginger', 'raw'], { species: { pt: 'salmão e atum', en: 'salmon and tuna' }, aka: { pt: ['sashimi'], en: ['sashimi'] } }),
      food('kp-hot-roll', 'share', 'fryer', 2, 46.9, ['Hot roll de salmão', 'Fried salmon roll'], ['10 unidades com cream cheese, panko e gergelim', '10 pieces with cream cheese, panko and sesame'], ['fish', 'soy', 'sesame', 'gluten', 'milk', 'sugar', 'carb'], { species: { pt: 'salmão', en: 'salmon' }, aka: { pt: ['hot roll', 'hot'], en: ['hot roll'] } }),
      food('kp-yakitori', 'share', 'grill', 3, 44.9, ['Yakitori de frango', 'Chicken yakitori'], ['6 espetos com molho tarê', '6 skewers with tare sauce'], ['poultry', 'soy', 'gluten', 'sugar'], { aka: { pt: ['yakitori', 'espetinho', 'espeto de frango'], en: ['yakitori', 'chicken skewers'] } }),
      food('kp-tataki', 'share', 'grill', 3, 58.9, ['Tataki de carne', 'Beef tataki'], ['Selada por fora e crua por dentro, com ponzu', 'Seared outside, raw inside, with ponzu'], ['beef', 'soy', 'sesame', 'gluten', 'raw'], { aka: { pt: ['tataki'], en: ['tataki'] } }),
      food('kp-rice', 'side', 'stove', 2, 14.9, ['Gohan', 'Steamed rice'], ['Arroz japonês', 'Japanese rice'], ['carb'], { aka: { pt: ['gohan', 'arroz'], en: ['rice'] } }),
      food('kp-mochi', 'dessert', 'cold', 2, 24.9, ['Mochi de matchá', 'Matcha mochi'], ['4 unidades de arroz glutinoso, que não tem glúten', '4 pieces of glutinous rice, which has no gluten'], ['sugar', 'carb'], { aka: { pt: ['mochi'], en: ['mochi'] } }),
      drink('kp-bucket', 'beer', 6, 79.9, ['Balde de cerveja', 'Beer bucket'], ['6 long necks de lager japonesa', '6 long necks of Japanese lager'], ['gluten'], { units: 6, aka: { pt: ['balde', 'balde de long neck'], en: ['bucket', 'bucket of beer'] } }),
      drink('kp-draft', 'beer', 1, 16.9, ['Chope pilsen 500 ml', 'Draft pilsner 500 ml'], ['Tirado na hora', 'Freshly poured'], ['gluten'], { station: 'bar', aka: { pt: ['chope', 'cerveja', 'breja'], en: ['draft beer', 'beer', 'pint'] } }),
      zeroBeer('kp'),
      drink('kp-highball', 'spirit', 1, 32.9, ['Highball de whisky', 'Whisky highball'], ['Whisky japonês, água com gás e limão', 'Japanese whisky, soda water and lemon'], [], { station: 'bar', promo: 'cocktail', aka: { pt: ['highball', 'whisky'], en: ['highball', 'whisky'] } }),
      drink('kp-sake', 'spirit', 3, 59.9, ['Saquê gelado', 'Chilled sake'], ['300 ml, junmai seco', '300 ml, dry junmai'], [], { station: 'bar', aka: { pt: ['saquê', 'sake'], en: ['sake'] } }),
      drink('kp-green-tea', 'tea', 1, 9.9, ['Chá verde gelado', 'Iced green tea'], ['400 ml, sem açúcar', '400 ml, no sugar'], [], { station: 'bar', aka: { pt: ['chá verde'], en: ['green tea'] } }),
      ...softDrinks('kp'),
    ],
  },
  {
    id: 'mare',
    name: 'Maré Mansa',
    kind: { pt: 'Frutos do mar', en: 'Seafood' },
    scenes: ['bar'],
    deliveryFee: cents(11.9),
    items: [
      food('m-shrimp', 'share', 'fryer', 4, 94.9, ['Camarão empanado', 'Breaded shrimp'], ['Com molho tártaro', 'With tartar sauce'], ['crustaceans', 'egg', 'gluten', 'carb'], { species: SHRIMP, aka: { pt: ['camarão'], en: ['shrimp', 'fried shrimp'] } }),
      food('m-fish-strips', 'share', 'fryer', 4, 69.9, ['Isca de peixe', 'Fried fish strips'], ['Tilápia empanada com limão', 'Breaded tilapia with lime'], ['fish', 'gluten', 'carb'], { species: { pt: 'tilápia', en: 'tilapia' }, aka: { pt: ['isca', 'iscas de peixe', 'peixe'], en: ['fish strips', 'fried fish'] } }),
      food('m-moqueca', 'main', 'stove', 4, 179.9, ['Moqueca mista', 'Fish and shrimp moqueca'], ['Peixe e camarão no leite de coco e dendê', 'Fish and shrimp in coconut milk and dendê oil'], ['crustaceans', 'fish', 'cilantro', 'chili'], { species: SHRIMP, aka: { pt: ['moqueca'], en: ['moqueca', 'seafood stew'] } }),
      food('m-octopus-rice', 'main', 'stove', 3, 149.9, ['Arroz de polvo', 'Octopus rice'], ['Arroz cremoso com azeitonas', 'Creamy rice with olives'], ['molluscs', 'olive', 'carb'], { species: { pt: 'polvo', en: 'octopus' }, aka: { pt: ['polvo'], en: ['octopus'] } }),
      food('m-palm-pastel', 'share', 'fryer', 4, 42.9, ['Pastel de palmito', 'Heart of palm pastel'], ['8 unidades, massa com ovo', '8 pieces, pastry with egg'], ['egg', 'gluten', 'carb'], { aka: { pt: ['pastel', 'pastéis', 'pastéis de palmito'], en: ['pastel', 'pastries'] } }),
      food('m-ceviche', 'share', 'cold', 2, 64.9, ['Ceviche de peixe branco', 'White fish ceviche'], ['Peixe cru no limão, com cebola roxa, coentro e pimenta', 'Raw fish in lime, with red onion, cilantro and chili'], ['fish', 'raw', 'onion', 'cilantro', 'chili'], { species: { pt: 'peixe branco', en: 'white fish' }, aka: { pt: ['ceviche'], en: ['ceviche'] } }),
      food('m-coconut-rice', 'side', 'stove', 3, 28.9, ['Arroz de coco com legumes', 'Coconut rice with vegetables'], ['Arroz, leite de coco, abobrinha e cenoura', 'Rice, coconut milk, zucchini and carrot'], ['carb'], { aka: { pt: ['arroz de coco', 'arroz'], en: ['coconut rice', 'rice'] } }),
      longNeck('m', 13.9),
      zeroBeer('m'),
      drink('m-vinho-verde', 'wine', 5, 99.9, ['Vinho verde', 'Vinho verde'], ['750 ml, português, leve', '750 ml, Portuguese, light'], [], { aka: { pt: ['vinho', 'vinho branco'], en: ['wine', 'white wine'] } }),
      ...softDrinks('m'),
    ],
  },
  {
    id: 'tiotaco',
    name: 'Tío Taco Cantina',
    kind: { pt: 'Mexicano', en: 'Mexican' },
    scenes: ['bar', 'home'],
    deliveryFee: cents(7.9),
    items: [
      food('t-carnitas', 'main', 'grill', 1, 34.9, ['Tacos de carnitas', 'Carnitas tacos'], ['3 unidades com porco, cebola, coentro e salsa verde, tortilla de milho', '3 pieces with pork, onion, cilantro and salsa verde, corn tortilla'], ['pork', 'onion', 'cilantro', 'chili', 'carb'], { promo: 'taco', aka: { pt: ['tacos de porco', 'carnitas', 'taco de carnitas'], en: ['carnitas', 'pork tacos'] } }),
      food('t-chicken-taco', 'main', 'grill', 1, 32.9, ['Tacos de frango', 'Chicken tacos'], ['3 unidades com abacaxi, cebola e coentro, tortilla de milho', '3 pieces with pineapple, onion and cilantro, corn tortilla'], ['poultry', 'onion', 'cilantro', 'chili', 'carb'], { promo: 'taco', aka: { pt: ['taco de frango', 'tacos', 'taco'], en: ['chicken taco', 'tacos', 'taco'] } }),
      food('t-fish-taco', 'main', 'fryer', 1, 36.9, ['Tacos de peixe', 'Fish tacos'], ['3 unidades, peixe empanado na cerveja e maionese de chipotle', '3 pieces, beer-battered fish and chipotle mayo'], ['fish', 'gluten', 'egg', 'chili', 'carb'], { promo: 'taco', species: { pt: 'tilápia', en: 'tilapia' }, aka: { pt: ['taco de peixe'], en: ['fish taco'] } }),
      food('t-bean-burrito', 'main', 'grill', 1, 31.9, ['Burrito de feijão', 'Bean burrito'], ['Tortilla de trigo, feijão, arroz, pimentão e guacamole', 'Flour tortilla, beans, rice, peppers and guacamole'], ['gluten', 'cilantro', 'carb'], { aka: { pt: ['burrito', 'burrito vegano'], en: ['burrito', 'vegan burrito'] } }),
      food('t-nachos', 'share', 'oven', 4, 64.9, ['Nachos supremos', 'Loaded nachos'], ['Milho, cheddar, carne moída, jalapeño e sour cream', 'Corn chips, cheddar, ground beef, jalapeño and sour cream'], ['beef', 'milk', 'chili', 'carb'], { aka: { pt: ['nachos'], en: ['nachos'] } }),
      food('t-guacamole', 'share', 'cold', 4, 39.9, ['Guacamole com totopos', 'Guacamole with corn chips'], ['Com coentro e cebola', 'With cilantro and onion'], ['cilantro', 'onion', 'carb'], { aka: { pt: ['guacamole', 'guaca'], en: ['guacamole', 'guac'] } }),
      food('t-elote', 'side', 'grill', 2, 24.9, ['Elote', 'Elote'], ['Milho na brasa, maionese, queijo e páprica', 'Charred corn, mayo, cheese and paprika'], ['milk', 'egg', 'carb'], { aka: { pt: ['milho', 'milho na brasa'], en: ['corn', 'street corn'] } }),
      food('t-quesadilla', 'share', 'grill', 2, 29.9, ['Quesadilla de queijo', 'Cheese quesadilla'], ['Tortilla de trigo e queijo', 'Flour tortilla and cheese'], ['gluten', 'milk', 'carb'], { aka: { pt: ['quesadilla'], en: ['quesadilla'] } }),
      food('t-churros', 'dessert', 'fryer', 3, 26.9, ['Churros com chocolate', 'Churros with chocolate'], ['8 unidades com açúcar e canela', '8 pieces with sugar and cinnamon'], ['gluten', 'sugar', 'milk', 'carb'], { aka: { pt: ['churros'], en: ['churros'] } }),
      drink('t-margarita', 'cocktail', 4, 79.9, ['Jarra de margarita', 'Margarita pitcher'], ['1 L, tequila, limão e licor de laranja', '1 L, tequila, lime and orange liqueur'], ['sugar'], { station: 'bar', aka: { pt: ['margarita', 'margaritas'], en: ['margarita', 'margaritas'] } }),
      drink('t-bucket', 'beer', 5, 69.9, ['Balde de cerveja', 'Beer bucket'], ['5 lagers mexicanas com limão', '5 Mexican lagers with lime'], ['gluten'], { units: 5, aka: { pt: ['balde', 'cerveja', 'breja'], en: ['bucket', 'beer', 'bucket of beer'] } }),
      drink('t-jamaica', 'tea', 1, 11.9, ['Agua de jamaica', 'Agua de jamaica'], ['500 ml de hibisco, sem açúcar', '500 ml of hibiscus, no sugar'], [], { station: 'bar', aka: { pt: ['jamaica'], en: ['jamaica'] } }),
      ...softDrinks('t'),
    ],
  },
  {
    id: 'libano',
    name: 'Sabor do Líbano',
    kind: { pt: 'Árabe', en: 'Lebanese' },
    scenes: ['bar', 'home'],
    deliveryFee: cents(6.9),
    items: [
      food('l-mezze', 'share', 'cold', 4, 89.9, ['Mezze', 'Mezze platter'], ['Homus, babaganoush, coalhada, tabule e pão sírio', 'Hummus, babaganoush, labneh, tabbouleh and pita'], ['gluten', 'milk', 'sesame', 'eggplant', 'onion', 'tomato', 'garlic', 'carb'], { aka: { pt: ['mezze', 'mezzes', 'pastas'], en: ['mezze'] } }),
      food('l-beef-esfiha', 'share', 'oven', 3, 39.9, ['Esfiha de carne', 'Beef esfiha'], ['6 unidades com tomate e cebola', '6 pieces with tomato and onion'], ['beef', 'gluten', 'onion', 'tomato', 'carb'], { aka: { pt: ['esfiha', 'esfirra', 'esfirra de carne', 'esfihas de carne'], en: ['esfiha', 'beef pies'] } }),
      food('l-cheese-esfiha', 'share', 'oven', 3, 36.9, ['Esfiha de queijo', 'Cheese esfiha'], ['6 unidades com zaatar', '6 pieces with zaatar'], ['gluten', 'milk', 'sesame', 'carb'], { aka: { pt: ['esfirra de queijo', 'esfihas de queijo'], en: ['cheese pies'] } }),
      food('l-kibbeh', 'share', 'fryer', 4, 42.9, ['Quibe frito', 'Fried kibbeh'], ['8 unidades de trigo e carne', '8 pieces of bulgur and beef'], ['beef', 'gluten', 'onion', 'carb'], { aka: { pt: ['quibe', 'kibe', 'quibes'], en: ['kibbeh'] } }),
      food('l-falafel', 'share', 'fryer', 4, 38.9, ['Falafel com tahine', 'Falafel with tahini'], ['10 unidades de grão-de-bico e ervas', '10 pieces of chickpea and herbs'], ['sesame', 'cilantro'], { aka: { pt: ['falafel'], en: ['falafel'] } }),
      food('l-hummus', 'share', 'cold', 4, 29.9, ['Homus com azeite', 'Hummus with olive oil'], ['Pão à parte', 'Bread on the side'], ['sesame', 'garlic'], { aka: { pt: ['homus', 'húmus', 'hummus'], en: ['hummus'] } }),
      food('l-chicken-kafta', 'main', 'grill', 2, 59.9, ['Kafta de frango', 'Chicken kafta'], ['Com arroz, lentilha e cebola', 'With rice, lentils and onion'], ['poultry', 'onion', 'carb'], { certified: ['halal'], aka: { pt: ['kafta', 'cafta'], en: ['kafta'] } }),
      food('l-shawarma', 'main', 'grill', 1, 36.9, ['Shawarma de cordeiro', 'Lamb shawarma'], ['Pão sírio, picles e molho de alho com ovo', 'Pita, pickles and garlic sauce with egg'], ['lamb', 'gluten', 'egg', 'pickles', 'garlic', 'carb'], { certified: ['halal'], aka: { pt: ['shawarma'], en: ['shawarma'] } }),
      food('l-tabbouleh', 'side', 'cold', 3, 27.9, ['Tabule', 'Tabbouleh'], ['Trigo, salsinha, tomate e cebola', 'Bulgur, parsley, tomato and onion'], ['gluten', 'tomato', 'onion'], { aka: { pt: ['tabule', 'tabuli'], en: ['tabbouleh'] } }),
      food('l-lentil-rice', 'side', 'stove', 2, 26.9, ['Arroz com lentilha', 'Rice with lentils'], ['Com cebola caramelizada', 'With caramelized onion'], ['onion', 'carb'], { aka: { pt: ['mjadra', 'arroz com lentilhas', 'arroz'], en: ['mujaddara', 'rice'] } }),
      food('l-baklava', 'dessert', 'oven', 3, 32.9, ['Baklava', 'Baklava'], ['6 unidades com pistache e nozes', '6 pieces with pistachio and walnut'], ['gluten', 'sugar', 'milk', 'treenuts', 'carb'], { aka: { pt: ['baklava', 'baclava'], en: ['baklava'] } }),
      drink('l-lemonade', 'juice', 1, 12.9, ['Limonada com hortelã', 'Mint lemonade'], ['500 ml, adoçada', '500 ml, sweetened'], ['sugar'], { station: 'bar', aka: { pt: ['limonada'], en: ['lemonade'] } }),
      ...softDrinks('l'),
    ],
  },
  {
    id: 'brasa',
    name: 'Brasa Burger',
    kind: { pt: 'Hambúrguer', en: 'Burgers' },
    scenes: ['bar', 'home'],
    deliveryFee: cents(5.9),
    items: [
      food('b-smash', 'main', 'grill', 1, 32.9, ['Smash duplo', 'Double smash'], ['Queijo prato, cebola, picles e brioche', 'Cheese, onion, pickles and brioche'], ['beef', 'egg', 'gluten', 'milk', 'pickles', 'onion', 'carb'], { aka: { pt: ['smash', 'hambúrguer', 'burger', 'cheeseburger'], en: ['smash', 'burger', 'cheeseburger', 'hamburger'] } }),
      food('b-bacon', 'main', 'grill', 1, 38.9, ['Burger com bacon', 'Bacon burger'], ['160 g, cheddar e maionese defumada', '160 g, cheddar and smoked mayo'], ['beef', 'pork', 'egg', 'gluten', 'milk', 'carb'], { aka: { pt: ['hambúrguer com bacon', 'burger de bacon', 'bacon'], en: ['bacon burger'] } }),
      food('b-chicken', 'main', 'fryer', 1, 31.9, ['Burger de frango crocante', 'Crispy chicken burger'], ['Sobrecoxa empanada, alface e maionese', 'Breaded thigh, lettuce and mayo'], ['poultry', 'egg', 'gluten', 'milk', 'carb'], { aka: { pt: ['burger de frango', 'hambúrguer de frango', 'frango crocante', 'sanduíche de frango'], en: ['chicken burger', 'crispy chicken', 'chicken sandwich'] } }),
      food('b-mushroom', 'main', 'grill', 1, 31.9, ['Burger de cogumelos', 'Mushroom burger'], ['Cogumelos, feijão, queijo e rúcula', 'Mushrooms, beans, cheese and arugula'], ['gluten', 'milk', 'mushroom', 'carb'], { aka: { pt: ['burger vegetariano', 'hambúrguer de cogumelo'], en: ['veggie burger'] } }),
      food('b-vegan', 'main', 'grill', 1, 33.9, ['Burger vegano no alface', 'Vegan lettuce-wrap burger'], ['Disco de feijão e beterraba, sem pão', 'Bean and beetroot patty, no bun'], [], { aka: { pt: ['burger vegano', 'hambúrguer vegano', 'burger sem pão'], en: ['vegan burger', 'bunless burger'] } }),
      food('b-fries', 'side', 'fryer', 3, 24.9, ['Batata frita', 'French fries'], ['Fritadeira só de batata', 'Potato-only fryer'], ['carb'], { dedicated: true, aka: { pt: ['batata', 'fritas', 'batatas', 'porção de batata'], en: ['fries', 'chips'] } }),
      food('b-onion-rings', 'side', 'fryer', 3, 26.9, ['Anéis de cebola', 'Onion rings'], ['Empanados com ovo', 'Breaded with egg'], ['egg', 'gluten', 'onion', 'carb'], { aka: { pt: ['onion rings', 'anel de cebola'], en: ['onion rings'] } }),
      food('b-shake', 'dessert', 'cold', 1, 22.9, ['Milkshake de amendoim', 'Peanut milkshake'], ['400 ml com doce de leite', '400 ml with dulce de leche'], ['milk', 'sugar', 'peanut'], { aka: { pt: ['milkshake', 'shake'], en: ['milkshake', 'shake'] } }),
      longNeck('b', 12.9),
      zeroBeer('b'),
      ...softDrinks('b'),
    ],
  },
  {
    id: 'kaigan',
    name: 'Kaigan Sushi',
    kind: { pt: 'Japonês', en: 'Sushi' },
    scenes: ['home'],
    deliveryFee: cents(8.9),
    items: [
      food('k-combo', 'share', 'cold', 3, 149.9, ['Combinado 40 peças', '40-piece sushi platter'], ['Salmão, atum, peixe branco, hot roll e uramaki', 'Salmon, tuna, white fish, hot roll and uramaki'], ['fish', 'soy', 'gluten', 'milk', 'raw', 'ginger', 'carb'], { species: { pt: 'salmão, atum e peixe branco', en: 'salmon, tuna and white fish' }, aka: { pt: ['combinado', 'combo', 'sushi', 'combo de sushi'], en: ['platter', 'combo', 'sushi', 'sushi platter'] } }),
      food('k-sashimi', 'share', 'cold', 3, 98.9, ['Sashimi de salmão', 'Salmon sashimi'], ['20 fatias, com tamari sem glúten', '20 slices, with gluten-free tamari'], ['fish', 'soy', 'raw', 'ginger'], { species: { pt: 'salmão', en: 'salmon' }, aka: { pt: ['sashimi'], en: ['sashimi'] } }),
      food('k-shrimp-roll', 'share', 'fryer', 2, 54.9, ['Uramaki de camarão', 'Shrimp uramaki'], ['10 unidades, camarão empanado e cream cheese', '10 pieces, breaded shrimp and cream cheese'], ['crustaceans', 'gluten', 'milk', 'egg', 'soy', 'carb'], { species: SHRIMP, aka: { pt: ['camarão', 'uramaki ebi'], en: ['shrimp roll', 'shrimp'] } }),
      food('k-veg-roll', 'share', 'cold', 2, 36.9, ['Uramaki veggie', 'Veggie uramaki'], ['10 unidades de pepino, manga, cenoura e gergelim', '10 pieces of cucumber, mango, carrot and sesame'], ['soy', 'sesame', 'carb'], { aka: { pt: ['uramaki vegano', 'uramaki'], en: ['veggie roll', 'vegan roll'] } }),
      food('k-edamame', 'side', 'stove', 3, 26.9, ['Edamame', 'Edamame'], ['Com flor de sal', 'With sea salt'], ['soy'], { aka: { pt: ['edamame'], en: ['edamame'] } }),
      food('k-sunomono', 'side', 'cold', 2, 18.9, ['Sunomono', 'Sunomono'], ['Pepino agridoce com gergelim', 'Sweet and sour cucumber with sesame'], ['sugar', 'sesame'], { aka: { pt: ['pepino'], en: ['cucumber salad'] } }),
      food('k-pork-gyoza', 'side', 'grill', 2, 34.9, ['Guioza de porco', 'Pork gyoza'], ['6 unidades', '6 pieces'], ['pork', 'gluten', 'soy', 'carb'], { aka: { pt: ['guioza', 'gyoza'], en: ['gyoza', 'dumplings'] } }),
      food('k-harumaki', 'side', 'fryer', 3, 29.9, ['Harumaki de legumes', 'Vegetable spring rolls'], ['6 unidades', '6 pieces'], ['gluten', 'soy', 'carb'], { aka: { pt: ['harumaki', 'rolinho primavera'], en: ['spring rolls', 'harumaki'] } }),
      food('k-yakisoba', 'main', 'stove', 2, 62.9, ['Yakisoba de frango', 'Chicken yakisoba'], ['Macarrão de trigo com ovo, legumes e shoyu', 'Wheat noodles with egg, vegetables and soy sauce'], ['poultry', 'egg', 'gluten', 'soy', 'sugar', 'carb'], { aka: { pt: ['yakisoba'], en: ['yakisoba', 'noodles'] } }),
      food('k-teppan', 'main', 'grill', 2, 78.9, ['Teppan de salmão', 'Salmon teppan'], ['Salmão grelhado, legumes na manteiga e arroz', 'Grilled salmon, buttered vegetables and rice'], ['fish', 'milk', 'carb'], { species: { pt: 'salmão', en: 'salmon' }, aka: { pt: ['teppan', 'salmão grelhado', 'salmão'], en: ['teppan', 'grilled salmon', 'salmon'] } }),
      food('k-rice', 'side', 'stove', 2, 14.9, ['Gohan', 'Steamed rice'], ['Arroz japonês', 'Japanese rice'], ['carb'], { aka: { pt: ['gohan', 'arroz'], en: ['rice'] } }),
      food('k-mochi', 'dessert', 'cold', 2, 24.9, ['Mochi de morango', 'Strawberry mochi'], ['4 unidades de arroz glutinoso, que não tem glúten', '4 pieces of glutinous rice, which has no gluten'], ['sugar', 'carb'], { aka: { pt: ['mochi'], en: ['mochi'] } }),
      drink('k-sake', 'spirit', 3, 59.9, ['Saquê seco', 'Dry sake'], ['300 ml, servir gelado', '300 ml, serve chilled'], [], { aka: { pt: ['saquê', 'sake'], en: ['sake'] } }),
      drink('k-beer', 'beer', 2, 28.9, ['Cerveja japonesa 600 ml', 'Japanese beer 600 ml'], ['Lager de arroz e malte', 'Rice and malt lager'], ['gluten'], { aka: { pt: ['cerveja', 'breja'], en: ['beer'] } }),
      ...softDrinks('k'),
    ],
  },
  {
    id: 'forno9',
    name: 'Forno 9',
    kind: { pt: 'Pizzaria', en: 'Pizza' },
    scenes: ['home'],
    deliveryFee: cents(6.9),
    items: [
      food('f-margherita', 'main', 'oven', 3, 74.9, ['Pizza margherita', 'Margherita pizza'], ['8 fatias, tomate, muçarela e manjericão', '8 slices, tomato, mozzarella and basil'], ['gluten', 'milk', 'tomato', 'carb'], { promo: 'pizza', aka: { pt: ['margherita', 'marguerita', 'pizza marguerita', 'pizza de queijo'], en: ['margherita', 'cheese pizza'] } }),
      food('f-calabresa', 'main', 'oven', 3, 72.9, ['Pizza calabresa', 'Calabresa sausage pizza'], ['8 fatias, linguiça de porco, cebola e azeitona', '8 slices, pork sausage, onion and olive'], ['pork', 'gluten', 'milk', 'onion', 'olive', 'carb'], { promo: 'pizza', aka: { pt: ['calabresa', 'pizza de calabresa'], en: ['calabresa', 'sausage pizza', 'pepperoni pizza'] } }),
      food('f-chicken', 'main', 'oven', 3, 76.9, ['Pizza de frango com requeijão', 'Chicken and cream cheese pizza'], ['8 fatias, frango desfiado e milho', '8 slices, shredded chicken and corn'], ['poultry', 'gluten', 'milk', 'carb'], { promo: 'pizza', aka: { pt: ['pizza de frango', 'frango com requeijão', 'frango com catupiry'], en: ['chicken pizza'] } }),
      food('f-portuguesa', 'main', 'oven', 3, 78.9, ['Pizza portuguesa', 'Portuguesa pizza'], ['8 fatias, presunto, ovo, cebola e azeitona', '8 slices, ham, egg, onion and olive'], ['pork', 'egg', 'gluten', 'milk', 'onion', 'olive', 'carb'], { promo: 'pizza', aka: { pt: ['portuguesa'], en: ['ham and egg pizza', 'portuguesa'] } }),
      food('f-vegan', 'main', 'oven', 3, 79.9, ['Pizza vegana de legumes', 'Vegan vegetable pizza'], ['8 fatias, abobrinha, berinjela e queijo de castanha', '8 slices, zucchini, eggplant and cashew cheese'], ['gluten', 'treenuts', 'eggplant', 'carb'], { promo: 'pizza', aka: { pt: ['pizza vegana', 'pizza de legumes'], en: ['vegan pizza', 'veggie pizza'] } }),
      food('f-gf-margherita', 'main', 'oven', 2, 69.9, ['Margherita sem glúten', 'Gluten-free margherita'], ['6 fatias, massa de arroz e mandioca, forno separado', '6 slices, rice and cassava crust, separate oven'], ['milk', 'tomato', 'carb'], { promo: 'pizza', dedicated: true, aka: { pt: ['pizza sem glúten'], en: ['gluten free pizza'] } }),
      food('f-shrimp', 'main', 'oven', 3, 96.9, ['Pizza de camarão', 'Shrimp pizza'], ['8 fatias com requeijão e cebolinha', '8 slices with cream cheese and chives'], ['crustaceans', 'gluten', 'milk', 'carb'], { promo: 'pizza', species: SHRIMP, aka: { pt: ['camarão', 'camarão com catupiry'], en: ['shrimp'] } }),
      food('f-bruschetta', 'share', 'oven', 3, 32.9, ['Bruschetta de tomate', 'Tomato bruschetta'], ['6 unidades', '6 pieces'], ['gluten', 'tomato', 'carb'], { aka: { pt: ['bruschetta', 'bruschettas'], en: ['bruschetta'] } }),
      food('f-caponata', 'share', 'cold', 3, 34.9, ['Caponata com chips de batata', 'Caponata with potato crisps'], ['Berinjela, tomate, azeitona e cebola', 'Eggplant, tomato, olive and onion'], ['eggplant', 'tomato', 'olive', 'onion', 'carb'], { aka: { pt: ['caponata'], en: ['caponata'] } }),
      food('f-leaves', 'side', 'cold', 2, 26.9, ['Salada de folhas', 'Leaf salad'], ['Rúcula, alface e limão', 'Arugula, lettuce and lemon'], [], { aka: { pt: ['salada'], en: ['salad'] } }),
      food('f-chocolate', 'dessert', 'oven', 4, 59.9, ['Pizza de chocolate', 'Chocolate pizza'], ['8 fatias com morango', '8 slices with strawberry'], ['gluten', 'milk', 'sugar', 'carb'], { promo: 'pizza', aka: { pt: ['pizza doce'], en: ['dessert pizza'] } }),
      drink('f-wheat-beer', 'beer', 2, 29.9, ['Cerveja de trigo 600 ml', 'Wheat beer 600 ml'], ['Weiss, para dois copos', 'Weiss, pours two glasses'], ['gluten'], { aka: { pt: ['cerveja', 'breja', 'weiss'], en: ['beer', 'weiss'] } }),
      drink('f-wine', 'wine', 5, 129.9, ['Vinho tinto Montepulciano', 'Montepulciano red wine'], ['750 ml, italiano, seco', '750 ml, Italian, dry'], [], { aka: { pt: ['vinho', 'vinho tinto'], en: ['wine', 'red wine'] } }),
      ...softDrinks('f'),
    ],
  },
  {
    id: 'nonna',
    name: 'Cantina Nonna Lia',
    kind: { pt: 'Massas', en: 'Pasta' },
    scenes: ['home'],
    deliveryFee: cents(7.9),
    items: [
      food('n-lasagna', 'main', 'oven', 3, 84.9, ['Lasanha à bolonhesa', 'Lasagna bolognese'], ['Massa sem ovo, ragu bovino e bechamel', 'Egg-free pasta, beef ragù and béchamel'], ['beef', 'gluten', 'milk', 'tomato', 'carb'], { aka: { pt: ['lasanha'], en: ['lasagna'] } }),
      food('n-pomodoro', 'main', 'stove', 2, 52.9, ['Espaguete ao pomodoro', 'Spaghetti pomodoro'], ['Tomate, manjericão e azeite, massa sem ovo', 'Tomato, basil and olive oil, egg-free pasta'], ['gluten', 'tomato', 'carb'], { aka: { pt: ['espaguete', 'macarrão', 'pomodoro', 'spaghetti'], en: ['spaghetti', 'pasta', 'pomodoro'] } }),
      food('n-gf-penne', 'main', 'stove', 2, 56.9, ['Penne sem glúten ao sugo', 'Gluten-free penne in tomato sauce'], ['Massa de arroz, cozida em água separada', 'Rice pasta, cooked in separate water'], ['tomato', 'carb'], { dedicated: true, aka: { pt: ['penne', 'macarrão sem glúten', 'massa sem glúten'], en: ['penne', 'gluten free pasta'] } }),
      food('n-carbonara', 'main', 'stove', 2, 64.9, ['Espaguete à carbonara', 'Spaghetti carbonara'], ['Gema, pecorino e guanciale', 'Egg yolk, pecorino and guanciale'], ['pork', 'egg', 'gluten', 'milk', 'carb'], { aka: { pt: ['carbonara'], en: ['carbonara'] } }),
      food('n-ravioli', 'main', 'stove', 2, 68.9, ['Ravioli de queijo e nozes', 'Cheese and walnut ravioli'], ['Massa com ovo, ricota e manteiga de sálvia', 'Egg pasta, ricotta and sage butter'], ['egg', 'gluten', 'milk', 'treenuts', 'carb'], { aka: { pt: ['ravioli'], en: ['ravioli'] } }),
      food('n-seafood', 'main', 'stove', 2, 98.9, ['Linguine de frutos do mar', 'Seafood linguine'], ['Camarão, lula e mexilhão com tomate', 'Shrimp, squid and mussels with tomato'], ['crustaceans', 'molluscs', 'gluten', 'tomato', 'carb'], { species: { pt: 'camarão, lula e mexilhão', en: 'shrimp, squid and mussels' }, aka: { pt: ['linguine', 'macarrão com frutos do mar', 'frutos do mar'], en: ['linguine', 'seafood pasta'] } }),
      food('n-risotto', 'main', 'stove', 2, 58.9, ['Risoto de abóbora', 'Pumpkin risotto'], ['Arroz, abóbora e azeite, sem manteiga', 'Rice, pumpkin and olive oil, no butter'], ['onion', 'carb'], { aka: { pt: ['risoto', 'risotto'], en: ['risotto'] } }),
      food('n-bruschetta', 'share', 'oven', 4, 34.9, ['Bruschettas', 'Bruschette'], ['8 unidades com tomate e manjericão', '8 pieces with tomato and basil'], ['gluten', 'tomato', 'carb'], { aka: { pt: ['bruschetta'], en: ['bruschetta'] } }),
      food('n-caprese', 'side', 'cold', 2, 42.9, ['Salada caprese', 'Caprese salad'], ['Tomate, muçarela de búfala e manjericão', 'Tomato, buffalo mozzarella and basil'], ['milk', 'tomato'], { aka: { pt: ['caprese', 'salada'], en: ['caprese', 'salad'] } }),
      food('n-tiramisu', 'dessert', 'cold', 2, 34.9, ['Tiramisù', 'Tiramisu'], ['Mascarpone, café, cacau e ovo cru', 'Mascarpone, coffee, cocoa and raw egg'], ['egg', 'milk', 'gluten', 'sugar', 'raw', 'carb'], { aka: { pt: ['tiramisu'], en: ['tiramisu'] } }),
      drink('n-wine', 'wine', 5, 139.9, ['Vinho tinto Chianti', 'Chianti red wine'], ['750 ml, italiano, seco', '750 ml, Italian, dry'], [], { aka: { pt: ['vinho', 'vinho tinto', 'chianti'], en: ['wine', 'red wine', 'chianti'] } }),
      drink('n-prosecco', 'sparkling', 6, 109.9, ['Prosecco', 'Prosecco'], ['750 ml, extra dry', '750 ml, extra dry'], [], { aka: { pt: ['prosecco', 'espumante'], en: ['prosecco', 'sparkling wine'] } }),
      ...softDrinks('n'),
    ],
  },
  {
    id: 'horta',
    name: 'Horta Viva',
    kind: { pt: 'Vegetal e sem glúten', en: 'Plant based, gluten free' },
    scenes: ['home'],
    deliveryFee: cents(5.9),
    items: [
      food('h-bowl', 'main', 'cold', 1, 38.9, ['Bowl da horta', 'Garden bowl'], ['Quinoa, grão-de-bico, legumes assados e tahine', 'Quinoa, chickpeas, roasted vegetables and tahini'], ['sesame', 'carb'], { aka: { pt: ['bowl'], en: ['bowl'] } }),
      food('h-nut-bowl', 'main', 'cold', 1, 39.9, ['Bowl com castanhas', 'Nut bowl'], ['Arroz integral, couve, manga e castanhas', 'Brown rice, kale, mango and nuts'], ['treenuts', 'carb'], { aka: { pt: ['bowl de castanhas', 'bowl crocante'], en: ['nut bowl'] } }),
      food('h-risotto', 'main', 'stove', 2, 64.9, ['Risoto de cogumelos', 'Mushroom risotto'], ['Arbóreo, shiitake e caldo de legumes', 'Arborio, shiitake and vegetable broth'], ['mushroom', 'onion', 'carb'], { aka: { pt: ['risoto'], en: ['risotto'] } }),
      food('h-moqueca', 'main', 'stove', 3, 79.9, ['Moqueca de banana-da-terra', 'Plantain moqueca'], ['Leite de coco, dendê, pimentão e coentro, com arroz', 'Coconut milk, dendê oil, peppers and cilantro, with rice'], ['cilantro', 'chili', 'carb'], { aka: { pt: ['moqueca', 'moqueca de banana', 'moqueca vegana'], en: ['moqueca', 'plantain stew'] } }),
      food('h-burger', 'main', 'grill', 1, 36.9, ['Burger de feijão preto', 'Black bean burger'], ['Pão de mandioca e maionese de grão-de-bico', 'Cassava bun and chickpea mayo'], ['carb'], { aka: { pt: ['burger', 'hambúrguer', 'burger de feijão'], en: ['burger', 'bean burger'] } }),
      food('h-sweet-potato', 'side', 'oven', 3, 27.9, ['Batata-doce rústica', 'Rustic sweet potato'], ['Páprica defumada e alecrim', 'Smoked paprika and rosemary'], ['carb'], { aka: { pt: ['batata doce', 'batata'], en: ['sweet potato', 'potatoes'] } }),
      food('h-salad', 'side', 'cold', 2, 34.9, ['Salada tropical', 'Tropical salad'], ['Folhas, abacaxi grelhado e palmito', 'Leaves, grilled pineapple and heart of palm'], [], { aka: { pt: ['salada'], en: ['salad'] } }),
      food('h-brownie', 'dessert', 'oven', 2, 24.9, ['Brownie de cacau e tâmara', 'Cocoa and date brownie'], ['Sem açúcar, com castanhas', 'No sugar, with nuts'], ['treenuts'], { aka: { pt: ['brownie'], en: ['brownie'] } }),
      food('h-ice-cream', 'dessert', 'cold', 2, 21.9, ['Sorvete de coco', 'Coconut ice cream'], ['Com açúcar de coco', 'With coconut sugar'], ['sugar'], { aka: { pt: ['sorvete'], en: ['ice cream'] } }),
      drink('h-kombucha', 'tea', 1, 14.9, ['Kombucha de gengibre', 'Ginger kombucha'], ['350 ml, pouco açúcar', '350 ml, low sugar'], ['ginger'], { aka: { pt: ['kombucha'], en: ['kombucha'] } }),
      drink('h-green-juice', 'juice', 1, 13.9, ['Suco verde', 'Green juice'], ['500 ml, couve, limão, maçã e gengibre', '500 ml, kale, lime, apple and ginger'], ['ginger'], { station: 'bar', aka: { pt: ['suco', 'suco detox'], en: ['juice'] } }),
      ...softDrinks('h', false),
    ],
  },
]

const VENUE = new Map(VENUES.map((v) => [v.id, v]))
const ITEM = new Map(VENUES.flatMap((v) => v.items.map((i) => [i.id, i] as const)))

export function venueById(id: string): Venue {
  const v = VENUE.get(id)
  if (!v) throw new Error(`Restaurante desconhecido: ${id}`)
  return v
}

export function itemById(id: string): MenuItem {
  const i = ITEM.get(id)
  if (!i) throw new Error(`Item desconhecido: ${id}`)
  return i
}

export const hasItem = (id: string) => ITEM.has(id)
export const venuesFor = (scene: Scene) => VENUES.filter((v) => v.scenes.includes(scene))
