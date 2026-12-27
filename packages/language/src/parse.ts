import type { Person, Venue } from '@mesa/core'
import type { Audience, Intent, Interpretation, Span, Unresolved } from './contract.ts'
import { buildLexicon, findItems, findPerson, type Lexicon } from './lexicon.ts'
import { similar, sound, tokenize, type Token } from './text.ts'

/**
 * Interpretador local de pedidos em português e inglês.
 *
 * Não é um modelo. Acha os itens do cardápio na frase, depois lê o que sobra: quantidade, destino,
 * exceção, troca. O que sobra sem explicação vira "não achei", para o app perguntar em vez de
 * inventar. Roda no navegador, sem rede e sem chave.
 */

type Sym =
  | { t: 'item'; id: string; span: Span }
  | { t: 'name'; id: string; span: Span; i: number }
  | { t: 'num'; n: number; span: Span; article: boolean }
  | { t: 'sep'; strong: boolean; span: Span }
  | { t: 'word'; w: string; raw: string; span: Span }

const NUMBERS: Record<string, number> = {
  um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, quinze: 15, vinte: 20,
  one: 1, an: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
}
const words = (s: string) => new Set(s.split(' '))
const TO = words('pra pro pras pros para p for to')
const DET = words('o a os as the todo toda')
const AND = words('e and ou')
const TABLE = words('mesa galera turma todos todas gente geral pessoal grupo dividir compartilhar table everyone everybody all us group share nos')
const EXCEPT = words('menos exceto fora tirando except')
const REMOVE = words('tira tirar tire cancela cancelar remove remover retira retirar corta cancel drop')
const ADD = words('coloca colocar bota botar poe adiciona adicionar manda mandar traz trazer inclui add bring put get')
const SWAP = words('troca trocar substitui swap replace')
const WANTS = words('quer querem vai vao pede pedem toma tomam prefere wants want gets')
const DRINK = words('bebe bebem beber bebi bebendo toma tomam drink drinks drinking drinker drinkers')
const NOT = words('nao not dont doesnt n')

/** Palavras de conversa. O que não está aqui, não é item, nome nem número vira "não achei". */
const CHAT = words(
  [
    'eu quero queria querer quer gostaria vou vai vamos ver ve me mim voce voces a o os as um uma uns umas de da do das dos e ou em no na nos nas com por pra pro pras pros para p que se ja so mais tambem',
    'favor gentileza obrigado obrigada valeu ta tah bom boa bem certo beleza ne ai entao assim faz faze acho dar da oi ola opa ei hey bom dia tarde noite tudo gente galera pessoal moco moca garcom amigo deixa hum ah oh eh ahn ele ela eles elas pode poderia ser isso esse essa este esta aqui la pedir pede pedido porcao porcoes unidade unidades prato pratos copo copos lata latas garrafa garrafas jarra jarras vez agora depois primeiro pega pegar manda mandar traz trazer coloca bota poe inclui adiciona tem ter ha gostoso legal meu minha nosso nossa toda todo todos',
    'i we you will would like have has can could get please thanks thank hi hello the a an of and or for to with some also too want wants order orders us me my our is are it that this those who people do does ok okay yes no lets let bring add put plate plates bottle bottles glass glasses can cans pitcher portion portions each go going any more another then well so just maybe portuguese good morning evening how',
    'bebe bebem beber tomar toma tomam alcool alcohol drink drinks sem without gelada gelado frio fria cold',
  ].join(' '),
)

/** Palavras de função que também chegam com erro de digitação: "meza", "bebi", "menus". */
const FUNCTION = ['mesa', 'galera', 'todos', 'turma', 'quem', 'bebe', 'menos', 'exceto', 'cancela', 'troca', 'table', 'everyone', 'except']
const BY_SOUND = new Map(FUNCTION.map((w) => [sound(w), w]))
const known = (w: string) => CHAT.has(w) || TABLE.has(w) || EXCEPT.has(w) || REMOVE.has(w) || SWAP.has(w) || DRINK.has(w) || NOT.has(w)
const repair = (w: string) => (known(w) ? w : (BY_SOUND.get(sound(w)) ?? w))

const audience = (kind: Audience['kind'], people: string[] = [], except: string[] = []): Audience => ({ kind, people, except })
const isWord = (s: Sym | undefined, set: Set<string>): boolean => s?.t === 'word' && set.has(s.w)
const is = (s: Sym | undefined, ...xs: string[]): boolean => s?.t === 'word' && xs.includes(s.w)

const cache = new WeakMap<Venue, Lexicon>()

