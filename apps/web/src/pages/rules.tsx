import { useState } from 'react'
import { decide, explain, LEVEL, LEVELS, list, matchText, RULES, SECTION, SOURCES, VENUES, venueById, type Section as MenuSection } from '@mesa/core'
import { T, useLocale } from '../locale.tsx'

const DOES = {
  lock: { pt: 'Trava. Ninguém libera, nem a própria pessoa.', en: 'Locks. Nobody can undo it, not even the person.', es: 'Bloquea. Nadie lo libera, ni la propia persona.' },
  ask: { pt: 'Pergunta. A pessoa fica fora até aceitar, prato por prato.', en: 'Asks. The person stays out until they accept, dish by dish.', es: 'Pregunta. La persona queda fuera hasta aceptar, plato por plato.' },
  suggest: { pt: 'Sugere. A pessoa fica fora por padrão e entra com um toque.', en: 'Suggests. The person starts out and joins with one tap.', es: 'Sugiere. La persona queda fuera por defecto y entra con un toque.' },
}
const SECTIONS: MenuSection[] = ['share', 'main', 'side', 'dessert', 'alcohol', 'soft']

/** As regras com a base de cada uma, e um cardápio para ver o efeito. */
export function Rules() {
  const { t, l } = useLocale()
  const [needs, setNeeds] = useState<string[]>(['allergy.crustaceans', 'diet.noLactose'])
  const [venueId, setVenue] = useState('quintal')
  const [open, setOpen] = useState(false)
  const venue = venueById(venueId)
  const toggle = (id: string) => setNeeds((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]))
  const decided = venue.items.map((item) => ({ item, ...decide({ needs }, item) }))
  const free = decided.filter((d) => d.verdict === 'in').length

  return (
    <main className="page">
      <header className="page-head">
        <h1>
          <T pt="As 43 regras" en="The 43 rules" es="Las 43 reglas" />
        </h1>
        <p>
          <T
            pt="Marque uma ou mais e veja o que muda no cardápio. Quando duas regras valem para o mesmo prato, a mais forte decide."
            en="Check one or more and see what changes on the menu. When two rules apply to the same dish, the stronger one decides."
            es="Marque una o más y vea lo que cambia en el menú. Cuando dos reglas valen para el mismo plato, decide la más fuerte."
          />
        </p>
      </header>
      <div className="rules">
        <div>
          {LEVELS.map((level) => {
            const some = RULES.filter((r) => r.level === level)
            const behavior = some[0]?.behavior ?? 'suggest'
            return (
              <section key={level}>
                <h2>{t(LEVEL[level])}</h2>
                <p>{t(DOES[behavior])}</p>
                <ul>
                  {some.map((r) => (
                    <li key={r.id}>
                      <label>
                        <input type="checkbox" checked={needs.includes(r.id)} onChange={() => toggle(r.id)} />
                        <span>{t(r.label)}</span>
                      </label>
                      <p>
                        {t(r.basis)}{' '}
                        {r.sources?.map((s, i) => (
                          <span key={s}>
                            {i > 0 && '; '}
                            <a className="source" href={SOURCES[s].url}>
                              {t(SOURCES[s].label)}
                            </a>
                          </span>
                        ))}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
        <aside className="effect">
          <div className="effect-head">
            <label className="field">
              <span>
                <T pt="Cardápio" en="Menu" es="Menú" />
              </span>
              <select value={venueId} onChange={(e) => setVenue(e.target.value)}>
                {VENUES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </label>
            <p aria-live="polite">
              <T pt={`${free} de ${venue.items.length} liberados`} en={`${free} of ${venue.items.length} available`} es={`${free} de ${venue.items.length} disponibles`} />
            </p>
            <button type="button" className="effect-toggle" aria-expanded={open} aria-controls="pratos" onClick={() => setOpen(!open)}>
              {open ? <T pt="Fechar" en="Close" es="Cerrar" /> : <T pt="Pratos" en="Dishes" es="Platos" />}
            </button>
          </div>
          <div id="pratos" className={`effect-list${open ? ' open' : ''}`}>
          {SECTIONS.map((s) => {
            const some = decided.filter((d) => d.item.section === s)
            if (!some.length) return null
            return (
              <section key={s}>
                <h3>{t(SECTION[s])}</h3>
                <ul>
                  {some.map(({ item, verdict, hits }) => (
                    <li key={item.id} className={verdict} title={hits.map((h) => t(explain(h, item))).join(' ')}>
                      <span>{t(item.name)}</span>
                      {verdict !== 'in' && (
                        <small>
                          {verdict === 'lock' ? <T pt="Trava" en="Locks" es="Bloquea" /> : verdict === 'ask' ? <T pt="Pergunta" en="Asks" es="Pregunta" /> : <T pt="Sugere" en="Suggests" es="Sugiere" />}
                          {': '}
                          {list([...new Set(hits.flatMap((h) => h.because.map((m) => matchText(m, item)[l])))], l)}
                        </small>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
          </div>
        </aside>
      </div>
    </main>
  )
}
