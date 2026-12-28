import { soundsOf, stems } from './text.ts'

/** As palavras que não são prato nem nome. É aqui que se ensina uma expressão nova ao interpretador. */

export const NUMBERS: Record<string, number> = {
  um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, quinze: 15, vinte: 20,
  one: 1, an: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
}
const words = (s: string) => new Set(s.split(' '))
export const TO = words('pra pro pras pros para p for to')
export const DET = words('o a os as the todo toda')
export const AND = words('e and ou')
export const TABLE = words('mesa galera turma todos todas gente geral pessoal grupo dividir compartilhar table everyone everybody all us group share nos')
export const EXCEPT = words('menos exceto fora tirando except')
export const REMOVE = words('tira tirar tire cancela cancelar remove remover retira retirar corta cancel drop')
export const ADD = words('coloca colocar bota botar poe adiciona adicionar manda mandar traz trazer inclui add bring put get')
export const SWAP = words('troca trocar substitui swap replace')
export const WANTS = words('quer querem vai vao pede pedem toma tomam prefere wants want gets')
export const DRINK = words('bebe bebem beber bebi bebendo toma tomam drink drinks drinking drinker drinkers')
export const NOT = words('nao not dont doesnt n')

/** Palavras de conversa. O que não está aqui, não é item, nome nem número vira "não achei". */
export const CHAT = words(
  [
    'eu ola quero queria querer quer gostaria vou vai vamos ver ve me mim voce voces a o os as um uma uns umas de da do das dos e ou em no na nos nas com por pra pro pras pros para p que se ja so mais tambem',
    'favor gentileza obrigado obrigada valeu ta tah bom boa bem certo beleza ne ai entao assim faz faze acho dar da oi ola opa ei hey bom dia tarde noite tudo gente galera pessoal moco moca garcom amigo deixa hum ah oh eh ahn ele ela eles elas pode poderia ser isso esse essa este esta aqui la pedir pede pedido porcao porcoes unidade unidades prato pratos copo copos lata latas garrafa garrafas jarra jarras vez agora depois primeiro pega pegar manda mandar traz trazer coloca bota poe inclui adiciona tem ter ha gostoso legal meu minha nosso nossa toda todo todos',
    'i we you will would like have has can could get please thanks thank hi hello the a an of and or for to with some also too want wants order orders us me my our is are it that this those who people do does ok okay yes no lets let bring add put plate plates bottle bottles glass glasses can cans pitcher portion portions each go going any more another then well so just maybe portuguese good morning evening how',
    'bebe bebem beber tomar toma tomam alcool alcohol drink drinks sem without gelada gelado frio fria cold',
  ].join(' '),
)

/**
 * Comidas e bebidas que existem. Palavra que existe não é erro de digitação: sem esta lista, quem
 * pede "suco de cereja" recebe cerveja e quem pede "coxinha" recebe uma coquinha.
 */
const FOOD = words(
  [
    'coxinha cereja feijoada pipoca polenta risoto ravioli estrogonofe strogonoff parmegiana panqueca tapioca crepe omelete sanduiche misto bauru pizza esfiha kibe pastel empada quiche torta bolo pudim mousse sorvete acai manga morango melancia melao uva pera maca banana kiwi ameixa pessego caju acerola graviola cupuacu goiaba maracuja limao laranja tangerina abacaxi abacate coco framboesa mirtilo amora figo tamara damasco',
    'salmao atum tilapia bacalhau sardinha merluza pescada lula polvo mexilhao ostra lagosta siri caranguejo camarao frango peru pato cordeiro carneiro cabrito porco bacon linguica calabresa presunto mortadela salame arroz feijao farofa vinagrete macarrao espaguete talharim nhoque lasanha canelone cerveja chope vinho espumante caipirinha caipiroska vodka whisky tequila cachaca licor vermute mojito margarita negroni agua suco refrigerante cha cafe leite energetico queijo carne batata mandioca salada cogumelo cebola tomate',
    'taco burrito quesadilla nacho guacamole soup steak chicken beef pork lamb turkey duck fish salmon tuna cod shrimp prawn crab lobster squid octopus mussel oyster cherry berry strawberry blueberry peach plum grape apple pear fries potato rice beans noodles pasta bread cheese ham sausage egg wine beer cider coffee tea juice soda water milk salad mushroom onion',
    'caldo sopa bobo escondidinho croquete espetinho churrasco paella tortilla croqueta empanada empanadilla jamon chorizo morcilla bocadillo bistec ternera cerdo cordero pavo conejo atun bacalao sardina merluza calamar pulpo sepia mejillon ostra cangrejo gamba langostino pollo frijol garbanzo lenteja fideo queso huevo cebolla lechuga aguacate patata yuca seta champinon fresa frambuesa cereza melocoton manzana naranja limon pina maracuya sandia platano helado flan tarta cerveza vino sidra vodka zumo refresco batido',
  ].join(' '),
)
export const isFood = (w: string) => stems(w).some((x) => FOOD.has(x))

/** Palavras de função que também chegam com erro de digitação: "meza", "bebi", "menus". */
const FUNCTION = ['mesa', 'galera', 'todos', 'turma', 'quem', 'bebe', 'menos', 'exceto', 'cancela', 'troca', 'table', 'everyone', 'except']
const BY_SOUND = new Map(FUNCTION.flatMap((w) => soundsOf(w).map((x) => [x, w] as const)))
/** Palavra de função: só vira item do cardápio se for idêntica. Sem isso, "table" lia "tabule". */
export const known = (w: string) => CHAT.has(w) || TABLE.has(w) || EXCEPT.has(w) || REMOVE.has(w) || SWAP.has(w) || DRINK.has(w) || NOT.has(w)
export const repair = (w: string) => (known(w) ? w : (soundsOf(w).map((x) => BY_SOUND.get(x)).find(Boolean) ?? w))