export function interpret(text: string, venue: Venue, people: readonly Pick<Person, 'id' | 'name'>[]): Interpretation {
  let lex = cache.get(venue)
  if (!lex) cache.set(venue, (lex = buildLexicon(venue)))
  const tokens = tokenize(text)
  const { syms, unresolved } = classify(tokens, lex, people)
  return { source: 'local', ...read(syms, unresolved) }
}

/** Primeira passada: cada token vira item, nome, número, pausa ou palavra. */
function classify(tokens: Token[], lex: Lexicon, people: readonly Pick<Person, 'id' | 'name'>[]) {
  const taken = tokens.map(() => false)
  const names = tokens.map((t, i) => {
    if (t.sep || t.norm.length < 3 || CHAT.has(t.norm)) return null
    const id = findPerson(people, t)
    if (!id) return null
    // "Mel" e "mel", "Marina" e "marinada": nome aproximado só vale depois de preposição ou artigo
    const exact = people.some((p) => similar(tokenize(p.name)[0]?.norm ?? '', t.norm) >= 0.98)
    const before = tokens[i - 1]?.norm ?? ''
    return exact || TO.has(before) || DET.has(before) ? id : null
  })
  names.forEach((id, i) => {
    if (id) taken[i] = true
  })
  const items = findItems(lex, tokens, taken)
  for (const m of items) for (let i = m.from; i < m.to; i++) taken[i] = true

  // elipse: "duas pizzas de camarão e uma vegana"
  const heads: { at: number; head: string }[] = items.map((m) => ({ at: m.from, head: m.head }))
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i] as Token
    if (taken[i] || t.sep || CHAT.has(t.norm) || TABLE.has(t.norm) || NUMBERS[t.norm] !== undefined || /^\d+$/.test(t.norm)) continue
    const head = heads.findLast((h) => h.at < i)?.head
    if (!head) continue
    const only = taken.map((x, k) => x || k < i)
    const m = findItems(lex, tokens, only, [head]).find((x) => x.from === i)
    if (!m) continue
    items.push(m)
    for (let k = m.from; k < m.to; k++) taken[k] = true
  }
  items.sort((a, b) => a.from - b.from)

  const syms: Sym[] = []
  const unresolved: Unresolved[] = []
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i] as Token
    const m = items.find((x) => x.from === i)
    if (m) {
      syms.push({ t: 'item', id: m.item, span: [t.span[0], (tokens[m.to - 1] as Token).span[1]] })
      i = m.to - 1
      continue
    }
    const person = names[i]
    if (person) syms.push({ t: 'name', id: person, span: t.span, i })
    else if (t.sep) syms.push({ t: 'sep', strong: /[.;!?\n]/.test(t.raw), span: t.span })
    else if (/^\d+$/.test(t.norm)) syms.push({ t: 'num', n: Number(t.norm), span: t.span, article: false })
    else if (NUMBERS[t.norm] !== undefined) syms.push({ t: 'num', n: NUMBERS[t.norm] as number, span: t.span, article: NUMBERS[t.norm] === 1 })
    else syms.push({ t: 'word', w: repair(t.norm), raw: t.raw, span: t.span })
  }
  return { syms, unresolved }
}

