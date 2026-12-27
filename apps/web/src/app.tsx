import { LocaleProvider, T, useLocale } from './locale.tsx'
import { useRoute } from './route.ts'
import { TableProvider } from './table.tsx'
import { Home } from './pages/home.tsx'
import type { Locale } from '@mesa/core'

export const REPO = 'https://github.com/vitordbguedes/mesa-compartilhada'

function Bar() {
  const { l, setLocale, portfolio } = useLocale()
  const page = useRoute()
  const link = (to: string, id: string, pt: string, en: string) => (
    <a className="extra" href={to} aria-current={page === id ? 'page' : undefined}>
      <T pt={pt} en={en} />
    </a>
  )
  return (
    <header className="bar">
      <a href={portfolio}>Vitor Guedes</a>
      <a className="project" href="#/" aria-current={page === 'home' ? 'page' : undefined}>
        A mesa compartilhada
      </a>
      <nav aria-label={l === 'pt' ? 'Páginas do projeto' : 'Project pages'}>
        {link('#/mesa', 'mesa', 'Mesa completa', 'Full table')}
        {link('#/regras', 'regras', 'Regras', 'Rules')}
        {link('#/avaliacao', 'avaliacao', 'Avaliação', 'Evaluation')}
        <a href={REPO}>
          <T pt="Código" en="Code" />
        </a>
      </nav>
      <div className="languages" role="group" aria-label={l === 'pt' ? 'Idioma' : 'Language'}>
        {(['pt', 'en'] as Locale[]).map((x) => (
          <button key={x} type="button" aria-pressed={l === x} onClick={() => setLocale(x)}>
            {x.toUpperCase()}
          </button>
        ))}
      </div>
    </header>
  )
}

export function App({ locale }: { locale?: Locale }) {
  return (
    <LocaleProvider initial={locale}>
      <Shell />
    </LocaleProvider>
  )
}

function Shell() {
  const { l } = useLocale()
  return (
    <TableProvider locale={l}>
      <Bar />
      <Home />
    </TableProvider>
  )
}
