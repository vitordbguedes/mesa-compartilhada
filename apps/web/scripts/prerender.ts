import { readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { build } from 'vite'

/**
 * Grava a capa pronta dentro do index.html. Quem abre sem JavaScript, com rede ruim ou por um
 * robô de busca lê o texto inteiro; quem abre normalmente vê a página antes de o código chegar.
 */
const out = new URL('../dist-server/', import.meta.url)
await build({ logLevel: 'error', build: { ssr: 'src/server.tsx', outDir: 'dist-server', copyPublicDir: false } })
const { render } = (await import(new URL('server.js', out).href)) as { render: () => string }
rmSync(out, { recursive: true, force: true })

const file = new URL('../dist/index.html', import.meta.url)
const html = readFileSync(file, 'utf8')
const page = render()
const font = readdirSync(new URL('../dist/assets/', import.meta.url)).find((f) => /hyperlegible-next.*\.woff2$/.test(f))
const done = html
  .replace('<div id="root"></div>', () => `<div id="root">${page}</div>`)
  .replace('<script type="module"', (s) => `<link rel="preload" href="./assets/${font}" as="font" type="font/woff2" crossorigin />\n    ${s}`)
if (!font || !done.includes('<h1>')) {
  console.error('A capa não entrou no index.html')
  process.exit(1)
}
writeFileSync(file, done)
console.log(`capa gravada no index.html (${Math.round(page.length / 1024)} kB)`)
