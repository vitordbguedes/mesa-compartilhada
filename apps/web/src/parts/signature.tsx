import { PORTFOLIO, T } from '../locale.tsx'

const LINKEDIN = 'https://www.linkedin.com/in/vitormbguedes'

/** Lettering da assinatura, igual ao do portfólio: V em itálico, "itor" reto e a estrela azul. */
export function SigMark({ full = false }: { full?: boolean }) {
  return (
    <span className="sig-mark">
      <i>V</i>itor{full && ' Guedes'}
      <sup aria-hidden="true">✦</sup>
    </span>
  )
}

export function ByLine() {
  return (
    <a className="byline" href={PORTFOLIO} target="_blank" rel="noopener">
      <T pt="por" en="by" es="de" /> <SigMark />
    </a>
  )
}

/** Faixa de autoria no fim de cada página: selo, copyright e os links do autor. */
export function Seal() {
  return (
    <div className="selo">
      <a className="selo-sig" href={PORTFOLIO} target="_blank" rel="noopener">
        <SigMark full />
      </a>
      <p className="selo-copy">
        <T
          pt="© 2026 Vitor Guedes · A mesa compartilhada, projeto autoral. Todos os direitos reservados."
          en="© 2026 Vitor Guedes · A mesa compartilhada, an original project. All rights reserved."
          es="© 2026 Vitor Guedes · A mesa compartilhada, proyecto de autoría propia. Todos los derechos reservados."
        />
      </p>
      <p className="selo-links">
        <a href={PORTFOLIO} target="_blank" rel="noopener">
          <T pt="Portfólio" en="Portfolio" es="Portafolio" /> <span aria-hidden="true">↗</span>
        </a>
        <a href={LINKEDIN} target="_blank" rel="noopener">
          LinkedIn <span aria-hidden="true">↗</span>
        </a>
      </p>
    </div>
  )
}
