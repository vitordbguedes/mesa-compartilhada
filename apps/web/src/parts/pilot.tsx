import { useState } from 'react'
import { tablesPerGroup } from '../lib/sample.ts'
import { T, useLocale } from '../locale.tsx'

/** Conta de amostra dentro da frase. Os números são premissas de quem lê. */
export function PilotSize() {
  const { l, number } = useLocale()
  const [before, setBefore] = useState(20)
  const [after, setAfter] = useState(30)
  const [perNight, setPerNight] = useState(12)
  const [draft, setDraft] = useState<{ id: string; text: string } | null>(null)
  const need = tablesPerGroup(before / 100, after / 100)
  const nights = Math.ceil((need * 2) / perNight)
  const field = (id: string, label: string, value: number, set: (n: number) => void, max: number) => (
    <label className="blank">
      <span className="sr">{label}</span>
      {/* apagar tudo para escrever outro número é permitido: a conta espera, e ao sair o campo volta a ter valor */}
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        value={draft?.id === id ? draft.text : value}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => {
          const text = e.target.value
          setDraft({ id, text })
          if (Number(text) >= 1) set(Math.min(max, Math.round(Number(text))))
        }}
        onBlur={() => setDraft(null)}
      />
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
        ) : l === 'es' ? (
          <>
            Si hoy {field('antes', 'Mesas que hacen el segundo pedido por la aplicación hoy, en porcentaje', before, setBefore, 99)}% de las mesas hacen el segundo pedido por la aplicación y espero llegar a{' '}
            {field('depois', 'Porcentaje esperado', after, setAfter, 99)}%, con {field('noite', 'Mesas por noche', perNight, setPerNight, 500)} mesas por noche, necesito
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
            es={`${number(need)} mesas en cada grupo, o ${number(nights)} noches de un restaurante.`}
          />
        ) : (
          <T pt="Sem diferença esperada, não há o que medir." en="With no expected difference, there is nothing to measure." es="Sin diferencia esperada, no hay nada que medir." />
        )}
      </p>
      <p>
        <T
          pt="É por isso que eu não prometeria resultado de venda com um restaurante só. O primeiro piloto serve para provar segurança e operação. O efeito no pedido só dá para medir com vários."
          en="That is why I would not promise a sales result from a single restaurant. The first pilot is there to prove safety and operations. The effect on orders can only be measured with several."
          es="Por eso no prometería un resultado de ventas con un solo restaurante. El primer piloto sirve para probar seguridad y operación. El efecto en el pedido solo se puede medir con varios."
        />
      </p>
      <p className="note">
        <T pt="Teste bilateral de duas proporções, 5% de significância e 80% de poder. As taxas são premissas, não dados do iFood." en="Two-sided test of two proportions, 5% significance and 80% power. The rates are assumptions, not iFood data." es="Prueba bilateral de dos proporciones, 5% de significancia y 80% de potencia. Las tasas son premisas, no datos de iFood." />
      </p>
    </div>
  )
}
