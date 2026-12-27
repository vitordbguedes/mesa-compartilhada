import type { Case } from './formato.ts'

/**
 * Conjunto reservado. Escrito antes do interpretador e fora do ajuste: a primeira rodada neste
 * arquivo é o número publicado. As frases foram escritas para o teste. Não vieram de usuários.
 */
export const HELD_OUT: Case[] = [
  // simples
  ['simples', 'quintal', 'Um camarão ao alho e óleo pra mesa', '1 q-garlic-shrimp @mesa'],
  ['simples', 'quintal', 'Quero picanha na chapa para todo mundo', '_ q-picanha @mesa'],
  ['simples', 'quintal', 'Traz a salada da horta e o guacamole', '_ q-salad @-; _ q-guacamole @-'],
  ['simples', 'quintal', 'Pode ser uma lasanha de abobrinha pra galera', '1 q-veg-lasagna @mesa'],
  ['simples', 'brasa', 'Batata frita e anéis de cebola pra mesa toda', '_ b-fries @mesa; _ b-onion-rings @mesa'],
  ['simples', 'forno9', 'Uma pizza margherita e uma calabresa pra todos', '1 f-margherita @mesa; 1 f-calabresa @mesa'],
  ['simples', 'kanpai', 'Edamame e shimeji pra gente dividir', '_ kp-edamame @mesa; _ kp-shimeji @mesa'],
  ['simples', 'quintal', 'Uma torre de chope', '1 q-tower @-'],
  ['simples', 'quintal', 'Pra mesa: mandioca frita, torresmo e dadinho de tapioca', '_ q-cassava @mesa; _ q-pork-crackling @mesa; _ q-tapioca @mesa'],
  ['simples', 'libano', 'Homus, falafel e esfiha de queijo para a turma', '_ l-hummus @mesa; _ l-falafel @mesa; _ l-cheese-esfiha @mesa'],

  // quantidade
  ['quantidade', 'quintal', 'Dois baldes de cerveja pra quem bebe', '2 q-bucket @bebe'],
  ['quantidade', 'quintal', 'Meia dúzia de long neck pra quem bebe e três guaranás', '6 q-long-neck @bebe; 3 q-guarana @-'],
  ['quantidade', 'quintal', '4 águas com gás', '4 q-sparkling-water @-'],
  ['quantidade', 'quintal', 'Manda 2x mandioca frita e 1x picanha pra mesa', '2 q-cassava @mesa; 1 q-picanha @mesa'],
  ['quantidade', 'forno9', 'Três pizzas portuguesas e duas de frango pra galera', '3 f-portuguesa @mesa; 2 f-chicken @mesa'],
  ['quantidade', 'quintal', 'Uma cola pra cada um', 'cada q-cola @mesa'],
  ['quantidade', 'quintal', 'Uma água por pessoa, por favor', 'cada q-water @mesa'],
  ['quantidade', 'brasa', 'Quatro smash duplo e dois burgers vegano no alface', '4 b-smash @-; 2 b-vegan @-'],
  ['quantidade', 'quintal', 'Mais uma torre de chope pra quem bebe', '1 q-tower @bebe'],
  ['quantidade', 'kanpai', 'Dez chopes pra quem bebe', '10 kp-draft @bebe'],

  // pessoas
  ['pessoas', 'quintal', 'Uma cerveja 0,0% pro Wesley', '1 q-zero-beer @wesley'],
  ['pessoas', 'quintal', 'Vinho tinto pra Thaís e uma cola zero pra Marina', '_ q-red-wine @thais; 1 q-cola-zero @marina'],
  ['pessoas', 'quintal', 'Um gin tônica para o Ruan, um suco de laranja para a Bianca e outro para a Larissa', '1 q-gin @ruan; 1 q-orange-juice @bianca; 1 q-orange-juice @larissa'],
  ['pessoas', 'quintal', 'Pra Helena, o burger de grão-de-bico', '_ q-chickpea-burger @helena'],
  ['pessoas', 'quintal', 'Frango grelhado pro Igor e pra Ayumi', '_ q-chicken-veg @igor,ayumi'],
  ['pessoas', 'quintal', 'Quero um whisky pra mim', '1 q-whisky @eu'],
  ['pessoas', 'quintal', 'João e Samir vão de nhoque', '_ q-gnocchi @joao,samir'],
  ['pessoas', 'forno9', 'A Mel quer salada de folhas e o Omar quer pizza vegana', '_ f-leaves @mel; _ f-vegan @omar'],
  ['pessoas', 'quintal', 'Dois mocktails de maracujá, um pra Bianca e um pro Samir', '2 q-mocktail @bianca,samir'],
  ['pessoas', 'brasa', 'Smash pro Ruan, burger de cogumelos pra Marina e milkshake pra mim', '_ b-smash @ruan; _ b-mushroom @marina; _ b-shake @eu'],

  // grupos
  ['grupos', 'quintal', 'Balde de cerveja pra quem bebe e suco de abacaxi pra quem não bebe', '_ q-bucket @bebe; _ q-pineapple-juice @naobebe'],
  ['grupos', 'quintal', 'Caipirinha para os que bebem', '_ q-caipirinha @bebe'],
  ['grupos', 'quintal', 'Uma água com gás pra cada um que não bebe', 'cada q-sparkling-water @naobebe'],
  ['grupos', 'quintal', 'Vinho branco pra Thaís, cerveja pro resto que bebe', '_ q-white-wine @thais; _ q-long-neck @bebe !thais'],
  ['grupos', 'quintal', 'Smash pro Ruan e batata rústica pros outros', '_ q-smash @ruan; _ q-potatoes @mesa !ruan'],
  ['grupos', 'kanpai', 'Saquê pra quem toma álcool e chá verde pros demais', '_ kp-sake @bebe; _ kp-green-tea @naobebe'],
  ['grupos', 'quintal', 'Espumante pra quem for beber', '_ q-sparkling @bebe'],
  ['grupos', 'mare', 'Moqueca pra mesa e cerveja sem álcool pra quem não vai beber', '_ m-moqueca @mesa; _ m-zero-beer @naobebe'],

  // exceções
  ['exceções', 'quintal', 'Camarão pra todo mundo menos a Ayumi', '_ q-garlic-shrimp @mesa !ayumi'],
  ['exceções', 'quintal', 'Tábua do Quintal pra mesa, exceto Helena e Samir', '_ q-board @mesa !helena,samir'],
  ['exceções', 'quintal', 'Balde pra quem bebe, fora o João', '_ q-bucket @bebe !joao'],
  ['exceções', 'quintal', 'Guacamole pra galera, mas não pro João', '_ q-guacamole @mesa !joao'],
  ['exceções', 'quintal', 'Bolinho de bacalhau pra mesa, sem contar o Igor e a Ayumi', '_ q-cod-fritters @mesa !igor,ayumi'],
  ['exceções', 'forno9', 'Pizza de calabresa pra todos menos o Omar e o Téo', '_ f-calabresa @mesa !omar,teo'],
  ['exceções', 'quintal', 'Todo mundo menos a Marina quer dadinho', '_ q-tapioca @mesa !marina'],
  ['exceções', 'libano', 'Mezze pra todo mundo, tirando a Mel', '_ l-mezze @mesa !mel'],

  // tirar e trocar
  ['mudanças', 'quintal', 'Tira o torresmo', '- q-pork-crackling'],
  ['mudanças', 'quintal', 'Cancela a IPA e bota uma torre de chope', '- q-ipa; 1 q-tower @-'],
  ['mudanças', 'quintal', 'Troca a cola por guaraná zero', '- q-cola; _ q-guarana-zero @-'],
  ['mudanças', 'quintal', 'Não quero mais o brownie', '- q-brownie'],
  ['mudanças', 'quintal', 'Remove a picanha e coloca frango a passarinho pra mesa', '- q-picanha; _ q-fried-chicken @mesa'],
  ['mudanças', 'quintal', 'Em vez de lasanha à bolonhesa, a de abobrinha', '- q-lasagna; _ q-veg-lasagna @-'],
  ['mudanças', 'brasa', 'Pode tirar os anéis de cebola', '- b-onion-rings'],

  // digitação e fala
  ['digitação', 'quintal', 'camarao ao alio pra mesa', '_ q-garlic-shrimp @mesa'],
  ['digitação', 'quintal', '2 baude de cerveja pra quem bebe', '2 q-bucket @bebe'],
  ['digitação', 'quintal', 'uma coca zero pro weslley', '1 q-cola-zero @wesley'],
  ['digitação', 'quintal', 'guacamoli e mandioca frita p mesa', '_ q-guacamole @mesa; _ q-cassava @mesa'],
  ['digitação', 'brasa', 'hamburguer de frango crocante pra larisa', '_ b-chicken @larissa'],
  ['digitação', 'quintal', 'agua c gas pro igor', '_ q-sparkling-water @igor'],
  ['digitação', 'kanpai', 'giosa de porco e iakitori pra galera', '_ kp-pork-gyoza @mesa; _ kp-yakitori @mesa'],
  ['fala', 'quintal', 'Ó, faz assim, vê um camarão pra mesa, tá, e aí uma long neck pro Ruan', '1 q-garlic-shrimp @mesa; 1 q-long-neck @ruan'],
  ['fala', 'quintal', 'Gente, vou pedir uma mandioca, beleza? E pra mim uma caipirinha', '1 q-cassava @-; 1 q-caipirinha @eu'],
  ['fala', 'quintal', 'É, então, acho que uma picanha dá, né, e umas batatas rústicas pra mesa', '1 q-picanha @mesa; _ q-potatoes @mesa'],
  ['fala', 'quintal', 'Moço, por gentileza, me vê duas porções de frango a passarinho', '2 q-fried-chicken @-'],
  ['fala', 'quintal', 'Hum deixa eu ver, um nhoque pro Samir e, ah, uma água sem gás pra ele também', '1 q-gnocchi @samir; 1 q-water @samir'],

  // fora do cardápio
  ['fora do cardápio', 'quintal', 'Uma porção de coxinha pra mesa', '?? coxinha'],
  ['fora do cardápio', 'quintal', 'Camarão pra mesa e uma pizza de calabresa', '_ q-garlic-shrimp @mesa; ?? pizza'],
  ['fora do cardápio', 'quintal', 'Uma cola pro Carlos', '1 q-cola @-; ?? carlos'],
  ['fora do cardápio', 'horta', 'Picanha pra todo mundo', '?? picanha'],
  ['fora do cardápio', 'quintal', 'Bom dia, tudo bem?', ''],

  // inglês
  ['inglês', 'quintal', 'Garlic shrimp for the table', '_ q-garlic-shrimp @mesa'],
  ['inglês', 'quintal', 'Two beer buckets for everyone who drinks', '2 q-bucket @bebe'],
  ['inglês', 'quintal', 'A 0.0% beer for Wesley and sparkling water for Bianca', '1 q-zero-beer @wesley; _ q-sparkling-water @bianca'],
  ['inglês', 'quintal', 'Fried cassava for everyone except Igor', '_ q-cassava @mesa !igor'],
  ['inglês', 'quintal', 'I will have a caipirinha', '1 q-caipirinha @eu'],
  ['inglês', 'forno9', 'Three margherita pizzas and one vegan pizza for the group', '3 f-margherita @mesa; 1 f-vegan @mesa'],
  ['inglês', 'quintal', 'Remove the pork crackling', '- q-pork-crackling'],
  ['inglês', 'quintal', 'Orange juice for those who do not drink', '_ q-orange-juice @naobebe'],
  ['inglês', 'quintal', 'Can we get the mixed grill for the table, but not for Helena', '_ q-board @mesa !helena'],
  ['inglês', 'brasa', 'Fries to share and a double smash for Ruan', '_ b-fries @mesa; 1 b-smash @ruan'],
  ['inglês', 'quintal', 'One coke each', 'cada q-cola @mesa'],
  ['inglês', 'quintal', 'Swap the picanha for grilled chicken', '- q-picanha; _ q-chicken-veg @-'],
]
