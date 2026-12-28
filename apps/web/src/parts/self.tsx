import { ruleById, type PayMethod } from '@mesa/core'
import { T, say, useLocale } from '../locale.tsx'
import { useTable } from '../table.tsx'

const PAY: Record<PayMethod, { pt: string; en: string; es: string }> = {
  pix: { pt: 'Pix', en: 'Pix', es: 'Pix' },
  credit: { pt: 'cartão', en: 'card', es: 'tarjeta' },
  voucher: { pt: 'vale-refeição', en: 'meal voucher', es: 'vale de comida' },
}
const MARK = {
  in: { pt: 'Você recebe', en: 'You get it', es: 'Usted lo recibe' },
  out: { pt: 'Você ficou fora', en: 'You are out', es: 'Usted quedó fuera' },
  asked: { pt: 'Falta a sua resposta', en: 'Waiting for you', es: 'Falta su respuesta' },
} as const
const KITCHEN = {
  waiting: { pt: 'Falta a cozinha confirmar', en: 'Waiting for the kitchen', es: 'Falta que la cocina confirme' },
  confirmed: { pt: 'Você recebe', en: 'You get it', es: 'Usted lo recibe' },
} as const
const KITCHEN_NOTE = {
  waiting: { pt: 'O prato não leva o que você evita, mas divide equipamento com um que leva. Espere a resposta antes de comer.', en: 'The dish does not contain what you avoid, but shares equipment with one that does. Wait for the answer before eating.', es: 'El plato no lleva lo que usted evita, pero comparte equipo con uno que sí. Espere la respuesta antes de comer.' },
  confirmed: { pt: 'A cozinha confirmou o preparo separado.', en: 'The kitchen confirmed separate preparation.', es: 'La cocina confirmó la preparación por separado.' },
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
          <T pt="3ª via: cada pessoa lê a sua coluna" en="Copy 3: each person reads their own column" es="3.ª copia: cada persona lee su columna" />
        </h2>
        <label className="who">
          <span className="sr">
            <T pt="Ver a via de" en="See the copy of" es="Ver la copia de" />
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
              <T pt="O que só você marcou:" en="What only you marked:" es="Lo que solo usted marcó:" />{' '}
              {me.needs.map((n) => t(ruleById(n).label)).join('; ')}.
            </>
          ) : (
            <T pt="Você não marcou nenhuma restrição." en="You have not marked any restriction." es="Usted no marcó ninguna restricción." />
          )}
          {me.severe && <T pt=" Reage a traço e vapor." en=" Reacts to traces and vapor." es=" Reacciona a rastros y vapor." />}
        </p>
        {children}
      </header>

      <ul className="self-lines">
        {view.lines.length === 0 && (
          <li>
            <p>{settled.length ? <T pt="Ninguém pediu nada para você ainda." en="Nobody has ordered anything for you yet." es="Nadie ha pedido nada para usted todavía." /> : <T pt="A mesa ainda não pediu." en="The table has not ordered yet." es="La mesa todavía no ha pedido." />}</p>
          </li>
        )}
        {view.lines.map((line) => (
          <li key={line.id} className={line.kitchen === 'waiting' ? 'waiting' : line.mark}>
            <p>
              <strong>{t(line.name)}</strong>
              <span className="state">{t(line.kitchen ? KITCHEN[line.kitchen] : MARK[line.mark])}</span>
            </p>
            {line.kitchen && <p className="reason">{t(KITCHEN_NOTE[line.kitchen])}</p>}
            {line.reasons.map((r) => (
              <p key={r.pt} className="reason">
                {t(r)}
              </p>
            ))}
            {line.can.length > 0 && (
              <div className="choices">
                {line.can.includes('accept') && (
                  <button type="button" onClick={() => act({ do: 'choose', line: line.id, person: me.id, choice: 'accepted' })}>
                    <T pt="Aceito só este" en="Accept just this one" es="Acepto solo este" />
                  </button>
                )}
                {line.can.includes('decline') && (
                  <button type="button" onClick={() => act({ do: 'choose', line: line.id, person: me.id, choice: 'declined' })}>
                    <T pt="Não quero" en="No, thanks" es="No, gracias" />
                  </button>
                )}
              </div>
            )}
            {line.can.length === 0 && line.mark === 'out' && line.reasons.length > 0 && (
              <p className="locked">
                <T pt="Travado. Nem você nem quem pediu consegue liberar." en="Locked. Neither you nor the person ordering can undo it." es="Bloqueado. Ni usted ni quien pidió puede liberarlo." />
              </p>
            )}
          </li>
        ))}
      </ul>

      <div className="self-bill">
        <p className="copy-title">
          <T pt="A sua parte" en="Your share" es="Su parte" />
        </p>
        <p className="amount">{money(b.total)}</p>
        <table>
          <tbody>
            {b.shares.map((s) => (
              <tr key={s.lineId}>
                <th scope="row">
                  {t(s.item.name)}
                  {s.among > 1 && <span>{say(l, `, dividido por ${s.among}`, `, split ${s.among} ways`, `, dividido entre ${s.among}`)}</span>}
                </th>
                <td>{money(s.amount)}</td>
              </tr>
            ))}
            {b.delivery > 0 && (
              <tr>
                <th scope="row">
                  <T pt="Entrega" en="Delivery" es="Entrega" />
                </th>
                <td>{money(b.delivery)}</td>
              </tr>
            )}
            {b.tip > 0 && (
              <tr>
                <th scope="row">
                  <T pt="Serviço" en="Service" es="Servicio" />
                </th>
                <td>{money(b.tip)}</td>
              </tr>
            )}
          </tbody>
        </table>
        {view.payment.parts.length > 0 && (
          <p>
            <T pt="Paga com" en="Paying with" es="Paga con" /> {view.payment.parts.map((x) => `${t(PAY[x.method])}${view.payment.parts.length > 1 ? ` ${money(x.amount)}` : ''}`).join(l === 'pt' ? ' e ' : l === 'es' ? ' y ' : ' and ')}.
            {view.payment.note && ` ${t(view.payment.note)}`}
          </p>
        )}
        <p className="blocked">
          <span className="hatch" aria-hidden="true" />
          <T pt="Quem pediu não vê esta via" en="The person ordering cannot see this copy" es="Quien pidió no ve esta copia" />
        </p>
      </div>
    </section>
  )
}
