import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { SAMPLE_BAR, SAMPLE_HOME, venueById } from '@mesa/core'
import { interpret } from '@mesa/language'
import { parseExpected, toParts, type Case } from './formato.ts'
import { DEV } from './frases-ajuste.ts'
import { HELD_OUT } from './frases-reservadas.ts'

/**
 * node evals/run.ts            mostra os dois conjuntos
 * node evals/run.ts --dev      mostra só o de ajuste, com os erros
 * node evals/run.ts --check    falha se o resultado publicado não bate com o código
 * node evals/run.ts --write    grava evals/resultado.json
 */
const HOME = new Set(['forno9', 'nonna', 'kaigan', 'horta'])
const HOME_ONLY = SAMPLE_HOME.filter((p) => !SAMPLE_BAR.some((q) => q.id === p.id)).map((p) => p.id)

/** Três restaurantes servem às duas mesas. Neles, os nomes da frase dizem qual é. */
export const peopleOf = (venue: string, expected = '') =>
  HOME.has(venue) || HOME_ONLY.some((id) => new RegExp(`[@!,]${id}\\b`).test(expected)) ? SAMPLE_HOME : SAMPLE_BAR

export interface Row {
  category: string
  venue: string
  text: string
  /** item certo, quantidade certa, destino certo e nada a mais */
  exact: boolean
  items: boolean
  qty: boolean
  audience: boolean
  expected: string
  got: string
}

function score([category, venue, text, expected]: Case): Row {
  const want = parseExpected(expected)
  const got = toParts(interpret(text, venueById(venue), peopleOf(venue, expected)))
  const sameItems = want.items.size === got.items.size && [...want.items.keys()].every((k) => got.items.has(k))
  const sameUnknown = want.unknown.length === got.unknown.length && want.unknown.every((u) => got.unknown.includes(u))
  const shared = [...want.items].filter(([k]) => got.items.has(k))
  const qty = sameItems && shared.every(([k, v]) => got.items.get(k)?.qty === v.qty)
  const audience = sameItems && shared.every(([k, v]) => got.items.get(k)?.audience === v.audience)
  const show = [...got.items].map(([k, v]) => `${v.qty} ${k} @${v.audience}`.trim()).concat(got.unknown.map((u) => `?? ${u}`))
  return { category, venue, text, items: sameItems && sameUnknown, qty, audience, exact: sameItems && sameUnknown && qty && audience, expected, got: show.join('; ') }
}

export const run = (cases: Case[]) => cases.map(score)

export function summary(rows: Row[]) {
  const pct = (f: (r: Row) => boolean) => ({ right: rows.filter(f).length, total: rows.length })
  const byCategory = Object.fromEntries(
    [...new Set(rows.map((r) => r.category))].map((c) => {
      const some = rows.filter((r) => r.category === c)
      return [c, { right: some.filter((r) => r.exact).length, total: some.length }]
    }),
  )
  return { exact: pct((r) => r.exact), items: pct((r) => r.items), qty: pct((r) => r.qty), audience: pct((r) => r.audience), byCategory }
}

if (process.argv[1]?.endsWith('run.ts')) {
  const flag = process.argv[2]
  const print = (name: string, rows: Row[]) => {
    const s = summary(rows)
    console.log(`\n${name}: ${s.exact.right} de ${s.exact.total} frases lidas sem nenhum erro`)
    console.log(`  itens ${s.items.right}, quantidade ${s.qty.right}, destino ${s.audience.right}`)
    for (const [c, v] of Object.entries(s.byCategory)) console.log(`  ${c}: ${v.right}/${v.total}`)
    for (const r of rows.filter((x) => !x.exact)) console.log(`  errou: "${r.text}"\n    esperado ${r.expected}\n    lido     ${r.got}`)
  }
  const dev = run(DEV)
  if (flag === '--dev') {
    print('Ajuste', dev)
    process.exit(0)
  }
  const held = run(HELD_OUT)
  const file = new URL('./resultado.json', import.meta.url)
  const result = {
    leia: 'A primeira rodada é a evidência. Depois dela os erros foram corrigidos, então o conjunto deixou de ser reservado e o número atual só mostra que nada piorou.',
    primeira_rodada: JSON.parse(readFileSync(new URL('./primeira-rodada.json', import.meta.url), 'utf8')),
    ajuste: summary(dev),
    reservado: summary(held),
    erros: held.filter((r) => !r.exact).map(({ category, text, expected, got }) => ({ category, text, expected, got })),
  }
  const json = `${JSON.stringify(result, null, 2)}\n`
  if (flag === '--write') {
    mkdirSync(new URL('.', file), { recursive: true })
    writeFileSync(file, json)
    console.log('evals/resultado.json gravado')
  } else if (flag === '--check') {
    if (readFileSync(file, 'utf8') !== json) {
      console.error('evals/resultado.json não corresponde ao código. Rode: node evals/run.ts --write')
      process.exit(1)
    }
    console.log(`Avaliação confere: ${result.reservado.exact.right} de ${result.reservado.exact.total} no conjunto reservado.`)
  } else {
    print('Ajuste', dev)
    print('Reservado', held)
  }
}
