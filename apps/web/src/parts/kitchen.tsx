import { allergenLabel, list, STATION, type Locale, type Question, type SettledLine } from '@mesa/core'
import { T, say, useLocale } from '../locale.tsx'
import { useTable } from '../table.tsx'

/** 2ª via, uma linha do pedido. Só número de lugar: o nome não chega aqui. */
export function KitchenLine({ line }: { line: SettledLine }) {
  const { t, l } = useLocale()
  const { ticket } = useTable()
  const mine = ticket.lines.find((x) => x.lineId === line.line.id)
  const questions = ticket.questions.filter((q) => q.id.endsWith(`:${line.line.id}`))
  const contains = allergenLabel(line.item)
  if (!mine) return <p className="print"><T pt="Ninguém come. Não preparar." en="Nobody is eating it. Do not cook." es="Nadie lo come. No preparar." /></p>
  return (
    <div className="print">
      <p className="print-head">
        {mine.qty} {t(line.item.name)}
        <span>{t(STATION[line.item.station])}</span>
      </p>
      {contains && <p>{t(contains)}</p>}
      {mine.keepAway.length > 0 && (
        <p className="ribbon">
          <T
            pt={`${mine.keepAway.length > 1 ? 'NÃO SERVIR NOS LUGARES' : 'NÃO SERVIR NO LUGAR'} ${list(mine.keepAway.map(String), 'pt').toUpperCase()}`}
            en={`DO NOT SERVE ${mine.keepAway.length > 1 ? 'SEATS' : 'SEAT'} ${list(mine.keepAway.map(String), 'en').toUpperCase()}`}
            es={`${mine.keepAway.length > 1 ? 'NO SERVIR EN LOS ASIENTOS' : 'NO SERVIR EN EL ASIENTO'} ${list(mine.keepAway.map(String), 'es').toUpperCase()}`}
          />
        </p>
      )}
      {questions.map((q) => (
        <Ask key={q.id} q={q} l={l} />
      ))}
    </div>
  )
}

export function Ask({ q, l }: { q: Question; l: Locale }) {
  const { act } = useTable()
  const { t } = useLocale()
  const answer = (a: 'yes' | 'no') => act({ do: 'kitchen', question: q.id, answer: q.answer === a ? null : a })
  return (
    <div className="ask">
      <p>
        {say(l, `Lugar ${q.seat}. `, `Seat ${q.seat}. `, `Asiento ${q.seat}. `)}
        {t(q.text)}
      </p>
      <div className="choices">
        <button type="button" aria-pressed={q.answer === 'yes'} onClick={() => answer('yes')}>
          <T pt="Dá" en="Yes" es="Sí" />
        </button>
        <button type="button" aria-pressed={q.answer === 'no'} onClick={() => answer('no')}>
          <T pt="Não dá" en="No" es="No" />
        </button>
      </div>
    </div>
  )
}

/** O que a cozinha faz, na ordem. */
export function KitchenSteps() {
  const { t } = useLocale()
  const { ticket } = useTable()
  return (
    <div className="print">
      {ticket.steps.map((s) => (
        <p key={s.pt}>{t(s)}</p>
      ))}
      <p className="blocked">
        <span className="hatch" aria-hidden="true" />
        <T pt="Nomes e motivos não saem nesta via" en="Names and reasons do not print on this copy" es="Los nombres y los motivos no salen en esta copia" />
      </p>
    </div>
  )
}

/** A via inteira em bloco, para telas em que ela não cabe ao lado da mesa. */
export function KitchenCopy() {
  const { settled } = useTable()
  return (
    <section className="kitchen-copy">
      <h2 className="copy-title">
        <T pt="2ª via: a cozinha" en="Copy 2: the kitchen" es="2.ª copia: la cocina" />
      </h2>
      {settled.map((s) => (
        <KitchenLine key={s.line.id} line={s} />
      ))}
      <KitchenSteps />
    </section>
  )
}
