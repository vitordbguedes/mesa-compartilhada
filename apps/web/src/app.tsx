import { useEffect } from 'react'
import { LocaleProvider, T, say, useLocale } from './locale.tsx'
import { keepPlaceOnRotate } from './lib/rotate.ts'
import { useRoute, useScroll, type Page } from './route.ts'
import { TableProvider } from './table.tsx'
import { Evaluation } from './pages/evaluation.tsx'
import { FullTable } from './pages/full-table.tsx'
import { Home } from './pages/home.tsx'
import { Rules } from './pages/rules.tsx'
import { Author, Seal } from './parts/signature.tsx'
import type { Locale, Text } from '@mesa/core'

export const REPO = 'https://github.com/vitordbguedes/mesa-compartilhada'

function Bar() {
  const { l, setLocale } = useLocale()
  const page = useRoute()
  const link = (to: string, id: string, pt: string, en: string, es: string) => (
    <a className="extra" href={to} aria-current={page === id ? 'page' : undefined}>
      <T pt={pt} en={en} es={es} />
    </a>
  )
  return (
    <header className="bar">
      <Author />
      <a className="project" href="#/" aria-current={page === 'home' ? 'page' : undefined}>
        A mesa compartilhada
      </a>
      <nav aria-label={say(l, 'Páginas do projeto', 'Project pages', 'Páginas del proyecto')}>
        {link('#/mesa', 'mesa', 'Mesa completa', 'Full table', 'Mesa completa')}
        {link('#/regras', 'regras', 'Regras', 'Rules', 'Reglas')}
        {link('#/avaliacao', 'avaliacao', 'Avaliação', 'Evaluation', 'Evaluación')}
        <a href={REPO}>
          <T pt="Código" en="Code" es="Código" />
        </a>
      </nav>
      <div className="languages" role="group" aria-label={say(l, 'Idioma', 'Language', 'Idioma')}>
        {(['pt', 'en', 'es'] as Locale[]).map((x) => (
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

const TITLE: Record<Page, Text> = {
  home: { pt: 'A mesa compartilhada, por Vitor Guedes', en: 'A mesa compartilhada, by Vitor Guedes', es: 'A mesa compartilhada, por Vitor Guedes' },
  mesa: { pt: 'Mesa completa, A mesa compartilhada', en: 'Full table, A mesa compartilhada', es: 'Mesa completa, A mesa compartilhada' },
  regras: { pt: 'As 43 regras, A mesa compartilhada', en: 'The 43 rules, A mesa compartilhada', es: 'Las 43 reglas, A mesa compartilhada' },
  avaliacao: { pt: 'Avaliação da leitura, A mesa compartilhada', en: 'Reading evaluation, A mesa compartilhada', es: 'Evaluación de la lectura, A mesa compartilhada' },
}

function Shell() {
  const { l, t } = useLocale()
  const page = useRoute()
  useScroll()
  useEffect(keepPlaceOnRotate, [])
  useEffect(() => {
    document.title = t(TITLE[page])
  }, [page, t])
  return (
    <TableProvider locale={l}>
      <Bar />
      <CurrentPage />
      <Foot />
    </TableProvider>
  )
}

function CurrentPage() {
  const page = useRoute()
  if (page === 'mesa') return <FullTable />
  if (page === 'regras') return <Rules />
  if (page === 'avaliacao') return <Evaluation />
  return <Home />
}

function Foot() {
  return (
    <footer className="foot">
      <div>
        <p>
          <T
            pt="Construído com agentes de IA; a regra de negócio, a decisão de produto e a validação são minhas."
            en="Built with AI agents; the business rules, the product decisions and the validation are mine."
            es="Construido con agentes de IA; las reglas de negocio, las decisiones de producto y la validación son mías."
          />
        </p>
        <p>
          <T
            pt="Conceito independente, sem vínculo com o iFood. Não use este protótipo para decidir o que alguém com alergia pode comer."
            en="Independent concept, not affiliated with iFood. Do not use this prototype to decide what someone with an allergy can eat."
            es="Concepto independiente, sin vínculo con iFood. No use este prototipo para decidir lo que alguien con alergia puede comer."
          />
        </p>
      </div>
      <nav>
        <a href="#/mesa">
          <T pt="Mesa completa" en="Full table" es="Mesa completa" />
        </a>
        <a href="#/regras">
          <T pt="As 43 regras" en="The 43 rules" es="Las 43 reglas" />
        </a>
        <a href="#/avaliacao">
          <T pt="Avaliação" en="Evaluation" es="Evaluación" />
        </a>
        <a href={`${REPO}/blob/main/docs/fontes.md`}>
          <T pt="Fontes" en="Sources" es="Fuentes" />
        </a>
        <a href={REPO}>
          <T pt="Código no GitHub" en="Code on GitHub" es="Código en GitHub" />
        </a>
      </nav>
      <Seal />
    </footer>
  )
}
