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
  name: [string, string, string],
  about: [string, string, string],
  contains: Ingredient[],
  extra: Extra = {},
): MenuItem => ({
  id,
  name: { pt: name[0], en: name[1], es: name[2] },
  about: { pt: about[0], en: about[1], es: about[2] },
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
  name: [string, string, string],
  about: [string, string, string],
  contains: Ingredient[] = [],
  extra: Extra & { alcohol?: Alcohol; station?: Station } = {},
): MenuItem => {
  const strong = kind === 'beer' || kind === 'wine' || kind === 'sparkling' || kind === 'cocktail' || kind === 'spirit'
  const { alcohol = strong ? 'alcoholic' : 'none', station = 'sealed', ...rest } = extra
  const promo: PromoId | undefined = kind === 'beer' ? 'beer' : kind === 'soda' || kind === 'sodaZero' ? 'soda' : undefined
  return {
    id,
    name: { pt: name[0], en: name[1], es: name[2] },
    about: { pt: about[0], en: about[1], es: about[2] },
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

const SHRIMP: Text = { pt: 'camarão', en: 'shrimp', es: 'camarón' }

/** Bebidas sem álcool que quase toda casa tem. */
const softDrinks = (p: string, juices = true): MenuItem[] => [
  drink(`${p}-cola`, 'soda', 1, 7.9, ['Cola lata', 'Cola can', 'Cola en lata'], ['350 ml, gelada', '350 ml, cold', '350 ml, fría'], ['sugar'], { aka: { pt: ['coca', 'coca cola', 'coquinha'], en: ['coke', 'cola'], es: ['coca', 'coca cola', 'cola'] } }),
  drink(`${p}-cola-zero`, 'sodaZero', 1, 7.9, ['Cola zero lata', 'Cola zero can', 'Cola zero en lata'], ['350 ml, sem açúcar', '350 ml, sugar free', '350 ml, sin azúcar'], [], { aka: { pt: ['coca zero', 'cola sem açúcar'], en: ['coke zero', 'diet cola', 'diet coke'], es: ['coca zero', 'cola sin azúcar'] } }),
  drink(`${p}-guarana`, 'soda', 1, 7.5, ['Guaraná lata', 'Guaraná can', 'Guaraná en lata'], ['350 ml, gelado', '350 ml, cold', '350 ml, frío'], ['sugar'], { aka: { pt: ['guaraná'], en: ['guarana'], es: ['guaraná'] } }),
  drink(`${p}-guarana-zero`, 'sodaZero', 1, 7.5, ['Guaraná zero lata', 'Guaraná zero can', 'Guaraná zero en lata'], ['350 ml, sem açúcar', '350 ml, sugar free', '350 ml, sin azúcar'], [], { aka: { pt: ['guaraná zero', 'guaraná diet'], en: ['guarana zero'], es: ['guaraná zero', 'guaraná sin azúcar'] } }),
  drink(`${p}-lime-soda`, 'soda', 1, 7.5, ['Refrigerante de limão lata', 'Lemon-lime soda can', 'Refresco de limón en lata'], ['350 ml, gelado', '350 ml, cold', '350 ml, frío'], ['sugar'], { aka: { pt: ['refri de limão', 'soda limonada', 'soda'], en: ['lemon soda', 'lime soda'], es: ['refresco de limón', 'refresco de lima'] } }),
  drink(`${p}-orange-soda`, 'soda', 1, 7.5, ['Refrigerante de laranja lata', 'Orange soda can', 'Refresco de naranja en lata'], ['350 ml, gelado', '350 ml, cold', '350 ml, frío'], ['sugar'], { aka: { pt: ['refri de laranja'], en: ['orange soda'], es: ['refresco de naranja'] } }),
  drink(`${p}-tonic`, 'soda', 1, 7.5, ['Água tônica lata', 'Tonic water can', 'Agua tónica en lata'], ['350 ml, vai bem com limão', '350 ml, good with lime', '350 ml, va bien con lima'], ['sugar'], { aka: { pt: ['tônica'], en: ['tonic'], es: ['tónica'] } }),
  ...(juices
    ? [
        drink(`${p}-orange-juice`, 'juice', 1, 12.9, ['Suco de laranja', 'Orange juice', 'Zumo de naranja'], ['500 ml, espremido na hora, sem açúcar', '500 ml, freshly squeezed, no sugar', '500 ml, exprimido al momento, sin azúcar'], [], { station: 'bar', aka: { pt: ['suco'], en: ['oj', 'juice'], es: ['zumo'] } }),
        drink(`${p}-pineapple-juice`, 'juice', 1, 13.9, ['Suco de abacaxi com hortelã', 'Pineapple and mint juice', 'Zumo de piña con menta'], ['500 ml, adoçado', '500 ml, sweetened', '500 ml, endulzado'], ['sugar'], { station: 'bar', aka: { pt: ['suco de abacaxi'], en: ['pineapple juice'], es: ['zumo de piña'] } }),
        drink(`${p}-hibiscus-tea`, 'tea', 1, 9.9, ['Chá gelado de hibisco', 'Iced hibiscus tea', 'Té helado de hibisco'], ['400 ml, sem açúcar', '400 ml, no sugar', '400 ml, sin azúcar'], [], { station: 'bar', aka: { pt: ['chá gelado', 'chá'], en: ['iced tea', 'tea'], es: ['té helado', 'té', 'te helado', 'té de hibisco'] } }),
      ]
    : []),
  drink(`${p}-water`, 'water', 1, 5.5, ['Água sem gás', 'Still water', 'Agua sin gas'], ['500 ml', '500 ml', '500 ml'], [], { aka: { pt: ['água', 'água mineral', 'aguinha'], en: ['water'], es: ['agua', 'agua mineral'] } }),
  drink(`${p}-sparkling-water`, 'water', 1, 5.9, ['Água com gás', 'Sparkling water', 'Agua con gas'], ['500 ml', '500 ml', '500 ml'], [], { aka: { pt: ['água gasosa'], en: ['fizzy water'], es: ['agua gasificada', 'agua mineral con gas'] } }),
]

const zeroBeer = (p: string): MenuItem =>
  drink(`${p}-zero-beer`, 'beer', 1, 12.9, ['Cerveja 0,0%', '0.0% beer', 'Cerveza 0,0%'], ['355 ml, sem álcool, leva cevada', '355 ml, alcohol free, made with barley', '355 ml, sin alcohol, lleva cebada'], ['gluten'], {
    alcohol: 'zero',
    aka: { pt: ['cerveja sem álcool', 'cerveja zero', 'long neck zero', 'zero álcool', 'cerveja zero zero'], en: ['alcohol free beer', 'non alcoholic beer', 'zero beer'], es: ['cerveza sin alcohol', 'cerveza zero', 'cerveza cero'] },
  })

const longNeck = (p: string, reais: number): MenuItem =>
  drink(`${p}-long-neck`, 'beer', 1, reais, ['Long neck pilsen', 'Pilsner long neck', 'Long neck pilsen'], ['355 ml', '355 ml', '355 ml'], ['gluten'], {
    aka: { pt: ['long neck', 'longneck', 'cerveja', 'breja', 'cervejinha', 'gelada'], en: ['long neck', 'beer', 'bottle of beer'], es: ['cerveza', 'cervecita', 'botellín', 'quinto'] },
  })

export const VENUES: readonly Venue[] = [
  {
    id: 'quintal',
    name: 'Quintal 22',
    kind: { pt: 'Bar e petiscos', en: 'Bar and snacks', es: 'Bar y tapas' },
    scenes: ['bar'],
    deliveryFee: cents(9.9),
    items: [
      food('q-potatoes', 'share', 'oven', 4, 42.9, ['Batata rústica com alecrim', 'Rustic potatoes with rosemary', 'Patatas rústicas con romero'], ['Assada, com maionese verde vegana', 'Baked, with vegan green mayo', 'Al horno, con mayonesa verde vegana'], ['carb'], { aka: { pt: ['batata', 'batata rústica', 'batatas', 'batata frita', 'fritas'], en: ['potatoes', 'rustic potatoes', 'fries', 'french fries'], es: ['patatas', 'patatas rústicas', 'patatas fritas'] } }),
      food('q-cassava', 'share', 'fryer', 4, 36.9, ['Mandioca frita', 'Fried cassava', 'Yuca frita'], ['Cozida e frita, com sal grosso', 'Boiled, then fried, with coarse salt', 'Cocida y frita, con sal gorda'], ['carb'], { aka: { pt: ['mandioca', 'aipim', 'macaxeira'], en: ['cassava', 'yuca', 'fried yuca'], es: ['yuca', 'mandioca'] } }),
      food('q-tapioca', 'share', 'fryer', 4, 44.9, ['Dadinho de tapioca', 'Tapioca and cheese cubes', 'Cubos de tapioca y queso'], ['16 unidades com queijo coalho e geleia de pimenta', '16 pieces with coalho cheese and chili jam', '16 unidades con queso coalho y mermelada de chile'], ['milk', 'sugar', 'chili', 'carb'], { aka: { pt: ['dadinho', 'dadinhos', 'dadinhos de tapioca'], en: ['tapioca cubes', 'tapioca'], es: ['cubos de tapioca', 'tapioca'] } }),
      food('q-cod-fritters', 'share', 'fryer', 4, 58.9, ['Bolinho de bacalhau', 'Salt cod fritters', 'Buñuelos de bacalao'], ['12 unidades com bacalhau, batata, ovo e farinha de trigo', '12 pieces with cod, potato, egg and wheat flour', '12 unidades con bacalao, patata, huevo y harina de trigo'], ['fish', 'egg', 'gluten', 'carb'], { species: { pt: 'bacalhau', en: 'cod', es: 'bacalao' }, aka: { pt: ['bolinho', 'bolinhos de bacalhau', 'bacalhau'], en: ['cod fritters', 'cod balls'], es: ['buñuelos', 'bacalao'] } }),
      food('q-garlic-shrimp', 'share', 'stove', 4, 89.9, ['Camarão ao alho e óleo', 'Garlic shrimp', 'Gambas al ajillo'], ['400 g salteados no azeite, com pão de fermentação natural', '400 g sautéed in olive oil, with sourdough bread', '400 g salteadas en aceite de oliva, con pan de masa madre'], ['crustaceans', 'gluten', 'garlic', 'carb'], { species: SHRIMP, aka: { pt: ['camarão', 'camarão ao alho', 'camarão alho e óleo'], en: ['shrimp', 'prawns', 'garlic prawns'], es: ['gambas', 'gambas al ajo'] } }),
      food('q-fried-chicken', 'share', 'fryer', 4, 54.9, ['Frango a passarinho', 'Garlic fried chicken', 'Pollo frito al ajillo'], ['800 g com alho e limão, sem farinha', '800 g with garlic and lime, no flour', '800 g con ajo y lima, sin harina'], ['poultry', 'garlic'], { aka: { pt: ['frango', 'passarinho', 'frango passarinho'], en: ['fried chicken', 'chicken'], es: ['pollo', 'pollo frito'] } }),
      food('q-pork-crackling', 'share', 'fryer', 4, 46.9, ['Torresmo de rolo', 'Rolled pork crackling', 'Torreznos enrollados'], ['Com limão e molho de pimenta', 'With lime and chili sauce', 'Con lima y salsa de chile'], ['pork', 'chili'], { aka: { pt: ['torresmo'], en: ['pork rinds', 'crackling', 'pork crackling'], es: ['torreznos', 'chicharrón', 'chicharrones'] } }),
      food('q-shrimp-cocktail', 'side', 'cold', 1, 38.9, ['Coquetel de camarão', 'Shrimp cocktail', 'Cóctel de gambas'], ['Taça individual com molho rosé', 'Individual glass with rosé sauce', 'Copa individual con salsa rosa'], ['crustaceans', 'egg'], { species: SHRIMP, aka: { pt: ['coquetel'], en: ['shrimp cocktail'], es: ['cóctel'] } }),
      food('q-peanuts', 'side', 'cold', 6, 19.9, ['Amendoim torrado', 'Roasted peanuts', 'Cacahuetes tostados'], ['Com páprica', 'With paprika', 'Con pimentón'], ['peanut'], { aka: { pt: ['amendoim'], en: ['peanuts'], es: ['cacahuetes', 'maní', 'cacahuates'] } }),
      food('q-guacamole', 'share', 'cold', 4, 38.9, ['Guacamole com nachos', 'Guacamole with nachos', 'Guacamole con nachos'], ['Abacate, tomate, limão, coentro e cebola roxa, com nachos de milho', 'Avocado, tomato, lime, cilantro and red onion, with corn chips', 'Aguacate, tomate, lima, cilantro y cebolla morada, con nachos de maíz'], ['cilantro', 'onion', 'tomato', 'carb'], { aka: { pt: ['guacamole', 'guaca', 'nachos'], en: ['guacamole', 'guac', 'nachos'], es: ['guacamole', 'nachos'] } }),
      food('q-board', 'share', 'grill', 6, 169.9, ['Tábua do Quintal', 'Quintal mixed grill', 'Parrillada del Quintal'], ['Picanha, linguiça de porco, frango, mandioca, vinagrete e farofa de bacon', 'Picanha, pork sausage, chicken, cassava, salsa and bacon farofa', 'Picanha, chorizo de cerdo, pollo, yuca, salsa y farofa de bacon'], ['beef', 'pork', 'poultry', 'onion', 'tomato', 'carb'], { aka: { pt: ['tábua', 'tábua mista'], en: ['mixed grill', 'meat board', 'board'], es: ['parrillada', 'tabla de carnes', 'tabla mixta'] } }),
      food('q-picanha', 'share', 'grill', 4, 139.9, ['Picanha na chapa', 'Grilled picanha', 'Picanha a la plancha'], ['600 g com cebola, arroz, farofa e vinagrete', '600 g with onion, rice, farofa and salsa', '600 g con cebolla, arroz, farofa y salsa'], ['beef', 'onion', 'tomato', 'carb'], { aka: { pt: ['picanha'], en: ['picanha', 'steak'], es: ['picanha', 'picaña'] } }),
      food('q-chicken-veg', 'main', 'grill', 2, 58.9, ['Frango grelhado com legumes', 'Grilled chicken with vegetables', 'Pollo a la plancha con verduras'], ['Peito de frango, abobrinha, cenoura e brócolis no azeite', 'Chicken breast, zucchini, carrot and broccoli in olive oil', 'Pechuga de pollo, calabacín, zanahoria y brócoli en aceite de oliva'], ['poultry'], { aka: { pt: ['frango grelhado', 'frango com legumes'], en: ['grilled chicken'], es: ['pollo a la plancha', 'pollo con verduras'] } }),
      food('q-moqueca', 'main', 'stove', 4, 159.9, ['Moqueca de camarão', 'Shrimp moqueca', 'Moqueca de gambas'], ['Leite de coco, dendê e coentro, com arroz e pirão', 'Coconut milk, dendê oil and cilantro, with rice and pirão', 'Leche de coco, aceite de dendê y cilantro, con arroz y pirão'], ['crustaceans', 'fish', 'cilantro', 'chili', 'carb'], { species: SHRIMP, aka: { pt: ['moqueca'], en: ['moqueca', 'shrimp stew'], es: ['moqueca'] } }),
      food('q-lasagna', 'main', 'oven', 3, 79.9, ['Lasanha à bolonhesa', 'Lasagna bolognese', 'Lasaña a la boloñesa'], ['Massa sem ovo, ragu bovino, bechamel e parmesão', 'Egg-free pasta, beef ragù, béchamel and parmesan', 'Pasta sin huevo, ragú de ternera, bechamel y parmesano'], ['beef', 'gluten', 'milk', 'tomato', 'carb'], { aka: { pt: ['lasanha', 'lasanha bolonhesa', 'lasanha de carne'], en: ['lasagna', 'beef lasagna'], es: ['lasaña', 'lasaña boloñesa', 'lasaña de carne'] } }),
      food('q-veg-lasagna', 'main', 'oven', 3, 72.9, ['Lasanha de abobrinha e ricota', 'Zucchini and ricotta lasagna', 'Lasaña de calabacín y ricotta'], ['Com molho de tomate', 'With tomato sauce', 'Con salsa de tomate'], ['gluten', 'milk', 'tomato', 'carb'], { aka: { pt: ['lasanha de abobrinha', 'lasanha vegetariana'], en: ['veggie lasagna', 'zucchini lasagna'], es: ['lasaña de calabacín', 'lasaña vegetariana'] } }),
      food('q-gnocchi', 'main', 'stove', 2, 54.9, ['Nhoque ao sugo', 'Gnocchi in tomato sauce', 'Ñoquis en salsa de tomate'], ['Nhoque de batata sem ovo, pelati e manjericão', 'Egg-free potato gnocchi, tomato and basil', 'Ñoquis de patata sin huevo, tomate pelado y albahaca'], ['gluten', 'tomato', 'carb'], { aka: { pt: ['nhoque', 'inhoque'], en: ['gnocchi'], es: ['ñoquis'] } }),
      food('q-smash', 'main', 'grill', 1, 36.9, ['Smash Quintal', 'Quintal smash burger', 'Smash Quintal'], ['Dois discos de 90 g, cheddar, picles, cebola e pão brioche', 'Two 90 g patties, cheddar, pickles, onion and brioche bun', 'Dos discos de 90 g, cheddar, pepinillos, cebolla y pan brioche'], ['beef', 'egg', 'gluten', 'milk', 'pickles', 'onion', 'carb'], { aka: { pt: ['smash', 'hambúrguer', 'burger', 'smash burger'], en: ['smash', 'burger', 'hamburger'], es: ['smash', 'burger'] } }),
      food('q-chickpea-burger', 'main', 'grill', 1, 34.9, ['Burger de grão-de-bico', 'Chickpea burger', 'Burger de garbanzos'], ['Tomate, alface, maionese vegana e pão sem ovo', 'Tomato, lettuce, vegan mayo and egg-free bun', 'Tomate, lechuga, mayonesa vegana y pan sin huevo'], ['gluten', 'tomato', 'carb'], { aka: { pt: ['burger vegano', 'hambúrguer de grão de bico', 'burger vegetariano'], en: ['vegan burger', 'veggie burger'], es: ['burger vegana', 'burger vegetariana'] } }),
      food('q-salad', 'side', 'cold', 3, 39.9, ['Salada da horta', 'Garden salad', 'Ensalada de la huerta'], ['Folhas, tomate-cereja, palmito e molho de limão', 'Leaves, cherry tomato, heart of palm and lemon dressing', 'Hojas, tomate cherry, palmito y aliño de limón'], ['tomato'], { aka: { pt: ['salada'], en: ['salad'], es: ['ensalada'] } }),
      food('q-mushrooms', 'share', 'stove', 3, 46.9, ['Cogumelos na manteiga', 'Mushrooms in butter', 'Setas a la mantequilla'], ['Shimeji e shiitake na manteiga de ervas', 'Shimeji and shiitake in herb butter', 'Shimeji y shiitake en mantequilla de hierbas'], ['milk', 'mushroom'], { aka: { pt: ['cogumelos', 'cogumelo'], en: ['mushrooms'], es: ['setas', 'champiñones'] } }),
      food('q-brownie', 'dessert', 'oven', 2, 32.9, ['Brownie com sorvete', 'Brownie with ice cream', 'Brownie con helado'], ['Chocolate, castanhas e sorvete de creme', 'Chocolate, nuts and vanilla ice cream', 'Chocolate, frutos secos y helado de nata'], ['egg', 'milk', 'sugar', 'gluten', 'treenuts', 'carb'], { aka: { pt: ['brownie'], en: ['brownie'], es: ['brownie'] } }),
      food('q-churros', 'dessert', 'fryer', 4, 29.9, ['Churros com doce de leite', 'Churros with dulce de leche', 'Churros con dulce de leche'], ['12 unidades, massa sem ovo', '12 pieces, egg-free dough', '12 unidades, masa sin huevo'], ['milk', 'gluten', 'sugar', 'carb'], { aka: { pt: ['churros'], en: ['churros'], es: ['churros'] } }),
      food('q-fruit', 'dessert', 'cold', 2, 19.9, ['Salada de frutas', 'Fruit salad', 'Macedonia de frutas'], ['Frutas da estação, sem açúcar', 'Seasonal fruit, no added sugar', 'Fruta de temporada, sin azúcar'], [], { aka: { pt: ['frutas'], en: ['fruit'], es: ['macedonia', 'fruta', 'ensalada de frutas'] } }),
      drink('q-bucket', 'beer', 6, 74.9, ['Balde de cerveja', 'Beer bucket', 'Cubo de cerveza'], ['6 long necks pilsen no gelo', '6 pilsner long necks on ice', '6 long necks pilsen con hielo'], ['gluten'], { units: 6, aka: { pt: ['balde', 'balde de long neck', 'balde de breja'], en: ['bucket', 'bucket of beer'], es: ['cubo', 'cubo de cervezas', 'balde de cerveza', 'balde'] } }),
      longNeck('q', 13.9),
      drink('q-ipa', 'beer', 2, 32.9, ['IPA artesanal 600 ml', 'Craft IPA 600 ml', 'IPA artesanal 600 ml'], ['Lupulada, para dois copos', 'Hoppy, pours two glasses', 'Lupulada, para dos vasos'], ['gluten'], { aka: { pt: ['ipa', 'cerveja artesanal'], en: ['ipa', 'craft beer'], es: ['ipa', 'cerveza artesanal'] } }),
      drink('q-tower', 'beer', 5, 89.9, ['Torre de chope 2,5 L', 'Draft beer tower 2.5 L', 'Torre de cerveza de barril 2,5 L'], ['Pilsen tirado na hora', 'Pilsner, freshly poured', 'Pilsen tirada al momento'], ['gluten'], { station: 'bar', aka: { pt: ['torre', 'torre de chope', 'chope'], en: ['beer tower', 'tower', 'draft beer'], es: ['torre', 'torre de cerveza', 'cerveza de barril', 'caña'] } }),
      zeroBeer('q'),
      drink('q-gf-beer', 'beer', 1, 18.9, ['Cerveja sem glúten', 'Gluten-free beer', 'Cerveza sin gluten'], ['355 ml, feita com sorgo', '355 ml, made with sorghum', '355 ml, hecha con sorgo'], [], { aka: { pt: ['cerveja de sorgo'], en: ['sorghum beer'], es: ['cerveza de sorgo'] } }),
      drink('q-red-wine', 'wine', 5, 119.9, ['Vinho tinto Malbec', 'Malbec red wine', 'Vino tinto Malbec'], ['750 ml, argentino, seco', '750 ml, Argentine, dry', '750 ml, argentino, seco'], [], { aka: { pt: ['vinho tinto', 'malbec', 'vinho'], en: ['red wine', 'malbec', 'wine'], es: ['vino tinto', 'malbec', 'vino'] } }),
      drink('q-white-wine', 'wine', 5, 109.9, ['Vinho branco Sauvignon Blanc', 'Sauvignon Blanc white wine', 'Vino blanco Sauvignon Blanc'], ['750 ml, chileno, cítrico', '750 ml, Chilean, citrusy', '750 ml, chileno, cítrico'], [], { aka: { pt: ['vinho branco', 'sauvignon'], en: ['white wine', 'sauvignon'], es: ['vino blanco', 'sauvignon'] } }),
      drink('q-sparkling', 'sparkling', 6, 99.9, ['Espumante brut', 'Brut sparkling wine', 'Espumoso brut'], ['750 ml, nacional', '750 ml, Brazilian', '750 ml, brasileño'], [], { aka: { pt: ['espumante'], en: ['sparkling wine', 'bubbly'], es: ['espumoso', 'cava'] } }),
      drink('q-caipirinha', 'cocktail', 4, 69.9, ['Jarra de caipirinha', 'Caipirinha pitcher', 'Jarra de caipirinha'], ['1 L, cachaça, limão e açúcar', '1 L, cachaça, lime and sugar', '1 L, cachaça, lima y azúcar'], ['sugar'], { station: 'bar', aka: { pt: ['caipirinha', 'caipirinhas'], en: ['caipirinha'], es: ['caipirinha', 'caipiriña'] } }),
      drink('q-gin', 'cocktail', 1, 34.9, ['Gin tônica', 'Gin and tonic', 'Gin tonic'], ['Com limão-siciliano e zimbro', 'With lemon and juniper', 'Con limón siciliano y enebro'], ['sugar'], { station: 'bar', promo: 'cocktail', aka: { pt: ['gin', 'gim', 'gim tônica'], en: ['gin', 'g and t', 'gin tonic'], es: ['gin tonic', 'gintonic', 'ginebra'] } }),
      drink('q-whisky', 'spirit', 1, 29.9, ['Dose de whisky 12 anos', '12-year whisky shot', 'Chupito de whisky 12 años'], ['50 ml', '50 ml', '50 ml'], [], { station: 'bar', aka: { pt: ['whisky', 'uísque'], en: ['whisky', 'whiskey'], es: ['whisky', 'güisqui'] } }),
      drink('q-mocktail', 'juice', 1, 19.9, ['Mocktail de maracujá', 'Passion fruit mocktail', 'Mocktail de maracuyá'], ['Maracujá, hortelã e água com gás, adoçado', 'Passion fruit, mint and sparkling water, sweetened', 'Maracuyá, menta y agua con gas, endulzado'], ['sugar'], { station: 'bar', aka: { pt: ['mocktail', 'drink sem álcool'], en: ['mocktail', 'virgin cocktail'], es: ['mocktail', 'cóctel sin alcohol'] } }),
      ...softDrinks('q'),
    ],
  },
  {
    id: 'kanpai',
    name: 'Kanpai Izakaya',
    kind: { pt: 'Boteco japonês', en: 'Japanese pub', es: 'Bar japonés' },
    scenes: ['bar'],
    deliveryFee: cents(8.9),
    items: [
      food('kp-karaage', 'share', 'fryer', 4, 52.9, ['Karaagê de frango', 'Chicken karaage', 'Karaage de pollo'], ['Frango no shoyu, gengibre e alho, empanado em trigo', 'Chicken in soy sauce, ginger and garlic, in wheat batter', 'Pollo en salsa de soja, jengibre y ajo, rebozado en trigo'], ['poultry', 'soy', 'gluten', 'ginger', 'garlic', 'carb'], { aka: { pt: ['karaage', 'frango frito'], en: ['karaage', 'fried chicken'], es: ['karaage', 'pollo frito', 'pollo'] } }),
      food('kp-edamame', 'side', 'stove', 4, 24.9, ['Edamame com flor de sal', 'Edamame with sea salt', 'Edamame con flor de sal'], ['Soja verde cozida', 'Steamed green soybeans', 'Soja verde cocida'], ['soy'], { aka: { pt: ['edamame'], en: ['edamame'], es: ['edamame'] } }),
      food('kp-pork-gyoza', 'share', 'grill', 3, 39.9, ['Guioza de porco', 'Pork gyoza', 'Gyoza de cerdo'], ['8 unidades com repolho e alho', '8 pieces with cabbage and garlic', '8 unidades con col y ajo'], ['pork', 'gluten', 'soy', 'garlic', 'carb'], { aka: { pt: ['guioza', 'gyoza'], en: ['gyoza', 'pork dumplings', 'dumplings'], es: ['gyoza', 'gyozas', 'empanadillas de cerdo'] } }),
      food('kp-veg-gyoza', 'share', 'grill', 3, 34.9, ['Guioza de legumes', 'Vegetable gyoza', 'Gyoza de verduras'], ['8 unidades com óleo de gergelim', '8 pieces with sesame oil', '8 unidades con aceite de sésamo'], ['gluten', 'soy', 'sesame', 'carb'], { aka: { pt: ['guioza vegana', 'gyoza de legumes'], en: ['veggie gyoza', 'vegetable dumplings'], es: ['gyoza vegana', 'empanadillas de verduras'] } }),
      food('kp-tempura', 'share', 'fryer', 3, 64.9, ['Tempurá de camarão', 'Shrimp tempura', 'Tempura de gambas'], ['Massa de trigo e ovo', 'Wheat and egg batter', 'Masa de trigo y huevo'], ['crustaceans', 'gluten', 'egg', 'carb'], { species: SHRIMP, aka: { pt: ['tempurá', 'camarão empanado', 'camarão'], en: ['tempura', 'shrimp'], es: ['tempura', 'gambas rebozadas', 'gambas'] } }),
      food('kp-shimeji', 'share', 'stove', 3, 36.9, ['Shimeji na manteiga', 'Butter shimeji', 'Shimeji a la mantequilla'], ['Com shoyu', 'With soy sauce', 'Con salsa de soja'], ['milk', 'soy', 'gluten', 'mushroom'], { aka: { pt: ['shimeji', 'cogumelo'], en: ['shimeji', 'mushrooms'], es: ['shimeji', 'setas', 'setas a la mantequilla'] } }),
      food('kp-sunomono', 'side', 'cold', 2, 18.9, ['Sunomono', 'Sunomono', 'Sunomono'], ['Pepino agridoce com gergelim', 'Sweet and sour cucumber with sesame', 'Pepino agridulce con sésamo'], ['sugar', 'sesame'], { aka: { pt: ['pepino'], en: ['cucumber salad'], es: ['pepino'] } }),
      food('kp-sashimi', 'share', 'cold', 4, 109.9, ['Sashimi do dia', 'Sashimi of the day', 'Sashimi del día'], ['20 fatias de salmão e atum crus, com shoyu', '20 slices of raw salmon and tuna, with soy sauce', '20 lonchas de salmón y atún crudos, con salsa de soja'], ['fish', 'soy', 'gluten', 'ginger', 'raw'], { species: { pt: 'salmão e atum', en: 'salmon and tuna', es: 'salmón y atún' }, aka: { pt: ['sashimi'], en: ['sashimi'], es: ['sashimi'] } }),
      food('kp-hot-roll', 'share', 'fryer', 2, 46.9, ['Hot roll de salmão', 'Fried salmon roll', 'Hot roll de salmón'], ['10 unidades com cream cheese, panko e gergelim', '10 pieces with cream cheese, panko and sesame', '10 unidades con queso crema, panko y sésamo'], ['fish', 'soy', 'sesame', 'gluten', 'milk', 'sugar', 'carb'], { species: { pt: 'salmão', en: 'salmon', es: 'salmón' }, aka: { pt: ['hot roll', 'hot'], en: ['hot roll'], es: ['hot roll'] } }),
      food('kp-yakitori', 'share', 'grill', 3, 44.9, ['Yakitori de frango', 'Chicken yakitori', 'Yakitori de pollo'], ['6 espetos com molho tarê', '6 skewers with tare sauce', '6 brochetas con salsa tare'], ['poultry', 'soy', 'gluten', 'sugar'], { aka: { pt: ['yakitori', 'espetinho', 'espeto de frango'], en: ['yakitori', 'chicken skewers'], es: ['yakitori', 'brochetas de pollo'] } }),
      food('kp-tataki', 'share', 'grill', 3, 58.9, ['Tataki de carne', 'Beef tataki', 'Tataki de ternera'], ['Selada por fora e crua por dentro, com ponzu', 'Seared outside, raw inside, with ponzu', 'Sellado por fuera y crudo por dentro, con ponzu'], ['beef', 'soy', 'sesame', 'gluten', 'raw'], { aka: { pt: ['tataki'], en: ['tataki'], es: ['tataki'] } }),
      food('kp-rice', 'side', 'stove', 2, 14.9, ['Gohan', 'Steamed rice', 'Gohan'], ['Arroz japonês', 'Japanese rice', 'Arroz japonés'], ['carb'], { aka: { pt: ['gohan', 'arroz'], en: ['rice'], es: ['arroz'] } }),
      food('kp-mochi', 'dessert', 'cold', 2, 24.9, ['Mochi de matchá', 'Matcha mochi', 'Mochi de matcha'], ['4 unidades de arroz glutinoso, que não tem glúten', '4 pieces of glutinous rice, which has no gluten', '4 unidades de arroz glutinoso, que no tiene gluten'], ['sugar', 'carb'], { aka: { pt: ['mochi'], en: ['mochi'], es: ['mochi'] } }),
      drink('kp-bucket', 'beer', 6, 79.9, ['Balde de cerveja', 'Beer bucket', 'Cubo de cerveza'], ['6 long necks de lager japonesa', '6 long necks of Japanese lager', '6 long necks de lager japonesa'], ['gluten'], { units: 6, aka: { pt: ['balde', 'balde de long neck'], en: ['bucket', 'bucket of beer'], es: ['cubo', 'balde'] } }),
      drink('kp-draft', 'beer', 1, 16.9, ['Chope pilsen 500 ml', 'Draft pilsner 500 ml', 'Cerveza de barril pilsen 500 ml'], ['Tirado na hora', 'Freshly poured', 'Tirada al momento'], ['gluten'], { station: 'bar', aka: { pt: ['chope', 'cerveja', 'breja'], en: ['draft beer', 'beer', 'pint'], es: ['cerveza', 'caña', 'cerveza de barril'] } }),
      zeroBeer('kp'),
      drink('kp-highball', 'spirit', 1, 32.9, ['Highball de whisky', 'Whisky highball', 'Highball de whisky'], ['Whisky japonês, água com gás e limão', 'Japanese whisky, soda water and lemon', 'Whisky japonés, agua con gas y limón'], [], { station: 'bar', promo: 'cocktail', aka: { pt: ['highball', 'whisky'], en: ['highball', 'whisky'], es: ['highball', 'whisky'] } }),
      drink('kp-sake', 'spirit', 3, 59.9, ['Saquê gelado', 'Chilled sake', 'Sake frío'], ['300 ml, junmai seco', '300 ml, dry junmai', '300 ml, junmai seco'], [], { station: 'bar', aka: { pt: ['saquê', 'sake'], en: ['sake'], es: ['sake'] } }),
      drink('kp-green-tea', 'tea', 1, 9.9, ['Chá verde gelado', 'Iced green tea', 'Té verde helado'], ['400 ml, sem açúcar', '400 ml, no sugar', '400 ml, sin azúcar'], [], { station: 'bar', aka: { pt: ['chá verde'], en: ['green tea'], es: ['té verde', 'te verde'] } }),
      ...softDrinks('kp'),
    ],
  },
  {
    id: 'mare',
    name: 'Maré Mansa',
    kind: { pt: 'Frutos do mar', en: 'Seafood', es: 'Mariscos' },
    scenes: ['bar'],
    deliveryFee: cents(11.9),
    items: [
      food('m-shrimp', 'share', 'fryer', 4, 94.9, ['Camarão empanado', 'Breaded shrimp', 'Gambas rebozadas'], ['Com molho tártaro', 'With tartar sauce', 'Con salsa tártara'], ['crustaceans', 'egg', 'gluten', 'carb'], { species: SHRIMP, aka: { pt: ['camarão'], en: ['shrimp', 'fried shrimp'], es: ['gambas', 'gambas empanizadas'] } }),
      food('m-fish-strips', 'share', 'fryer', 4, 69.9, ['Isca de peixe', 'Fried fish strips', 'Tiras de pescado frito'], ['Tilápia empanada com limão', 'Breaded tilapia with lime', 'Tilapia rebozada con lima'], ['fish', 'gluten', 'carb'], { species: { pt: 'tilápia', en: 'tilapia', es: 'tilapia' }, aka: { pt: ['isca', 'iscas de peixe', 'peixe'], en: ['fish strips', 'fried fish'], es: ['tiras de pescado', 'pescado frito', 'pescado'] } }),
      food('m-moqueca', 'main', 'stove', 4, 179.9, ['Moqueca mista', 'Fish and shrimp moqueca', 'Moqueca mixta'], ['Peixe e camarão no leite de coco e dendê', 'Fish and shrimp in coconut milk and dendê oil', 'Pescado y gambas en leche de coco y dendê'], ['crustaceans', 'fish', 'cilantro', 'chili'], { species: SHRIMP, aka: { pt: ['moqueca'], en: ['moqueca', 'seafood stew'], es: ['moqueca'] } }),
      food('m-octopus-rice', 'main', 'stove', 3, 149.9, ['Arroz de polvo', 'Octopus rice', 'Arroz con pulpo'], ['Arroz cremoso com azeitonas', 'Creamy rice with olives', 'Arroz cremoso con aceitunas'], ['molluscs', 'olive', 'carb'], { species: { pt: 'polvo', en: 'octopus', es: 'pulpo' }, aka: { pt: ['polvo'], en: ['octopus'], es: ['pulpo'] } }),
      food('m-palm-pastel', 'share', 'fryer', 4, 42.9, ['Pastel de palmito', 'Heart of palm pastel', 'Pastel de palmito'], ['8 unidades, massa com ovo', '8 pieces, pastry with egg', '8 unidades, masa con huevo'], ['egg', 'gluten', 'carb'], { aka: { pt: ['pastel', 'pastéis', 'pastéis de palmito'], en: ['pastel', 'pastries'], es: ['pastel', 'pasteles'] } }),
      food('m-ceviche', 'share', 'cold', 2, 64.9, ['Ceviche de peixe branco', 'White fish ceviche', 'Ceviche de pescado blanco'], ['Peixe cru no limão, com cebola roxa, coentro e pimenta', 'Raw fish in lime, with red onion, cilantro and chili', 'Pescado crudo en lima, con cebolla morada, cilantro y chile'], ['fish', 'raw', 'onion', 'cilantro', 'chili'], { species: { pt: 'peixe branco', en: 'white fish', es: 'pescado blanco' }, aka: { pt: ['ceviche'], en: ['ceviche'], es: ['ceviche'] } }),
      food('m-coconut-rice', 'side', 'stove', 3, 28.9, ['Arroz de coco com legumes', 'Coconut rice with vegetables', 'Arroz de coco con verduras'], ['Arroz, leite de coco, abobrinha e cenoura', 'Rice, coconut milk, zucchini and carrot', 'Arroz, leche de coco, calabacín y zanahoria'], ['carb'], { aka: { pt: ['arroz de coco', 'arroz'], en: ['coconut rice', 'rice'], es: ['arroz de coco', 'arroz'] } }),
      longNeck('m', 13.9),
      zeroBeer('m'),
      drink('m-vinho-verde', 'wine', 5, 99.9, ['Vinho verde', 'Vinho verde', 'Vinho verde'], ['750 ml, português, leve', '750 ml, Portuguese, light', '750 ml, portugués, ligero'], [], { aka: { pt: ['vinho', 'vinho branco'], en: ['wine', 'white wine'], es: ['vino', 'vino blanco', 'vino verde'] } }),
      ...softDrinks('m'),
    ],
  },
  {
    id: 'tiotaco',
    name: 'Tío Taco Cantina',
    kind: { pt: 'Mexicano', en: 'Mexican', es: 'Mexicano' },
    scenes: ['bar', 'home'],
    deliveryFee: cents(7.9),
    items: [
      food('t-carnitas', 'main', 'grill', 1, 34.9, ['Tacos de carnitas', 'Carnitas tacos', 'Tacos de carnitas'], ['3 unidades com porco, cebola, coentro e salsa verde, tortilla de milho', '3 pieces with pork, onion, cilantro and salsa verde, corn tortilla', '3 unidades con cerdo, cebolla, cilantro y salsa verde, tortilla de maíz'], ['pork', 'onion', 'cilantro', 'chili', 'carb'], { promo: 'taco', aka: { pt: ['tacos de porco', 'carnitas', 'taco de carnitas'], en: ['carnitas', 'pork tacos'], es: ['carnitas', 'tacos de cerdo'] } }),
      food('t-chicken-taco', 'main', 'grill', 1, 32.9, ['Tacos de frango', 'Chicken tacos', 'Tacos de pollo'], ['3 unidades com abacaxi, cebola e coentro, tortilla de milho', '3 pieces with pineapple, onion and cilantro, corn tortilla', '3 unidades con piña, cebolla y cilantro, tortilla de maíz'], ['poultry', 'onion', 'cilantro', 'chili', 'carb'], { promo: 'taco', aka: { pt: ['taco de frango', 'tacos', 'taco'], en: ['chicken taco', 'tacos', 'taco'], es: ['taco de pollo', 'tacos'] } }),
      food('t-fish-taco', 'main', 'fryer', 1, 36.9, ['Tacos de peixe', 'Fish tacos', 'Tacos de pescado'], ['3 unidades, peixe empanado na cerveja e maionese de chipotle', '3 pieces, beer-battered fish and chipotle mayo', '3 unidades, pescado rebozado en cerveza y mayonesa de chipotle'], ['fish', 'gluten', 'egg', 'chili', 'carb'], { promo: 'taco', species: { pt: 'tilápia', en: 'tilapia', es: 'tilapia' }, aka: { pt: ['taco de peixe'], en: ['fish taco'], es: ['taco de pescado'] } }),
      food('t-bean-burrito', 'main', 'grill', 1, 31.9, ['Burrito de feijão', 'Bean burrito', 'Burrito de frijoles'], ['Tortilla de trigo, feijão, arroz, pimentão e guacamole', 'Flour tortilla, beans, rice, peppers and guacamole', 'Tortilla de trigo, frijoles, arroz, pimiento y guacamole'], ['gluten', 'cilantro', 'carb'], { aka: { pt: ['burrito', 'burrito vegano'], en: ['burrito', 'vegan burrito'], es: ['burrito', 'burrito vegano'] } }),
      food('t-nachos', 'share', 'oven', 4, 64.9, ['Nachos supremos', 'Loaded nachos', 'Nachos supremos'], ['Milho, cheddar, carne moída, jalapeño e sour cream', 'Corn chips, cheddar, ground beef, jalapeño and sour cream', 'Maíz, cheddar, carne picada, jalapeño y sour cream'], ['beef', 'milk', 'chili', 'carb'], { aka: { pt: ['nachos'], en: ['nachos'], es: ['nachos'] } }),
      food('t-guacamole', 'share', 'cold', 4, 39.9, ['Guacamole com totopos', 'Guacamole with corn chips', 'Guacamole con totopos'], ['Com coentro e cebola', 'With cilantro and onion', 'Con cilantro y cebolla'], ['cilantro', 'onion', 'carb'], { aka: { pt: ['guacamole', 'guaca'], en: ['guacamole', 'guac'], es: ['guacamole'] } }),
      food('t-elote', 'side', 'grill', 2, 24.9, ['Elote', 'Elote', 'Elote'], ['Milho na brasa, maionese, queijo e páprica', 'Charred corn, mayo, cheese and paprika', 'Maíz a la brasa, mayonesa, queso y pimentón'], ['milk', 'egg', 'carb'], { aka: { pt: ['milho', 'milho na brasa'], en: ['corn', 'street corn'], es: ['maíz', 'choclo'] } }),
      food('t-quesadilla', 'share', 'grill', 2, 29.9, ['Quesadilla de queijo', 'Cheese quesadilla', 'Quesadilla de queso'], ['Tortilla de trigo e queijo', 'Flour tortilla and cheese', 'Tortilla de trigo y queso'], ['gluten', 'milk', 'carb'], { aka: { pt: ['quesadilla'], en: ['quesadilla'], es: ['quesadilla'] } }),
      food('t-churros', 'dessert', 'fryer', 3, 26.9, ['Churros com chocolate', 'Churros with chocolate', 'Churros con chocolate'], ['8 unidades com açúcar e canela', '8 pieces with sugar and cinnamon', '8 unidades con azúcar y canela'], ['gluten', 'sugar', 'milk', 'carb'], { aka: { pt: ['churros'], en: ['churros'], es: ['churros'] } }),
      drink('t-margarita', 'cocktail', 4, 79.9, ['Jarra de margarita', 'Margarita pitcher', 'Jarra de margarita'], ['1 L, tequila, limão e licor de laranja', '1 L, tequila, lime and orange liqueur', '1 L, tequila, lima y licor de naranja'], ['sugar'], { station: 'bar', aka: { pt: ['margarita', 'margaritas'], en: ['margarita', 'margaritas'], es: ['margarita', 'margaritas'] } }),
      drink('t-bucket', 'beer', 5, 69.9, ['Balde de cerveja', 'Beer bucket', 'Cubo de cerveza'], ['5 lagers mexicanas com limão', '5 Mexican lagers with lime', '5 lagers mexicanas con lima'], ['gluten'], { units: 5, aka: { pt: ['balde', 'cerveja', 'breja'], en: ['bucket', 'beer', 'bucket of beer'], es: ['cubo', 'balde', 'cerveza'] } }),
      drink('t-jamaica', 'tea', 1, 11.9, ['Agua de jamaica', 'Agua de jamaica', 'Agua de jamaica'], ['500 ml de hibisco, sem açúcar', '500 ml of hibiscus, no sugar', '500 ml de hibisco, sin azúcar'], [], { station: 'bar', aka: { pt: ['jamaica'], en: ['jamaica'], es: ['jamaica'] } }),
      ...softDrinks('t'),
    ],
  },
  {
    id: 'libano',
    name: 'Sabor do Líbano',
    kind: { pt: 'Árabe', en: 'Lebanese', es: 'Libanés' },
    scenes: ['bar', 'home'],
    deliveryFee: cents(6.9),
    items: [
      food('l-mezze', 'share', 'cold', 4, 89.9, ['Mezze', 'Mezze platter', 'Mezze'], ['Homus, babaganoush, coalhada, tabule e pão sírio', 'Hummus, babaganoush, labneh, tabbouleh and pita', 'Hummus, babaganoush, labneh, tabule y pan pita'], ['gluten', 'milk', 'sesame', 'eggplant', 'onion', 'tomato', 'garlic', 'carb'], { aka: { pt: ['mezze', 'mezzes', 'pastas'], en: ['mezze'], es: ['mezze'] } }),
      food('l-beef-esfiha', 'share', 'oven', 3, 39.9, ['Esfiha de carne', 'Beef esfiha', 'Esfiha de carne'], ['6 unidades com tomate e cebola', '6 pieces with tomato and onion', '6 unidades con tomate y cebolla'], ['beef', 'gluten', 'onion', 'tomato', 'carb'], { aka: { pt: ['esfiha', 'esfirra', 'esfirra de carne', 'esfihas de carne'], en: ['esfiha', 'beef pies'], es: ['esfiha'] } }),
      food('l-cheese-esfiha', 'share', 'oven', 3, 36.9, ['Esfiha de queijo', 'Cheese esfiha', 'Esfiha de queso'], ['6 unidades com zaatar', '6 pieces with zaatar', '6 unidades con zaatar'], ['gluten', 'milk', 'sesame', 'carb'], { aka: { pt: ['esfirra de queijo', 'esfihas de queijo'], en: ['cheese pies'], es: ['esfihas de queso'] } }),
      food('l-kibbeh', 'share', 'fryer', 4, 42.9, ['Quibe frito', 'Fried kibbeh', 'Kibbeh frito'], ['8 unidades de trigo e carne', '8 pieces of bulgur and beef', '8 unidades de trigo y carne'], ['beef', 'gluten', 'onion', 'carb'], { aka: { pt: ['quibe', 'kibe', 'quibes'], en: ['kibbeh'], es: ['kibbeh', 'kibe', 'quibe'] } }),
      food('l-falafel', 'share', 'fryer', 4, 38.9, ['Falafel com tahine', 'Falafel with tahini', 'Falafel con tahini'], ['10 unidades de grão-de-bico e ervas', '10 pieces of chickpea and herbs', '10 unidades de garbanzo y hierbas'], ['sesame', 'cilantro'], { aka: { pt: ['falafel'], en: ['falafel'], es: ['falafel'] } }),
      food('l-hummus', 'share', 'cold', 4, 29.9, ['Homus com azeite', 'Hummus with olive oil', 'Hummus con aceite de oliva'], ['Pão à parte', 'Bread on the side', 'Pan aparte'], ['sesame', 'garlic'], { aka: { pt: ['homus', 'húmus', 'hummus'], en: ['hummus'], es: ['hummus', 'humus'] } }),
      food('l-chicken-kafta', 'main', 'grill', 2, 59.9, ['Kafta de frango', 'Chicken kafta', 'Kafta de pollo'], ['Com arroz, lentilha e cebola', 'With rice, lentils and onion', 'Con arroz, lentejas y cebolla'], ['poultry', 'onion', 'carb'], { certified: ['halal'], aka: { pt: ['kafta', 'cafta'], en: ['kafta'], es: ['kafta'] } }),
      food('l-shawarma', 'main', 'grill', 1, 36.9, ['Shawarma de cordeiro', 'Lamb shawarma', 'Shawarma de cordero'], ['Pão sírio, picles e molho de alho com ovo', 'Pita, pickles and garlic sauce with egg', 'Pan pita, pepinillos y salsa de ajo con huevo'], ['lamb', 'gluten', 'egg', 'pickles', 'garlic', 'carb'], { certified: ['halal'], aka: { pt: ['shawarma'], en: ['shawarma'], es: ['shawarma'] } }),
      food('l-tabbouleh', 'side', 'cold', 3, 27.9, ['Tabule', 'Tabbouleh', 'Tabule'], ['Trigo, salsinha, tomate e cebola', 'Bulgur, parsley, tomato and onion', 'Trigo, perejil, tomate y cebolla'], ['gluten', 'tomato', 'onion'], { aka: { pt: ['tabule', 'tabuli'], en: ['tabbouleh'], es: ['tabulé'] } }),
      food('l-lentil-rice', 'side', 'stove', 2, 26.9, ['Arroz com lentilha', 'Rice with lentils', 'Arroz con lentejas'], ['Com cebola caramelizada', 'With caramelized onion', 'Con cebolla caramelizada'], ['onion', 'carb'], { aka: { pt: ['mjadra', 'arroz com lentilhas', 'arroz'], en: ['mujaddara', 'rice'], es: ['arroz', 'lentejas'] } }),
      food('l-baklava', 'dessert', 'oven', 3, 32.9, ['Baklava', 'Baklava', 'Baklava'], ['6 unidades com pistache e nozes', '6 pieces with pistachio and walnut', '6 unidades con pistacho y nueces'], ['gluten', 'sugar', 'milk', 'treenuts', 'carb'], { aka: { pt: ['baklava', 'baclava'], en: ['baklava'], es: ['baklava'] } }),
      drink('l-lemonade', 'juice', 1, 12.9, ['Limonada com hortelã', 'Mint lemonade', 'Limonada con menta'], ['500 ml, adoçada', '500 ml, sweetened', '500 ml, endulzada'], ['sugar'], { station: 'bar', aka: { pt: ['limonada'], en: ['lemonade'], es: ['limonada'] } }),
      ...softDrinks('l'),
    ],
  },
  {
    id: 'brasa',
    name: 'Brasa Burger',
    kind: { pt: 'Hambúrguer', en: 'Burgers', es: 'Hamburguesas' },
    scenes: ['bar', 'home'],
    deliveryFee: cents(5.9),
    items: [
      food('b-smash', 'main', 'grill', 1, 32.9, ['Smash duplo', 'Double smash', 'Smash doble'], ['Queijo prato, cebola, picles e brioche', 'Cheese, onion, pickles and brioche', 'Queso, cebolla, pepinillos y brioche'], ['beef', 'egg', 'gluten', 'milk', 'pickles', 'onion', 'carb'], { aka: { pt: ['smash', 'hambúrguer', 'burger', 'cheeseburger'], en: ['smash', 'burger', 'cheeseburger', 'hamburger'], es: ['smash', 'burger', 'burger con queso'] } }),
      food('b-bacon', 'main', 'grill', 1, 38.9, ['Burger com bacon', 'Bacon burger', 'Burger con bacon'], ['160 g, cheddar e maionese defumada', '160 g, cheddar and smoked mayo', '160 g, cheddar y mayonesa ahumada'], ['beef', 'pork', 'egg', 'gluten', 'milk', 'carb'], { aka: { pt: ['hambúrguer com bacon', 'burger de bacon', 'bacon'], en: ['bacon burger'], es: ['burger de bacon', 'bacon'] } }),
      food('b-chicken', 'main', 'fryer', 1, 31.9, ['Burger de frango crocante', 'Crispy chicken burger', 'Burger de pollo crujiente'], ['Sobrecoxa empanada, alface e maionese', 'Breaded thigh, lettuce and mayo', 'Muslo rebozado, lechuga y mayonesa'], ['poultry', 'egg', 'gluten', 'milk', 'carb'], { aka: { pt: ['burger de frango', 'hambúrguer de frango', 'frango crocante', 'sanduíche de frango'], en: ['chicken burger', 'crispy chicken', 'chicken sandwich'], es: ['burger de pollo', 'pollo crujiente'] } }),
      food('b-mushroom', 'main', 'grill', 1, 31.9, ['Burger de cogumelos', 'Mushroom burger', 'Burger de setas'], ['Cogumelos, feijão, queijo e rúcula', 'Mushrooms, beans, cheese and arugula', 'Setas, frijoles, queso y rúcula'], ['gluten', 'milk', 'mushroom', 'carb'], { aka: { pt: ['burger vegetariano', 'hambúrguer de cogumelo'], en: ['veggie burger'], es: ['burger de champiñones', 'burger vegetariana'] } }),
      food('b-vegan', 'main', 'grill', 1, 33.9, ['Burger vegano no alface', 'Vegan lettuce-wrap burger', 'Burger vegano en lechuga'], ['Disco de feijão e beterraba, sem pão', 'Bean and beetroot patty, no bun', 'Disco de frijol y remolacha, sin pan'], [], { aka: { pt: ['burger vegano', 'hambúrguer vegano', 'burger sem pão'], en: ['vegan burger', 'bunless burger'], es: ['burger vegana', 'burger sin pan'] } }),
      food('b-fries', 'side', 'fryer', 3, 24.9, ['Batata frita', 'French fries', 'Patatas fritas'], ['Fritadeira só de batata', 'Potato-only fryer', 'Freidora solo de patata'], ['carb'], { dedicated: true, aka: { pt: ['batata', 'fritas', 'batatas', 'porção de batata'], en: ['fries', 'chips'], es: ['patatas', 'fritas'] } }),
      food('b-onion-rings', 'side', 'fryer', 3, 26.9, ['Anéis de cebola', 'Onion rings', 'Aros de cebolla'], ['Empanados com ovo', 'Breaded with egg', 'Rebozados con huevo'], ['egg', 'gluten', 'onion', 'carb'], { aka: { pt: ['onion rings', 'anel de cebola'], en: ['onion rings'], es: ['aros'] } }),
      food('b-shake', 'dessert', 'cold', 1, 22.9, ['Milkshake de amendoim', 'Peanut milkshake', 'Batido de cacahuete'], ['400 ml com doce de leite', '400 ml with dulce de leche', '400 ml con dulce de leche'], ['milk', 'sugar', 'peanut'], { aka: { pt: ['milkshake', 'shake'], en: ['milkshake', 'shake'], es: ['batido', 'malteada', 'milkshake'] } }),
      longNeck('b', 12.9),
      zeroBeer('b'),
      ...softDrinks('b'),
    ],
  },
  {
    id: 'kaigan',
    name: 'Kaigan Sushi',
    kind: { pt: 'Japonês', en: 'Sushi', es: 'Japonés' },
    scenes: ['home'],
    deliveryFee: cents(8.9),
    items: [
      food('k-combo', 'share', 'cold', 3, 149.9, ['Combinado 40 peças', '40-piece sushi platter', 'Combinado 40 piezas'], ['Salmão, atum, peixe branco, hot roll e uramaki', 'Salmon, tuna, white fish, hot roll and uramaki', 'Salmón, atún, pescado blanco, hot roll y uramaki'], ['fish', 'soy', 'gluten', 'milk', 'raw', 'ginger', 'carb'], { species: { pt: 'salmão, atum e peixe branco', en: 'salmon, tuna and white fish', es: 'salmón, atún y pescado blanco' }, aka: { pt: ['combinado', 'combo', 'sushi', 'combo de sushi'], en: ['platter', 'combo', 'sushi', 'sushi platter'], es: ['combinado', 'combo', 'sushi'] } }),
      food('k-sashimi', 'share', 'cold', 3, 98.9, ['Sashimi de salmão', 'Salmon sashimi', 'Sashimi de salmón'], ['20 fatias, com tamari sem glúten', '20 slices, with gluten-free tamari', '20 lonchas, con tamari sin gluten'], ['fish', 'soy', 'raw', 'ginger'], { species: { pt: 'salmão', en: 'salmon', es: 'salmón' }, aka: { pt: ['sashimi'], en: ['sashimi'], es: ['sashimi'] } }),
      food('k-shrimp-roll', 'share', 'fryer', 2, 54.9, ['Uramaki de camarão', 'Shrimp uramaki', 'Uramaki de gambas'], ['10 unidades, camarão empanado e cream cheese', '10 pieces, breaded shrimp and cream cheese', '10 unidades, gambas rebozadas y queso crema'], ['crustaceans', 'gluten', 'milk', 'egg', 'soy', 'carb'], { species: SHRIMP, aka: { pt: ['camarão', 'uramaki ebi'], en: ['shrimp roll', 'shrimp'], es: ['gambas', 'roll de gambas'] } }),
      food('k-veg-roll', 'share', 'cold', 2, 36.9, ['Uramaki veggie', 'Veggie uramaki', 'Uramaki veggie'], ['10 unidades de pepino, manga, cenoura e gergelim', '10 pieces of cucumber, mango, carrot and sesame', '10 unidades de pepino, mango, zanahoria y sésamo'], ['soy', 'sesame', 'carb'], { aka: { pt: ['uramaki vegano', 'uramaki'], en: ['veggie roll', 'vegan roll'], es: ['uramaki vegano', 'uramaki'] } }),
      food('k-edamame', 'side', 'stove', 3, 26.9, ['Edamame', 'Edamame', 'Edamame'], ['Com flor de sal', 'With sea salt', 'Con flor de sal'], ['soy'], { aka: { pt: ['edamame'], en: ['edamame'], es: ['edamame'] } }),
      food('k-sunomono', 'side', 'cold', 2, 18.9, ['Sunomono', 'Sunomono', 'Sunomono'], ['Pepino agridoce com gergelim', 'Sweet and sour cucumber with sesame', 'Pepino agridulce con sésamo'], ['sugar', 'sesame'], { aka: { pt: ['pepino'], en: ['cucumber salad'], es: ['pepino'] } }),
      food('k-pork-gyoza', 'side', 'grill', 2, 34.9, ['Guioza de porco', 'Pork gyoza', 'Gyoza de cerdo'], ['6 unidades', '6 pieces', '6 unidades'], ['pork', 'gluten', 'soy', 'carb'], { aka: { pt: ['guioza', 'gyoza'], en: ['gyoza', 'dumplings'], es: ['gyoza', 'gyozas'] } }),
      food('k-harumaki', 'side', 'fryer', 3, 29.9, ['Harumaki de legumes', 'Vegetable spring rolls', 'Rollitos de primavera de verduras'], ['6 unidades', '6 pieces', '6 unidades'], ['gluten', 'soy', 'carb'], { aka: { pt: ['harumaki', 'rolinho primavera'], en: ['spring rolls', 'harumaki'], es: ['rollitos', 'rollitos de primavera', 'harumaki'] } }),
      food('k-yakisoba', 'main', 'stove', 2, 62.9, ['Yakisoba de frango', 'Chicken yakisoba', 'Yakisoba de pollo'], ['Macarrão de trigo com ovo, legumes e shoyu', 'Wheat noodles with egg, vegetables and soy sauce', 'Fideos de trigo con huevo, verduras y salsa de soja'], ['poultry', 'egg', 'gluten', 'soy', 'sugar', 'carb'], { aka: { pt: ['yakisoba'], en: ['yakisoba', 'noodles'], es: ['yakisoba', 'fideos'] } }),
      food('k-teppan', 'main', 'grill', 2, 78.9, ['Teppan de salmão', 'Salmon teppan', 'Teppan de salmón'], ['Salmão grelhado, legumes na manteiga e arroz', 'Grilled salmon, buttered vegetables and rice', 'Salmón a la plancha, verduras a la mantequilla y arroz'], ['fish', 'milk', 'carb'], { species: { pt: 'salmão', en: 'salmon', es: 'salmón' }, aka: { pt: ['teppan', 'salmão grelhado', 'salmão'], en: ['teppan', 'grilled salmon', 'salmon'], es: ['teppan', 'salmón', 'salmón a la plancha'] } }),
      food('k-rice', 'side', 'stove', 2, 14.9, ['Gohan', 'Steamed rice', 'Gohan'], ['Arroz japonês', 'Japanese rice', 'Arroz japonés'], ['carb'], { aka: { pt: ['gohan', 'arroz'], en: ['rice'], es: ['arroz'] } }),
      food('k-mochi', 'dessert', 'cold', 2, 24.9, ['Mochi de morango', 'Strawberry mochi', 'Mochi de fresa'], ['4 unidades de arroz glutinoso, que não tem glúten', '4 pieces of glutinous rice, which has no gluten', '4 unidades de arroz glutinoso, que no tiene gluten'], ['sugar', 'carb'], { aka: { pt: ['mochi'], en: ['mochi'], es: ['mochi'] } }),
      drink('k-sake', 'spirit', 3, 59.9, ['Saquê seco', 'Dry sake', 'Sake seco'], ['300 ml, servir gelado', '300 ml, serve chilled', '300 ml, servir frío'], [], { aka: { pt: ['saquê', 'sake'], en: ['sake'], es: ['sake'] } }),
      drink('k-beer', 'beer', 2, 28.9, ['Cerveja japonesa 600 ml', 'Japanese beer 600 ml', 'Cerveza japonesa 600 ml'], ['Lager de arroz e malte', 'Rice and malt lager', 'Lager de arroz y malta'], ['gluten'], { aka: { pt: ['cerveja', 'breja'], en: ['beer'], es: ['cerveza'] } }),
      ...softDrinks('k'),
    ],
  },
  {
    id: 'forno9',
    name: 'Forno 9',
    kind: { pt: 'Pizzaria', en: 'Pizza', es: 'Pizzería' },
    scenes: ['home'],
    deliveryFee: cents(6.9),
    items: [
      food('f-margherita', 'main', 'oven', 3, 74.9, ['Pizza margherita', 'Margherita pizza', 'Pizza margherita'], ['8 fatias, tomate, muçarela e manjericão', '8 slices, tomato, mozzarella and basil', '8 porciones, tomate, mozzarella y albahaca'], ['gluten', 'milk', 'tomato', 'carb'], { promo: 'pizza', aka: { pt: ['margherita', 'marguerita', 'pizza marguerita', 'pizza de queijo'], en: ['margherita', 'cheese pizza'], es: ['margarita', 'pizza margarita', 'pizza de queso'] } }),
      food('f-calabresa', 'main', 'oven', 3, 72.9, ['Pizza calabresa', 'Calabresa sausage pizza', 'Pizza de salchicha calabresa'], ['8 fatias, linguiça de porco, cebola e azeitona', '8 slices, pork sausage, onion and olive', '8 porciones, chorizo de cerdo, cebolla y aceituna'], ['pork', 'gluten', 'milk', 'onion', 'olive', 'carb'], { promo: 'pizza', aka: { pt: ['calabresa', 'pizza de calabresa'], en: ['calabresa', 'sausage pizza', 'pepperoni pizza'], es: ['calabresa', 'pizza calabresa', 'pizza de salchicha'] } }),
      food('f-chicken', 'main', 'oven', 3, 76.9, ['Pizza de frango com requeijão', 'Chicken and cream cheese pizza', 'Pizza de pollo con queso crema'], ['8 fatias, frango desfiado e milho', '8 slices, shredded chicken and corn', '8 porciones, pollo desmenuzado y maíz'], ['poultry', 'gluten', 'milk', 'carb'], { promo: 'pizza', aka: { pt: ['pizza de frango', 'frango com requeijão', 'frango com catupiry'], en: ['chicken pizza'], es: ['pizza de pollo'] } }),
      food('f-portuguesa', 'main', 'oven', 3, 78.9, ['Pizza portuguesa', 'Portuguesa pizza', 'Pizza portuguesa'], ['8 fatias, presunto, ovo, cebola e azeitona', '8 slices, ham, egg, onion and olive', '8 porciones, jamón, huevo, cebolla y aceituna'], ['pork', 'egg', 'gluten', 'milk', 'onion', 'olive', 'carb'], { promo: 'pizza', aka: { pt: ['portuguesa'], en: ['ham and egg pizza', 'portuguesa'], es: ['portuguesa'] } }),
      food('f-vegan', 'main', 'oven', 3, 79.9, ['Pizza vegana de legumes', 'Vegan vegetable pizza', 'Pizza vegana de verduras'], ['8 fatias, abobrinha, berinjela e queijo de castanha', '8 slices, zucchini, eggplant and cashew cheese', '8 porciones, calabacín, berenjena y queso de anacardo'], ['gluten', 'treenuts', 'eggplant', 'carb'], { promo: 'pizza', aka: { pt: ['pizza vegana', 'pizza de legumes'], en: ['vegan pizza', 'veggie pizza'], es: ['pizza vegana', 'pizza de verduras'] } }),
      food('f-gf-margherita', 'main', 'oven', 2, 69.9, ['Margherita sem glúten', 'Gluten-free margherita', 'Margherita sin gluten'], ['6 fatias, massa de arroz e mandioca, forno separado', '6 slices, rice and cassava crust, separate oven', '6 porciones, masa de arroz y yuca, horno aparte'], ['milk', 'tomato', 'carb'], { promo: 'pizza', dedicated: true, aka: { pt: ['pizza sem glúten'], en: ['gluten free pizza'], es: ['pizza sin gluten'] } }),
      food('f-shrimp', 'main', 'oven', 3, 96.9, ['Pizza de camarão', 'Shrimp pizza', 'Pizza de gambas'], ['8 fatias com requeijão e cebolinha', '8 slices with cream cheese and chives', '8 porciones con queso crema y cebollino'], ['crustaceans', 'gluten', 'milk', 'carb'], { promo: 'pizza', species: SHRIMP, aka: { pt: ['camarão', 'camarão com catupiry'], en: ['shrimp'], es: ['gambas'] } }),
      food('f-bruschetta', 'share', 'oven', 3, 32.9, ['Bruschetta de tomate', 'Tomato bruschetta', 'Bruschetta de tomate'], ['6 unidades', '6 pieces', '6 unidades'], ['gluten', 'tomato', 'carb'], { aka: { pt: ['bruschetta', 'bruschettas'], en: ['bruschetta'], es: ['bruschetta', 'bruschettas'] } }),
      food('f-caponata', 'share', 'cold', 3, 34.9, ['Caponata com chips de batata', 'Caponata with potato crisps', 'Caponata con chips de patata'], ['Berinjela, tomate, azeitona e cebola', 'Eggplant, tomato, olive and onion', 'Berenjena, tomate, aceituna y cebolla'], ['eggplant', 'tomato', 'olive', 'onion', 'carb'], { aka: { pt: ['caponata'], en: ['caponata'], es: ['caponata'] } }),
      food('f-leaves', 'side', 'cold', 2, 26.9, ['Salada de folhas', 'Leaf salad', 'Ensalada de hojas'], ['Rúcula, alface e limão', 'Arugula, lettuce and lemon', 'Rúcula, lechuga y limón'], [], { aka: { pt: ['salada'], en: ['salad'], es: ['ensalada', 'ensalada verde'] } }),
      food('f-chocolate', 'dessert', 'oven', 4, 59.9, ['Pizza de chocolate', 'Chocolate pizza', 'Pizza de chocolate'], ['8 fatias com morango', '8 slices with strawberry', '8 porciones con fresa'], ['gluten', 'milk', 'sugar', 'carb'], { promo: 'pizza', aka: { pt: ['pizza doce'], en: ['dessert pizza'], es: ['pizza dulce'] } }),
      drink('f-wheat-beer', 'beer', 2, 29.9, ['Cerveja de trigo 600 ml', 'Wheat beer 600 ml', 'Cerveza de trigo 600 ml'], ['Weiss, para dois copos', 'Weiss, pours two glasses', 'Weiss, para dos vasos'], ['gluten'], { aka: { pt: ['cerveja', 'breja', 'weiss'], en: ['beer', 'weiss'], es: ['cerveza', 'cerveza de trigo'] } }),
      drink('f-wine', 'wine', 5, 129.9, ['Vinho tinto Montepulciano', 'Montepulciano red wine', 'Vino tinto Montepulciano'], ['750 ml, italiano, seco', '750 ml, Italian, dry', '750 ml, italiano, seco'], [], { aka: { pt: ['vinho', 'vinho tinto'], en: ['wine', 'red wine'], es: ['vino', 'vino tinto'] } }),
      ...softDrinks('f'),
    ],
  },
  {
    id: 'nonna',
    name: 'Cantina Nonna Lia',
    kind: { pt: 'Massas', en: 'Pasta', es: 'Pastas' },
    scenes: ['home'],
    deliveryFee: cents(7.9),
    items: [
      food('n-lasagna', 'main', 'oven', 3, 84.9, ['Lasanha à bolonhesa', 'Lasagna bolognese', 'Lasaña a la boloñesa'], ['Massa sem ovo, ragu bovino e bechamel', 'Egg-free pasta, beef ragù and béchamel', 'Pasta sin huevo, ragú de ternera y bechamel'], ['beef', 'gluten', 'milk', 'tomato', 'carb'], { aka: { pt: ['lasanha'], en: ['lasagna'], es: ['lasaña'] } }),
      food('n-pomodoro', 'main', 'stove', 2, 52.9, ['Espaguete ao pomodoro', 'Spaghetti pomodoro', 'Espagueti al pomodoro'], ['Tomate, manjericão e azeite, massa sem ovo', 'Tomato, basil and olive oil, egg-free pasta', 'Tomate, albahaca y aceite de oliva, pasta sin huevo'], ['gluten', 'tomato', 'carb'], { aka: { pt: ['espaguete', 'macarrão', 'pomodoro', 'spaghetti'], en: ['spaghetti', 'pasta', 'pomodoro'], es: ['espagueti', 'espaguetis', 'pasta con tomate'] } }),
      food('n-gf-penne', 'main', 'stove', 2, 56.9, ['Penne sem glúten ao sugo', 'Gluten-free penne in tomato sauce', 'Penne sin gluten en salsa de tomate'], ['Massa de arroz, cozida em água separada', 'Rice pasta, cooked in separate water', 'Pasta de arroz, cocida en agua aparte'], ['tomato', 'carb'], { dedicated: true, aka: { pt: ['penne', 'macarrão sem glúten', 'massa sem glúten'], en: ['penne', 'gluten free pasta'], es: ['penne', 'pasta sin gluten'] } }),
      food('n-carbonara', 'main', 'stove', 2, 64.9, ['Espaguete à carbonara', 'Spaghetti carbonara', 'Espagueti a la carbonara'], ['Gema, pecorino e guanciale', 'Egg yolk, pecorino and guanciale', 'Yema, pecorino y guanciale'], ['pork', 'egg', 'gluten', 'milk', 'carb'], { aka: { pt: ['carbonara'], en: ['carbonara'], es: ['carbonara'] } }),
      food('n-ravioli', 'main', 'stove', 2, 68.9, ['Ravioli de queijo e nozes', 'Cheese and walnut ravioli', 'Ravioli de queso y nueces'], ['Massa com ovo, ricota e manteiga de sálvia', 'Egg pasta, ricotta and sage butter', 'Pasta con huevo, ricotta y mantequilla de salvia'], ['egg', 'gluten', 'milk', 'treenuts', 'carb'], { aka: { pt: ['ravioli'], en: ['ravioli'], es: ['ravioli', 'raviolis'] } }),
      food('n-seafood', 'main', 'stove', 2, 98.9, ['Linguine de frutos do mar', 'Seafood linguine', 'Linguine de marisco'], ['Camarão, lula e mexilhão com tomate', 'Shrimp, squid and mussels with tomato', 'Gambas, calamar y mejillones con tomate'], ['crustaceans', 'molluscs', 'gluten', 'tomato', 'carb'], { species: { pt: 'camarão, lula e mexilhão', en: 'shrimp, squid and mussels', es: 'camarón, calamar y mejillón' }, aka: { pt: ['linguine', 'macarrão com frutos do mar', 'frutos do mar'], en: ['linguine', 'seafood pasta'], es: ['linguine', 'pasta con marisco', 'marisco'] } }),
      food('n-risotto', 'main', 'stove', 2, 58.9, ['Risoto de abóbora', 'Pumpkin risotto', 'Risotto de calabaza'], ['Arroz, abóbora e azeite, sem manteiga', 'Rice, pumpkin and olive oil, no butter', 'Arroz, calabaza y aceite de oliva, sin mantequilla'], ['onion', 'carb'], { aka: { pt: ['risoto', 'risotto'], en: ['risotto'], es: ['risotto'] } }),
      food('n-bruschetta', 'share', 'oven', 4, 34.9, ['Bruschettas', 'Bruschette', 'Bruschettas'], ['8 unidades com tomate e manjericão', '8 pieces with tomato and basil', '8 unidades con tomate y albahaca'], ['gluten', 'tomato', 'carb'], { aka: { pt: ['bruschetta'], en: ['bruschetta'], es: ['bruschetta'] } }),
      food('n-caprese', 'side', 'cold', 2, 42.9, ['Salada caprese', 'Caprese salad', 'Ensalada caprese'], ['Tomate, muçarela de búfala e manjericão', 'Tomato, buffalo mozzarella and basil', 'Tomate, mozzarella de búfala y albahaca'], ['milk', 'tomato'], { aka: { pt: ['caprese', 'salada'], en: ['caprese', 'salad'], es: ['caprese', 'ensalada'] } }),
      food('n-tiramisu', 'dessert', 'cold', 2, 34.9, ['Tiramisù', 'Tiramisu', 'Tiramisú'], ['Mascarpone, café, cacau e ovo cru', 'Mascarpone, coffee, cocoa and raw egg', 'Mascarpone, café, cacao y huevo crudo'], ['egg', 'milk', 'gluten', 'sugar', 'raw', 'carb'], { aka: { pt: ['tiramisu'], en: ['tiramisu'], es: ['tiramisú'] } }),
      drink('n-wine', 'wine', 5, 139.9, ['Vinho tinto Chianti', 'Chianti red wine', 'Vino tinto Chianti'], ['750 ml, italiano, seco', '750 ml, Italian, dry', '750 ml, italiano, seco'], [], { aka: { pt: ['vinho', 'vinho tinto', 'chianti'], en: ['wine', 'red wine', 'chianti'], es: ['vino', 'vino tinto', 'chianti'] } }),
      drink('n-prosecco', 'sparkling', 6, 109.9, ['Prosecco', 'Prosecco', 'Prosecco'], ['750 ml, extra dry', '750 ml, extra dry', '750 ml, extra dry'], [], { aka: { pt: ['prosecco', 'espumante'], en: ['prosecco', 'sparkling wine'], es: ['prosecco', 'espumoso'] } }),
      ...softDrinks('n'),
    ],
  },
  {
    id: 'horta',
    name: 'Horta Viva',
    kind: { pt: 'Vegetal e sem glúten', en: 'Plant based, gluten free', es: 'Vegetal y sin gluten' },
    scenes: ['home'],
    deliveryFee: cents(5.9),
    items: [
      food('h-bowl', 'main', 'cold', 1, 38.9, ['Bowl da horta', 'Garden bowl', 'Bowl de la huerta'], ['Quinoa, grão-de-bico, legumes assados e tahine', 'Quinoa, chickpeas, roasted vegetables and tahini', 'Quinoa, garbanzos, verduras asadas y tahini'], ['sesame', 'carb'], { aka: { pt: ['bowl'], en: ['bowl'], es: ['bowl'] } }),
      food('h-nut-bowl', 'main', 'cold', 1, 39.9, ['Bowl com castanhas', 'Nut bowl', 'Bowl con frutos secos'], ['Arroz integral, couve, manga e castanhas', 'Brown rice, kale, mango and nuts', 'Arroz integral, kale, mango y frutos secos'], ['treenuts', 'carb'], { aka: { pt: ['bowl de castanhas', 'bowl crocante'], en: ['nut bowl'], es: ['bowl de frutos secos', 'bowl de nueces'] } }),
      food('h-risotto', 'main', 'stove', 2, 64.9, ['Risoto de cogumelos', 'Mushroom risotto', 'Risotto de setas'], ['Arbóreo, shiitake e caldo de legumes', 'Arborio, shiitake and vegetable broth', 'Arborio, shiitake y caldo de verduras'], ['mushroom', 'onion', 'carb'], { aka: { pt: ['risoto'], en: ['risotto'], es: ['risotto'] } }),
      food('h-moqueca', 'main', 'stove', 3, 79.9, ['Moqueca de banana-da-terra', 'Plantain moqueca', 'Moqueca de plátano macho'], ['Leite de coco, dendê, pimentão e coentro, com arroz', 'Coconut milk, dendê oil, peppers and cilantro, with rice', 'Leche de coco, dendê, pimiento y cilantro, con arroz'], ['cilantro', 'chili', 'carb'], { aka: { pt: ['moqueca', 'moqueca de banana', 'moqueca vegana'], en: ['moqueca', 'plantain stew'], es: ['moqueca', 'moqueca de plátano', 'moqueca vegana'] } }),
      food('h-burger', 'main', 'grill', 1, 36.9, ['Burger de feijão preto', 'Black bean burger', 'Burger de frijol negro'], ['Pão de mandioca e maionese de grão-de-bico', 'Cassava bun and chickpea mayo', 'Pan de yuca y mayonesa de garbanzo'], ['carb'], { aka: { pt: ['burger', 'hambúrguer', 'burger de feijão'], en: ['burger', 'bean burger'], es: ['burger', 'burger de frijoles'] } }),
      food('h-sweet-potato', 'side', 'oven', 3, 27.9, ['Batata-doce rústica', 'Rustic sweet potato', 'Boniato rústico'], ['Páprica defumada e alecrim', 'Smoked paprika and rosemary', 'Pimentón ahumado y romero'], ['carb'], { aka: { pt: ['batata doce', 'batata'], en: ['sweet potato', 'potatoes'], es: ['boniato', 'batata', 'camote'] } }),
      food('h-salad', 'side', 'cold', 2, 34.9, ['Salada tropical', 'Tropical salad', 'Ensalada tropical'], ['Folhas, abacaxi grelhado e palmito', 'Leaves, grilled pineapple and heart of palm', 'Hojas, piña a la plancha y palmito'], [], { aka: { pt: ['salada'], en: ['salad'], es: ['ensalada'] } }),
      food('h-brownie', 'dessert', 'oven', 2, 24.9, ['Brownie de cacau e tâmara', 'Cocoa and date brownie', 'Brownie de cacao y dátil'], ['Sem açúcar, com castanhas', 'No sugar, with nuts', 'Sin azúcar, con frutos secos'], ['treenuts'], { aka: { pt: ['brownie'], en: ['brownie'], es: ['brownie'] } }),
      food('h-ice-cream', 'dessert', 'cold', 2, 21.9, ['Sorvete de coco', 'Coconut ice cream', 'Helado de coco'], ['Com açúcar de coco', 'With coconut sugar', 'Con azúcar de coco'], ['sugar'], { aka: { pt: ['sorvete'], en: ['ice cream'], es: ['helado'] } }),
      drink('h-kombucha', 'tea', 1, 14.9, ['Kombucha de gengibre', 'Ginger kombucha', 'Kombucha de jengibre'], ['350 ml, pouco açúcar', '350 ml, low sugar', '350 ml, poco azúcar'], ['ginger'], { aka: { pt: ['kombucha'], en: ['kombucha'], es: ['kombucha'] } }),
      drink('h-green-juice', 'juice', 1, 13.9, ['Suco verde', 'Green juice', 'Zumo verde'], ['500 ml, couve, limão, maçã e gengibre', '500 ml, kale, lime, apple and ginger', '500 ml, kale, lima, manzana y jengibre'], ['ginger'], { station: 'bar', aka: { pt: ['suco', 'suco detox'], en: ['juice'], es: ['zumo', 'jugo detox'] } }),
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
