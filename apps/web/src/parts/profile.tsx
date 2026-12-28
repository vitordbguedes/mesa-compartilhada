import { allergensOf, LEVEL, LEVELS, RULES, type PayMethod, type Person } from '@mesa/core'
import { T, useLocale } from '../locale.tsx'
import { useTable } from '../table.tsx'

/** O perfil é da pessoa. Quem pede não vê esta tela, só o resultado dela na mesa. */
export function Profile() {
  const { t } = useLocale()
  const { people, selected, act, hostId } = useTable()
  const me = people.find((p) => p.id === selected)
  if (!me) return null
  const save = (patch: Partial<Person>) => act({ do: 'person', person: { ...me, ...patch } })
  const toggle = (id: string) => {
    const needs = me.needs.includes(id) ? me.needs.filter((n) => n !== id) : [...me.needs, id]
    save({ needs, ...(allergensOf({ needs }).length ? {} : { severe: false }) })
  }
  return (
    <details className="profile">
      <summary>
        <T pt={`Editar o perfil de ${me.name}`} en={`Edit ${me.name}’s profile`} es={`Editar el perfil de ${me.name}`} />
      </summary>
      {LEVELS.map((level) => (
        <fieldset key={level}>
          <legend>{t(LEVEL[level])}</legend>
          {RULES.filter((r) => r.level === level).map((r) => (
            <label key={r.id}>
              <input type="checkbox" checked={me.needs.includes(r.id)} onChange={() => toggle(r.id)} />
              {t(r.label)}
            </label>
          ))}
          {level === 'allergy' && allergensOf(me).length > 0 && (
            <label>
              <input type="checkbox" checked={!!me.severe} onChange={(e) => save({ severe: e.target.checked })} />
              <T pt="Reage até a traço e vapor" en="Reacts even to traces and vapor" es="Reacciona incluso a rastros y vapor" />
            </label>
          )}
        </fieldset>
      ))}
      <fieldset>
        <legend>
          <T pt="Pagamento" en="Payment" es="Pago" />
        </legend>
        {(
          [
            ['pix', { pt: 'Pix', en: 'Pix', es: 'Pix' }],
            ['credit', { pt: 'Cartão', en: 'Card', es: 'Tarjeta' }],
            ['voucher', { pt: 'Vale-refeição', en: 'Meal voucher', es: 'Vale de comida' }],
          ] as [PayMethod, { pt: string; en: string; es: string }][]
        ).map(([id, label]) => (
          <label key={id}>
            <input type="radio" name="pagamento" checked={(me.wallet ?? 'pix') === id} onChange={() => save({ wallet: id, ...(id === 'voucher' && !me.voucher ? { voucher: 4000 } : {}) })} />
            {t(label)}
          </label>
        ))}
      </fieldset>
      {me.id !== hostId && people.length > 2 && (
        <button type="button" className="fix" onClick={() => act({ do: 'leave', person: me.id })}>
          <T pt={`Tirar ${me.name} da mesa`} en={`Remove ${me.name} from the table`} es={`Sacar a ${me.name} de la mesa`} />
        </button>
      )}
    </details>
  )
}
