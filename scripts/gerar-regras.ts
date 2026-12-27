import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { INGREDIENT, LEVEL, LEVELS, RULES, SOURCES, stationLoad, STATION, VENUES } from '@mesa/core'

/**
 * node scripts/gerar-regras.ts           grava docs/regras.md
 * node scripts/gerar-regras.ts --check   falha se o documento não corresponde ao código
 */
const DOES = {
  lock: 'Trava. Ninguém inclui a pessoa, nem ela mesma.',
  ask: 'Pergunta. A pessoa fica fora até ela mesma aceitar, item por item.',
  suggest: 'Sugere. A pessoa fica fora por padrão e entra com um toque.',
}

const sections = LEVELS.map((level) => {
  const rules = RULES.filter((r) => r.level === level)
  const behavior = rules[0]?.behavior ?? 'suggest'
  const rows = rules.map((r) => {
    const refs = (r.sources ?? []).map((s) => `[${SOURCES[s].label.pt}](${SOURCES[s].url.replaceAll('(', '%28').replaceAll(')', '%29')})`).join('; ')
    return `| \`${r.id}\` | ${r.label.pt} | ${r.basis.pt} | ${refs || 'Escolha de produto'} |`
  })
  return `## ${LEVEL[level].pt}\n\n${DOES[behavior]}\n\n| Regra | O que a pessoa marca | Por que é assim | Fonte |\n| --- | --- | --- | --- |\n${rows.join('\n')}`
})

const kitchens = VENUES.map((v) => {
  const shared = [...stationLoad(v)].map(([station, load]) => `${STATION[station].pt}: ${[...load].map((a) => INGREDIENT[a].pt).join(', ') || 'nenhum'}`)
  return `| ${v.name} | ${v.items.length} | ${shared.join('. ')} |`
})

const doc = `# As ${RULES.length} regras

Este arquivo sai do código. Para mudar uma regra, mude \`packages/core/src/rules.ts\` e rode \`npm run docs:rules\`.

Quando duas regras valem para o mesmo prato, a mais forte decide: alergia, lei, saúde, dieta, bebida, gosto.

${sections.join('\n\n')}

## O que passa por cada equipamento

O cardápio diz o que o prato leva. Esta tabela diz o que já passou pela mesma fritadeira, chapa ou bancada. É daqui que saem as perguntas para a cozinha. Restaurantes e cardápios são fictícios.

| Restaurante | Itens | Alergênicos por equipamento dividido |
| --- | --- | --- |
${kitchens.join('\n')}
`

const file = new URL('../docs/regras.md', import.meta.url)
if (process.argv[2] === '--check') {
  if (readFileSync(file, 'utf8') !== doc) {
    console.error('docs/regras.md não corresponde ao código. Rode: npm run docs:rules')
    process.exit(1)
  }
  console.log(`docs/regras.md confere com as ${RULES.length} regras.`)
} else {
  mkdirSync(new URL('.', file), { recursive: true })
  writeFileSync(file, doc)
  console.log('docs/regras.md gravado')
}