/** Segunda passada: junta quantidade, item e destino. */
function read(syms: Sym[], unresolved: Unresolved[]): Pick<Interpretation, 'intents' | 'unresolved'> {
  const intents: Intent[] = []
  /** itens que ainda não têm destino */
  let open: Intent[] = []
  /** destino dito antes do item: "pra mesa: ..." */
  let lead: Audience | null = null
  let last: Audience | null = null
  let lastPeople: string[] = []
  let qty: number | null = null
  let op: Intent['op'] = 'add'
  let swap: { from: string | null } | null = null
  /** houve vírgula desde o item anterior */
  let comma = false
  const breaks = new Set<Intent>()

  const give = (a: Audience, span: Span, each = false) => {
    // nome próprio pega só os itens colados por "e"; "pra mesa" pega tudo o que estava em aberto
    let target = open
    if (a.kind !== 'table' && open.length > 1) {
      const from = open.findLastIndex((x) => breaks.has(x))
      if (from > 0) target = open.slice(from)
    }
    for (const x of target) {
      x.audience = { ...a, people: [...a.people], except: [...a.except] }
      x.each ||= each
      x.spans.push(span)
    }
    open = open.filter((x) => !target.includes(x))
    last = target[0]?.audience ?? a
    if (!target.length) lead = a
    if (a.kind === 'people') lastPeople = a.people
  }
  const named = () => [...new Set(intents.flatMap((x) => (x.audience.kind === 'people' ? x.audience.people : [])))]

  for (let i = 0; i < syms.length; ) {
    const s = syms[i] as Sym
    const next = syms[i + 1]

    // ---- troca ----
    if (isWord(s, SWAP)) {
      swap = { from: null }
      op = 'remove'
      i++
      continue
    }
    if ((is(s, 'em') && is(next, 'vez')) || (is(s, 'instead') && is(next, 'of'))) {
      swap = { from: null }
      op = 'remove'
      i += 2
      continue
    }
    if (swap?.from && (is(s, 'por', 'pelo', 'pela', 'for', 'with') || s.t === 'sep') && !(s.t === 'sep' && s.strong)) {
      op = 'add'
      i++
      continue
    }

    // ---- tirar e pôr ----
    if (isWord(s, REMOVE)) {
      op = 'remove'
      i++
      continue
    }
    if (is(s, 'nao', 'no') && syms.slice(i, i + 4).some((x) => is(x, 'mais', 'more', 'longer'))) {
      op = 'remove'
      i++
      continue
    }
    if (is(s, 'sem', 'without') && syms.slice(i + 1, i + 3).some((x) => x.t === 'item')) {
      op = 'remove'
      i++
      continue
    }
    if (isWord(s, ADD)) {
      op = 'add'
      i++
      continue
    }

    // ---- exceção ----
    const ex = readExcept(syms, i)
    if (ex) {
      const target = open.length ? open : intents.filter((x) => x.audience === last)
      if (open.length) {
        for (const x of open) {
          x.audience = audience('table', [], [...ex.ids])
          x.spans.push(ex.span)
        }
        last = open[0]?.audience ?? null
        open = []
      } else if (target.length) for (const x of target) {
        x.audience.except.push(...ex.ids)
        x.spans.push(ex.span)
      }
      else if (lead) (lead as Audience).except.push(...ex.ids)
      i = ex.to
      continue
    }

    // ---- destino ----
    const who = readAudience(syms, i, { named, last: () => last, lastPeople: () => lastPeople })
    if (who) {
      if (who.unknown) unresolved.push(who.unknown)
      else if (who.append && intents.length) {
        // "dois mocktails, um pra Bianca e um pro Samir"
        const x = intents.at(-1) as Intent
        if (x.audience.kind === 'people') x.audience.people.push(...who.audience.people)
        else x.audience = who.audience
        x.spans.push(who.span)
        open = open.filter((o) => o !== x)
        last = x.audience
        lastPeople = who.audience.people
      } else give(who.audience, who.span, who.each)
      qty = null
      i = who.to
      continue
    }

    // ---- quantidade ----
    if (s.t === 'num') {
      if (is(next, 'duzia', 'dozen')) {
        qty = s.n * 12
        i += 2
      } else {
        qty = s.n
        i += is(next, 'x') ? 2 : 1
      }
      continue
    }
    if (is(s, 'meia', 'half') && is(syms[i + (is(next, 'a') ? 2 : 1)], 'duzia', 'dozen')) {
      qty = 6
      i += is(next, 'a') ? 3 : 2
      continue
    }
    if (is(s, 'outro', 'outra', 'another') && intents.length && next?.t !== 'item') {
      const prev = intents.at(-1) as Intent
      const copy: Intent = { ...prev, qty: 1, audience: audience('unclear'), spans: [s.span] }
      intents.push(copy)
      open = [copy]
      i++
      continue
    }
    if (is(s, 'a') && next?.t === 'item' && /^[a-z]/i.test((s as { raw: string }).raw) && qty === null && englishArticle(syms, i)) {
      qty = 1
      i++
      continue
    }

    // ---- item ----
    if (s.t === 'item') {
      const x: Intent = { op, item: s.id, qty: op === 'remove' ? null : qty, each: false, audience: audience('unclear'), spans: [s.span] }
      intents.push(x)
      if (op === 'remove') {
        if (swap) swap.from = s.id
      } else {
        if (swap?.from) x.replaces = swap.from
        swap = null
        if (comma) breaks.add(x)
        if (lead) {
          x.audience = { ...(lead as Audience), people: [...(lead as Audience).people], except: [...(lead as Audience).except] }
          last = x.audience
        } else open.push(x)
      }
      qty = null
      comma = false
      i++
      continue
    }

    // ---- pausa ----
    if (s.t === 'sep') {
      comma = true
      if (s.strong) {
        // frase nova: o que ficou sem destino fica sem destino
        op = 'add'
        lead = null
        swap = null
        qty = null
        open = []
      }
      i++
      continue
    }

    // ---- sobra ----
    if (s.t === 'word' && !CHAT.has(s.w) && !TABLE.has(s.w) && !WANTS.has(s.w) && s.w.length > 2) {
      let to = i + 1
      while (syms[to]?.t === 'word' && (is(syms[to], 'de', 'da', 'do', 'com') || !CHAT.has((syms[to] as { w: string }).w)) && !isWord(syms[to], TO)) to++
      const tail = syms[to - 1] as Sym
      unresolved.push({ text: s.raw, reason: 'item', span: [s.span[0], tail.span[1]] })
      qty = null
      i = to
      continue
    }
    if (is(s, 'e', 'and') && lead && !open.length && nextSubject(syms, i + 1)) lead = null
    i++
  }
  return { intents, unresolved }
}

