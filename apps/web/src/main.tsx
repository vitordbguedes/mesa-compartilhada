import { createRoot, hydrateRoot } from 'react-dom/client'
import './styles/base.css'
import './styles/shell.css'
import './styles/board.css'
import './styles/pages.css'
import './styles/journey.css'
import './styles/signature.css'
import './styles/touch.css'
import { App } from './app.tsx'
import { firstLocale } from './locale.tsx'
import { pageOf } from './route.ts'

const root = document.getElementById('root')
if (root) {
  // o HTML já vem com a capa em português. Se a visita pede outra coisa, começa do zero
  const asIs = root.childElementCount > 0 && firstLocale() === 'pt' && pageOf(location.hash) === 'home'
  if (asIs) hydrateRoot(root, <App />)
  else {
    root.replaceChildren()
    createRoot(root).render(<App />)
  }
  document.documentElement.classList.remove('wait')
}
