import type { Text } from '@mesa/core'
import { portfolio, T, useLocale } from '../locale.tsx'

const LINKEDIN = 'https://www.linkedin.com/in/vitormbguedes'

const BY: Text = { pt: 'Projeto de Vitor Guedes', en: 'A project by Vitor Guedes', es: 'Proyecto de Vitor Guedes' }

/** Símbolo de autoria: as iniciais V e G em um disco. O desenho é o mesmo em todos os projetos. */
export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
      <path d="M25.91 8.48A48 48 0 0 1 74.09 8.48L50.00 67.83ZM18.87 13.47L50.00 90.17L62.98 58.20L97.29 58.20A48 48 0 1 1 18.87 13.47ZM81.13 13.47A48 48 0 0 1 98.00 49.80L66.38 49.80Z" />
    </svg>
  )
}

/** No topo: símbolo e nome, que voltam ao portfólio. No celular fica só o símbolo. */
export function Author() {
  const { l, t } = useLocale()
  return (
    <a className="author" href={portfolio(l)} aria-label={t(BY)}>
      <Mark />
      <span>Vitor Guedes</span>
    </a>
  )
}

/** Ao lado do título do projeto. */
export function ByLine() {
  const { t } = useLocale()
  return (
    <p className="byline">
      <Mark />
      {t(BY)}
    </p>
  )
}

/** Faixa de autoria no fim de cada página. */
export function Seal() {
  const { l } = useLocale()
  return (
    <div className="autoria">
      <a className="author" href={portfolio(l)}>
        <Mark />
        <span>Vitor Guedes</span>
      </a>
      <p>
        <T pt="© 2026 Vitor Guedes. Todos os direitos reservados." en="© 2026 Vitor Guedes. All rights reserved." es="© 2026 Vitor Guedes. Todos los derechos reservados." />
      </p>
      <p className="autoria-links">
        <a href={portfolio(l)}>
          <T pt="Portfólio" en="Portfolio" es="Portafolio" />
        </a>
        <a href={LINKEDIN}>LinkedIn</a>
      </p>
    </div>
  )
}