/** "a" é artigo em inglês e em português. Só conta como 1 quando a frase é inglesa. */
function englishArticle(syms: Sym[], i: number): boolean {
  const near = [...syms.slice(Math.max(0, i - 4), i), ...syms.slice(i + 1, i + 5)]
  return near.some((x) => is(x, 'for', 'the', 'have', 'and', 'get', 'who', 'please', 'with', 'like', 'order', 'to')) || syms.some((x) => is(x, 'for', 'the', 'have', 'please'))
}

const nextSubject = (syms: Sym[], i: number): boolean => {
  const k = isWord(syms[i], DET) ? i + 1 : i
  return syms[k]?.t === 'name' && isWord(syms[k + 1], WANTS)
}

function readNames(syms: Sym[], from: number): { ids: string[]; to: number; span: Span } | null {
  const ids: string[] = []
  let i = from
  let to = from
  let span: Span | null = null
  for (;;) {
    let k = i
    while (isWord(syms[k], TO) || isWord(syms[k], DET)) k++
    const s = syms[k]
    if (s?.t !== 'name') break
    ids.push(s.id)
    span = [span?.[0] ?? s.span[0], s.span[1]]
    to = k + 1
    // depois do nome: "e", vírgula, ou fim. "Ruan e uma água" para aqui, porque não vem outro nome
    if (isWord(syms[to], AND)) i = to + 1
    else if (syms[to]?.t === 'sep' && !(syms[to] as { strong: boolean }).strong) i = isWord(syms[to + 1], AND) ? to + 2 : to + 1
    else break
  }
  return span ? { ids, to, span } : null
}

function readExcept(syms: Sym[], i: number): { ids: string[]; to: number; span: Span } | null {
  const s = syms[i] as Sym
  let k = -1
  if (isWord(s, EXCEPT)) k = i + 1
  else if (is(s, 'sem', 'without') && is(syms[i + 1], 'contar', 'counting')) k = i + 2
  else if (is(s, 'mas', 'but')) k = isWord(syms[i + 1], NOT) ? i + 2 : is(s, 'but') ? i + 1 : -1
  if (k > 0) {
    const n = readNames(syms, k)
    return n && { ...n, span: [s.span[0], n.span[1]] }
  }
  // "..., o João não"
  const at = isWord(s, DET) ? i + 1 : i
  const n = syms[at]
  if (n?.t === 'name' && isWord(syms[at + 1], NOT) && !isWord(syms[at + 2], WANTS)) return { ids: [n.id], to: at + 2, span: [s.span[0], (syms[at + 1] as Sym).span[1]] }
  return null
}

interface Context {
  named: () => string[]
  last: () => Audience | null
  lastPeople: () => string[]
}

interface Found {
  audience: Audience
  each?: boolean
  append?: boolean
  unknown?: Unresolved
  to: number
  span: Span
}

