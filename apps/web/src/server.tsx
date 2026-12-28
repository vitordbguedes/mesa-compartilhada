import { renderToString } from 'react-dom/server'
import { App } from './app.tsx'

/** A capa em português, para o texto existir antes do JavaScript. */
export const render = () => renderToString(<App locale="pt" />)
