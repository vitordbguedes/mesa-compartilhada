import { LEVEL, ruleById, type PayMethod } from '@mesa/core'
import { T, useLocale } from '../locale.tsx'
import { useTable } from '../table.tsx'

const PAY: Record<PayMethod, { pt: string; en: string }> = {
  pix: { pt: 'Pix', en: 'Pix' },
  credit: { pt: 'cartão', en: 'card' },
  voucher: { pt: 'vale-refeição', en: 'meal voucher' },
}
const MARK = {
  in: { pt: 'Você recebe', en: 'You get it' },
  out: { pt: 'Você ficou fora', en: 'You are out' },
  asked: { pt: 'Falta a sua resposta', en: 'Waiting for you' },
} as const

/** 3ª via. O único lugar em que o motivo aparece. */
export function SelfCopy({ children }: { children?: React.ReactNode }) {
  const { t, money, l } = useLocale()
  const table = useTable()
  const { people, selected, act, settled } = table
  const me = people.find((p) => p.id === selected)
  if (!me) return null
  const view = table.view(me.id)
  const b = view.bill

  return (
    <section className="self-copy">
      <header>
        <h2 className="copy-title">
          <T pt="3ª via: cada pessoa lê a sua coluna" en="Copy 3: each person reads their own column" />
        </h2>
        <label className="who">
          <span className="sr">
            <T pt="Ver a via de" en="See the copy of" />
          </span>
          <select value={me.id} onChange={(e) => act({ do: 'select', person: e.target.value })}>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <p>
          {me.needs.length ? (
            <>
              <T pt="O que só você marcou:" en="What only you marked:" />{' '}
              {me.needs.map((n) => t(ruleById(n).label)).join('; ')}.
            </>
          ) : (
            <T pt="Você não marcou nenhuma restrição." en="You have not marked any restriction." />
          )}
          {me.severe && <T pt=" Reage a traço e vapor." en=" Reacts to traces and vapor." />}
        </p>
        {children}
      </header>

      <ul className="self-lines">
        {view.lines.length === 0 && (
          <li>
            <p>{settled.length ? <T pt="Ninguém pediu nada para você ainda." en="Nobody has ordered anything for you yet." /> : <T pt="A mesa ainda não pediu." en="The table has not ordered yet." />}</p>
          </li>
        )}
        {view.lines.map((line) => (
          <li key={line.id} className={line.mark}>
            <p>
              <strong>{t(line.name)}</strong>
              <span className="state">{t(MARK[line.mark])}</span>
            </p>
            {line.reasons.map((r) => (
              <p key={r.pt} className="reason">
                {t(r)}
              </p>
            ))}
            {line.can.length > 0 && (
              <div className="choices">
                {line.can.includes('accept') && (
                  <button type="button" onClick={() => act({ do: 'choose', line: line.id, person: me.id, choice: 'accepted' })}>
                    <T pt="Aceito só este" en="Accept just this one" />
                  </button>
                )}
                {line.can.includes('decline') && (
                  <button type="button" onClick={() => act({ do: 'choose', line: line.id, person: me.id, choice: 'declined' })}>
                    <T pt="Não quero" en="No, thanks" />
                  </button>
                )}
              </div>
            )}
            {line.can.length === 0 && line.mark === 'out' && line.reasons.length > 0 && (
              <p className="locked">
                <T pt="Travado. Nem você nem quem pediu consegue liberar." en="Locked. Neither you nor the person ordering can undo it." />
              </p>
            )}
          </li>
        ))}
      </ul>

      <div className="self-bill">
        <p className="copy-title">
          <T pt="A sua parte" en="Your share" />
        </p>
        <p className="amount">{money(b.total)}</p>
        <table>
          <tbody>
            {b.shares.map((s) => (
              <tr key={s.lineId}>
                <th scope="row">
                  {t(s.item.name)}
                  {s.among > 1 && <span>{l === 'pt' ? `, dividido por ${s.among}` : `, split ${s.among} ways`}</span>}
                </th>
                <td>{money(s.amount)}</td>
              </tr>
            ))}
            {b.delivery > 0 && (
              <tr>
                <th scope="row">
                  <T pt="Entrega" en="Delivery" />
                </th>
                <td>{money(b.delivery)}</td>
              </tr>
            )}
            {b.tip > 0 && (
              <tr>
                <th scope="row">
                  <T pt="Serviço" en="Service" />
                </th>
                <td>{money(b.tip)}</td>
              </tr>
            )}
          </tbody>
        </table>
        {view.payment.parts.length > 0 && (
          <p>
            <T pt="Paga com" en="Paying with" /> {view.payment.parts.map((x) => `${t(PAY[x.method])}${view.payment.parts.length > 1 ? ` ${money(x.amount)}` : ''}`).join(l === 'pt' ? ' e ' : ' and ')}.
            {view.payment.note && ` ${t(view.payment.note)}`}
          </p>
        )}
        <p className="blocked">
          <span className="hatch" aria-hidden="true" />
          <T pt="Quem pediu não vê esta via" en="The person ordering cannot see this copy" />
        </p>
      </div>
    </section>
  )
}

export const levelName = (rule: string) => LEVEL[ruleById(rule).level]
