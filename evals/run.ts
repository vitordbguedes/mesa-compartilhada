import { readFileSync, writeFileSync } from 'node:fs'
import { DEV } from './frases-ajuste.ts'
import { HELD_OUT_ES } from './frases-espanhol.ts'
import { HELD_OUT } from './frases-reservadas.ts'
import { run, summary, type Row } from './score.ts'

/**
 * node evals/run.ts            mostra os três conjuntos
 * node evals/run.ts --dev      mostra só o de ajuste, com os erros
 * node evals/run.ts --check    falha se o resultado publicado não bate com o código
 * node evals/run.ts --write    grava evals/resultado.json
 */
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
const spanish = run(HELD_OUT_ES)
const firstRun = (file: string) => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'))
const file = new URL('./resultado.json', import.meta.url)
const result = {
  leia: 'A primeira rodada é a evidência. Depois dela os erros foram corrigidos, então o conjunto deixou de ser reservado e o número atual só mostra que nada piorou.',
  primeira_rodada: firstRun('./primeira-rodada.json'),
  primeira_rodada_espanhol: firstRun('./primeira-rodada-espanhol.json'),
  ajuste: summary(dev),
  reservado: summary(held),
  reservado_espanhol: summary(spanish),
  erros: [...held, ...spanish].filter((r) => !r.exact).map(({ category, text, expected, got }) => ({ category, text, expected, got })),
}
const json = `${JSON.stringify(result, null, 2)}\n`
if (flag === '--write') {
  writeFileSync(file, json)
  console.log('evals/resultado.json gravado')
} else if (flag === '--check') {
  if (readFileSync(file, 'utf8') !== json) {
    console.error('evals/resultado.json não corresponde ao código. Rode: node evals/run.ts --write')
    process.exit(1)
  }
  console.log(`Avaliação confere: ${result.reservado.exact.right} de ${result.reservado.exact.total} no conjunto reservado, ${result.reservado_espanhol.exact.right} de ${result.reservado_espanhol.exact.total} em espanhol.`)
} else {
  print('Ajuste', dev)
  print('Reservado', held)
  print('Reservado em espanhol', spanish)
}
