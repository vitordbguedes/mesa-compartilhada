import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Caminhos relativos: o mesmo build abre na raiz de um domínio, em /mesa-compartilhada/ ou dentro do portfólio.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { target: 'es2022', sourcemap: false, assetsInlineLimit: 0 },
})
