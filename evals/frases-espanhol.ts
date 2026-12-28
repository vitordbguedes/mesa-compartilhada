import type { Case } from './formato.ts'

/**
 * Conjunto reservado em espanhol. Escrito e guardado antes de o interpretador ler espanhol: a
 * primeira rodada neste arquivo é o número publicado. Mistura o espanhol da Espanha e o da
 * América, porque a mesma mesa recebe os dois. As frases foram escritas para o teste.
 */
export const HELD_OUT_ES: Case[] = [
  // simples
  ['simples', 'quintal', 'Gambas al ajillo para la mesa', '_ q-garlic-shrimp @mesa'],
  ['simples', 'quintal', 'Una picanha a la plancha para compartir', '1 q-picanha @mesa'],
  ['simples', 'quintal', 'Tráenos la ensalada de la huerta y el guacamole', '_ q-salad @-; _ q-guacamole @-'],
  ['simples', 'brasa', 'Patatas fritas y aros de cebolla para todos', '_ b-fries @mesa; _ b-onion-rings @mesa'],
  ['simples', 'kanpai', 'Edamame y setas a la mantequilla para picar', '_ kp-edamame @mesa; _ kp-shimeji @mesa'],
  ['simples', 'libano', 'Hummus, falafel y esfiha de queso para el grupo', '_ l-hummus @mesa; _ l-falafel @mesa; _ l-cheese-esfiha @mesa'],
  ['simples', 'tiotaco', 'Quisiéramos una quesadilla y unos nachos para la mesa', '1 t-quesadilla @mesa; _ t-nachos @mesa'],

  // quantidade
  ['quantidade', 'quintal', 'Dos cubos de cerveza para los que beben', '2 q-bucket @bebe'],
  ['quantidade', 'quintal', 'Cuatro aguas con gas', '4 q-sparkling-water @-'],
  ['quantidade', 'quintal', 'Una cola para cada uno', 'cada q-cola @mesa'],
  ['quantidade', 'quintal', 'Un agua por persona, por favor', 'cada q-water @mesa'],
  ['quantidade', 'forno9', 'Tres pizzas margheritas y dos de pollo para la mesa', '3 f-margherita @mesa; 2 f-chicken @mesa'],
  ['quantidade', 'quintal', 'Media docena de long necks para quien bebe', '6 q-long-neck @bebe'],
  ['quantidade', 'brasa', 'Once patatas fritas para todos', '11 b-fries @mesa'],

  // pessoas
  ['pessoas', 'quintal', 'Un zumo de naranja para Bianca y dos aguas para Larissa', '1 q-orange-juice @bianca; 2 q-water @larissa'],
  ['pessoas', 'quintal', 'Vino blanco para Thaís y Marina', '_ q-white-wine @thais,marina'],
  ['pessoas', 'quintal', 'João quiere los ñoquis', '_ q-gnocchi @joao'],
  ['pessoas', 'quintal', 'Para mí un jugo de piña', '1 q-pineapple-juice @eu'],
  ['pessoas', 'quintal', 'Una cerveza sin gluten para Igor y una cerveza sin alcohol para Wesley', '1 q-gf-beer @igor; 1 q-zero-beer @wesley'],
  ['pessoas', 'quintal', 'Dos mocktails, uno para Bianca y uno para Samir', '2 q-mocktail @bianca,samir'],

  // grupos
  ['grupos', 'quintal', 'Agua con gas para quien no bebe', '_ q-sparkling-water @naobebe'],
  ['grupos', 'quintal', 'Vino tinto para los que toman alcohol y té helado para los demás', '_ q-red-wine @bebe; _ q-hibiscus-tea @naobebe'],
  ['grupos', 'quintal', 'Una IPA para Ruan y long neck para el resto', '1 q-ipa @ruan; _ q-long-neck @mesa !ruan'],
  ['grupos', 'kanpai', 'Sake para quienes beben y té verde para quienes no beben', '_ kp-sake @bebe; _ kp-green-tea @naobebe'],

  // exceções
  ['exceções', 'quintal', 'Gambas para todos menos Ayumi', '_ q-garlic-shrimp @mesa !ayumi'],
  ['exceções', 'quintal', 'Yuca frita para todo el mundo, excepto Igor y Helena', '_ q-cassava @mesa !igor,helena'],
  ['exceções', 'quintal', 'Guacamole para la mesa, pero no para João', '_ q-guacamole @mesa !joao'],
  ['exceções', 'quintal', 'Torreznos para la mesa, Samir no', '_ q-pork-crackling @mesa !samir'],
  ['exceções', 'quintal', 'Buñuelos de bacalao para todos, sin contar a Ayumi', '_ q-cod-fritters @mesa !ayumi'],

  // tirar e trocar
  ['mudanças', 'quintal', 'Quita los torreznos', '- q-pork-crackling'],
  ['mudanças', 'quintal', 'Cambia las gambas por pollo frito', '- q-garlic-shrimp; _ q-fried-chicken @-'],
  ['mudanças', 'quintal', 'Ya no quiero el brownie', '- q-brownie'],
  ['mudanças', 'quintal', 'En vez de la cola, un guaraná zero', '- q-cola; 1 q-guarana-zero @-'],

  // digitação e fala
  ['digitação', 'quintal', 'gambas al ajiyo para la meza', '_ q-garlic-shrimp @mesa'],
  ['digitação', 'quintal', 'dos servezas para wesly', '2 q-long-neck @wesley'],
  ['fala', 'quintal', 'Oye, ponme una caipirinha y, bueno, unas patatas para la mesa', '1 q-caipirinha @mesa; _ q-potatoes @mesa'],
  ['fala', 'quintal', 'Hola, buenas noches, ¿nos traes dos lasañas a la boloñesa, por favor?', '2 q-lasagna @-'],

  // fora do cardápio
  ['fora do cardápio', 'quintal', 'Una paella para la mesa', '?? paella'],
  ['fora do cardápio', 'quintal', 'Gambas para la mesa y una tortilla de patatas', '_ q-garlic-shrimp @mesa; ?? tortilla'],
  ['fora do cardápio', 'quintal', 'Una cola para Carlos', '1 q-cola @-; ?? carlos'],
]
