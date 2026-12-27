import { useState } from 'react'
import { tablesPerGroup } from '../lib/sample.ts'
import { T, useLocale } from '../locale.tsx'

/** Conta de amostra dentro da frase. Os números são premissas de quem lê. */
export function PilotSize() {
  const { l, number } = useLocale()
  const [before, setBefore] = useState(20)
  const [after, setAfter] = useState(30)
  const [perNight, setPerNight] = useState(12)
  const need = tablesPerGroup(before / 100, after / 100)
  const nights = Math.ceil((need * 2) / perNight)
  const field = (id: string, label: string, value: number, set: (n: number) => void, max: number) => (
    <label className="blank">
      <span className="sr">{label}</span>
      <input id={id} type="number" inputMode="numeric" min={1} max={max} value={value} onChange={(e) => set(Math.max(1, Math.min(max, Math.round(Number(e.target.value)) || 1)))} />
    </label>
  )
  return (
    <div className="pilot-size">
      <p>
        {l === 'pt' ? (
          <>
            Se hoje {field('antes', 'Mesas que fazem o segundo pedido pelo aplicativo hoje, em porcentagem', before, setBefore, 99)}% das mesas fazem o segundo pedido pelo aplicativo e eu espero chegar a{' '}
            {field('depois', 'Porcentagem esperada', after, setAfter, 99)}%, com {field('noite', 'Mesas por noite', perNight, setPerNight, 500)} mesas por noite, preciso de
          </>
        ) : (
          <>
            If {field('antes', 'Tables placing a second order in the app today, as a percentage', before, setBefore, 99)}% of tables place a second order in the app today and I expect to reach{' '}
            {field('depois', 'Expected percentage', after, setAfter, 99)}%, with {field('noite', 'Tables per night', perNight, setPerNight, 500)} tables per night, I need
          </>
        )}
      </p>
      <p className="answer" aria-live="polite">
        {Number.isFinite(need) ? (
          <T
            pt={`${number(need)} mesas em cada grupo, ou ${number(nights)} noites de um restaurante.`}
            en={`${number(need)} tables in each group, or ${number(nights)} nights at one restaurant.`}
          />
        ) : (
          <T pt="Sem diferença esperada, não há o que medir." en="With no expected difference, there is nothing to measure." />
        )}
      </p>
      <p>
        <T
          pt="É por isso que eu não prometeria resultado de venda com um restaurante só. O primeiro piloto serve para provar segurança e operação. O efeito no pedido só dá para medir com vários."
          en="That is why I would not promise a sales result from a single restaurant. The first pilot is there to prove safety and operations. The effect on orders can only be measured with several."
        />
      </p>
      <p className="note">
        <T pt="Teste bilateral de duas proporções, 5% de significância e 80% de poder. As taxas são premissas, não dados do iFood." en="Two-sided test of two proportions, 5% significance and 80% power. The rates are assumptions, not iFood data." />
      </p>
    </div>
  )
}
