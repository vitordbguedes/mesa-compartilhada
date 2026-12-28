import type { Venue } from '@mesa/core'
import { fold, tokenize, type Token } from './text.ts'

/**
 * Espanhol e português têm a mesma ordem de frase. Então o espanhol não ganha uma gramática: as
 * palavras de função viram as do português antes da leitura, e quem lê é o mesmo código.
 *
 * Isso só pode acontecer depois de saber o idioma, porque a mesma palavra muda de sentido: "no" é
 * "não" em espanhol e "em + o" em português, "dos" é "dois" ou "de + os", "once" é 11.
 */
const pairs = (s: string) =>
  Object.fromEntries(
    s
      .trim()
      .split(/\s+/)
      .map((x) => x.split(':') as [string, string]),
  )

const TO_PORTUGUESE: Record<string, string> = pairs(`
  y:e el:o la:a los:os las:as al:ao del:do lo:o en:em con:com sin:sem no:nao pa:para pero:mas mas:mais
  un:um uno:um una:uma unos:uns unas:umas dos:dois cuatro:quatro siete:sete ocho:oito nueve:nove diez:dez once:onze doce:doze quince:quinze veinte:vinte
  docena:duzia media:meia medio:meio cada:cada persona:pessoa personas:pessoas cabeza:cabeca
  quien:quem quienes:quem beben:bebem toman:tomam tome:toma
  quiero:quero queremos:quero quisiera:quero quisieramos:quero querria:quero querriamos:quero gustaria:gostaria quiere:quer quieren:querem quieres:quer pide:pede piden:pedem va:vai van:vao
  pon:poe ponme:poe ponnos:poe pones:poe ponga:poe trae:traz traiga:traz traenos:traz traeme:traz traes:traz anade:adiciona agrega:adiciona
  quita:tira quitar:tira quite:tira saca:tira elimina:tira borra:tira anula:cancela quitando:tirando
  cambia:troca cambiar:troca cambie:troca cambiame:troca cambianos:troca sustituye:troca reemplaza:troca lugar:vez
  excepto:exceto salvo:exceto compartir:compartilhar picar:dividir centro:mesa grupo:grupo chicos:galera chicas:galera amigos:galera demas:demais otro:outro otra:outra otros:outros otras:outras
  mi:mim ella:ela ellos:eles ellas:elas yo:eu
  hola:ola oye:oi buenas:boa buenos:bom noches:noite dias:dia tardes:tarde bueno:bom buena:boa pues:entao vale:ok gracias:obrigado porfa:favor tambien:tambem ya:ja ahora:agora luego:depois bien:bem si:se
  puede:pode puedes:pode podria:pode podrias:pode podemos:pode tomar:tomar haz:faz es:e son:e te:voce tes:chas nos:nos le:ele les:eles sus:seus su:seu camarero:moco camarera:moca
  plato:prato platos:pratos racion:porcao raciones:porcoes botella:garrafa botellas:garrafas vaso:copo vasos:copos copa:copo copas:copos hay:tem que:que
`)

/** Aqui o acento muda a palavra. */
const ACCENTED: Record<string, string> = { él: 'ele', té: 'cha', tés: 'chas', mí: 'mim', sí: 'sim' }

/** O mesmo prato, de um lado e do outro do Atlântico. */
const SAME_DISH: Record<string, string> = pairs(`
  jugo:zumo jugos:zumos papa:patata papas:patatas camaron:gamba camarones:gambas langostinos:gambas hamburguesa:burger hamburguesas:burgers
  gaseosa:refresco gaseosas:refrescos chela:cerveza chelas:cervezas birra:cerveza birras:cervezas espaguettis:espaguetis
`)

export function toPortuguese(tokens: Token[]): Token[] {
  return tokens.map((t) => {
    if (t.sep) return t
    const norm = ACCENTED[t.raw.toLowerCase()] ?? SAME_DISH[t.norm] ?? TO_PORTUGUESE[t.norm]
    return norm ? { ...t, norm } : t
  })
}

/** Palavras que só aparecem em um dos idiomas. "para", "menos", "mesa" e "todos" não dizem nada. */
const SPANISH = new Set(
  'y el la los las con sin una uno unas unos un del al en quien quienes cuatro siete ocho nueve diez docena pero quiero queremos quisiera quisieramos quiere quieren pon ponme ponnos pones trae traes traenos traeme traiga quita quitar cambia excepto hola buenas buenos gracias oye beben toman alcohol persona compartir picar jugo papas camarones hamburguesa ya otro otra demas ella ellos bien'.split(' '),
)
const OTHER = new Set(
  'e o os com sem quem um uma umas uns dois duas quatro pra pro pras pros do da ao nao tira tirar troca trocar coloca bota manda me ve quero quer pessoa bebem tomam dividir galera gente pessoal alem exceto the for of and with without who two three four one everyone each table drink except swap cancel i a an to have get please want'.split(' '),
)
/** "lá" em português não é "la" em espanhol. Em palavra comprida o acento não muda nada. */
const plain = (t: Token) => t.norm.length > 3 || t.raw.toLowerCase() === t.norm

const vocabulary = (venue: Venue) => {
  const es = new Set<string>()
  const other = new Set<string>()
  const put = (to: Set<string>, text: string) => {
    for (const t of tokenize(text)) if (!t.sep && t.norm.length > 3) to.add(t.norm)
  }
  for (const i of venue.items) {
    for (const s of [i.name.es, ...(i.aka?.es ?? [])]) put(es, s)
    for (const s of [i.name.pt, i.name.en, ...(i.aka?.pt ?? []), ...(i.aka?.en ?? [])]) put(other, s)
  }
  return { es: new Set([...es].filter((w) => !other.has(w))), other: new Set([...other].filter((w) => !es.has(w))) }
}
const cache = new WeakMap<Venue, ReturnType<typeof vocabulary>>()

/** A frase está em espanhol? No empate vale o idioma da tela. */
export function isSpanish(text: string, tokens: readonly Token[], venue: Venue, screen?: string): boolean {
  let words = cache.get(venue)
  if (!words) cache.set(venue, (words = vocabulary(venue)))
  let score = /[¿¡ñ]/i.test(text) ? 2 : 0
  tokens.forEach((t, i) => {
    if (t.sep) return
    const w = fold(t.norm)
    if (words.es.has(w) || t.raw.toLowerCase() in ACCENTED || (SPANISH.has(w) && plain(t))) score++
    else if (words.other.has(w) || OTHER.has(w)) score--
    // "Dos aguas": em português ninguém começa uma frase com "de + os"
    else if (w === 'dos' && (i === 0 || tokens[i - 1]?.sep)) score++
  })
  return score > 0 || (score === 0 && screen === 'es')
}
