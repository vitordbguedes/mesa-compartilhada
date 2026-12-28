import { existsSync } from 'node:fs'

/** O build do Vite já grava dist/. Este passo só confere que o HTML saiu. */
const html = new URL('../dist/index.html', import.meta.url)
if (!existsSync(html)) {
  console.error('dist/index.html não foi gerado')
  process.exit(1)
}
console.log('dist/index.html pronto')