function readAudience(syms: Sym[], i: number, ctx: Context): Found | null {
  const s = syms[i] as Sym
  const done = (a: Audience, to: number, extra: Partial<Found> = {}): Found => ({
    audience: a,
    to,
    span: [s.span[0], (syms[to - 1] as Sym).span[1]],
    ...extra,
  })

  // "um pra Bianca e um pro Samir": número colado em destino, sem item no meio
  if (s.t === 'num' && isWord(syms[i + 1], TO)) {
    const n = readNames(syms, i + 1)
    if (n && n.ids.length === 1) return done(audience('people', n.ids), n.to, { append: true })
  }

  // "cada um", "por pessoa", "each"
  const each = readEach(syms, i)
  if (each) {
    const tail = readDrinkers(syms, each)
    return done(audience(tail?.kind ?? 'table'), tail?.to ?? each, { each: true })
  }

  const prep = isWord(s, TO)
  let k = prep ? i + 1 : i
  while (isWord(syms[k], DET) && !(is(syms[k], 'todo') && !is(syms[k + 1], 'mundo'))) k++
  if (is(syms[k], 'todo') && is(syms[k + 1], 'mundo')) k++

  if (prep) {
    if (is(syms[k], 'mim', 'me', 'myself')) return done(audience('me'), k + 1)
    if (is(syms[k], 'ele', 'ela', 'eles', 'elas', 'him', 'her', 'them') && ctx.lastPeople().length) return done(audience('people', ctx.lastPeople()), k + 1)
    if (is(syms[k], 'resto', 'outros', 'outras', 'demais', 'rest', 'others')) {
      const tail = readDrinkers(syms, k + 1)
      const before = ctx.last()?.kind
      const kind = tail?.kind ?? (before === 'drinkers' ? 'nonDrinkers' : before === 'nonDrinkers' ? 'drinkers' : 'table')
      return done(audience(kind, [], ctx.named()), tail?.to ?? k + 1)
    }
  }

  const drinkers = readDrinkers(syms, k)
  if (drinkers && (prep || is(syms[k], 'quem', 'who', 'those', 'people', 'everyone'))) return done(audience(drinkers.kind), drinkers.to)

  const n = readNames(syms, prep ? i + 1 : i)
  if (n && (prep || isWord(syms[n.to], WANTS))) return done(audience('people', n.ids), n.to)

  const mundo = is(syms[k], 'mundo') && k > i
  if (mundo || isWord(syms[k], TABLE)) {
    const to = k + 1 + (is(syms[k + 1], 'toda', 'inteira', 'dividir') ? 1 : 0)
    if (prep) {
      const more = is(syms[to], 'dividir', 'compartilhar') ? to + 1 : to
      return done(audience('table'), more)
    }
    // sujeito: "todo mundo quer", "a gente vai querer"
    if (mundo || (is(syms[k], 'gente', 'galera') && k > i && isWord(syms[k + 1], WANTS))) return done(audience('table'), to)
  }

  // "i will have", "eu quero"
  if (is(s, 'i', 'ill') && syms.slice(i + 1, i + 3).some((x) => is(x, 'have', 'take', 'want'))) return done(audience('me'), i + 1)

  // nome que não está na mesa: "pro Carlos"
  const u = syms[k]
  if (prep && u?.t === 'word' && /^\p{Lu}/u.test(u.raw) && !CHAT.has(u.w))
    return done(audience('unclear'), k + 1, { unknown: { text: u.raw, reason: 'person', span: u.span } })
  return null
}

function readEach(syms: Sym[], i: number): number | null {
  const start = isWord(syms[i], TO) ? i + 1 : i
  if (is(syms[start], 'cada')) {
    const u = syms[start + 1]
    return u && (u.t === 'num' || is(u, 'pessoa')) ? start + 2 : start + 1
  }
  if (is(syms[i], 'por') && is(syms[i + 1], 'pessoa', 'cabeca')) return i + 2
  if (is(syms[i], 'per') && is(syms[i + 1], 'person')) return i + 2
  if (is(syms[i], 'each')) return i + 1
  return null
}

/** "quem bebe", "os que bebem", "pessoal que não vai beber", "those who do not drink" */
function readDrinkers(syms: Sym[], from: number): { kind: 'drinkers' | 'nonDrinkers'; to: number } | null {
  let not = false
  let seen = false
  for (let k = from; k < Math.min(from + 7, syms.length); k++) {
    const s = syms[k] as Sym
    if (is(s, 'non')) not = seen = true
    if (is(s, 'quem', 'que', 'who')) seen = true
    if (isWord(s, NOT) && seen) not = true
    if (isWord(s, DRINK) && (seen || is(s, 'drinkers'))) {
      const to = is(syms[k + 1], 'alcool', 'alcohol') ? k + 2 : k + 1
      return { kind: not ? 'nonDrinkers' : 'drinkers', to }
    }
    if (s.t !== 'word' || !(is(s, 'quem', 'que', 'who', 'os', 'as', 'pessoal', 'gente', 'those', 'people', 'everyone', 'vai', 'vao', 'for', 'forem', 'do', 'does', 'will', 'non', 'galera', 'turma', 'the', 'esta', 'is', 'are') || isWord(s, NOT))) return null
  }
  return null
}
