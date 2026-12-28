import { useState } from 'react'
import { decide, SECTION, type Section as MenuSection } from '@mesa/core'
import { T, useLocale } from '../locale.tsx'
import { useTable } from '../table.tsx'

const SECTIONS: MenuSection[] = ['share', 'main', 'side', 'dessert', 'alcohol', 'soft']
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** O cardápio mostra quantas pessoas podem comer cada prato. Não mostra quais. */
export function Menu() {
  const { t, l, money } = useLocale()
  const { venue, people, act, order } = useTable()
  const [find, setFind] = useState('')
  const wanted = plain(find.trim())
  const items = venue.items.filter((i) => !wanted || plain(`${i.name.pt} ${i.name.en} ${i.name.es} ${i.about[l]}`).includes(wanted))
  return (
    <section className="menu">
      <header>
        <h2>
          <T pt={`Cardápio do ${venue.name}`} en={`Menu at ${venue.name}`} es={`Menú de ${venue.name}`} />
        </h2>
        <label className="field">
          <span>
            <T pt="Procurar prato" en="Find a dish" es="Buscar un plato" />
          </span>
          <input type="search" value={find} onChange={(e) => setFind(e.target.value)} />
        </label>
      </header>
      {SECTIONS.map((s) => {
        const some = items.filter((i) => i.section === s)
        if (!some.length) return null
        return (
          <div key={s} className="menu-section">
            <h3>{t(SECTION[s])}</h3>
            <ul>
              {some.map((i) => {
                const can = people.filter((p) => decide(p, i).verdict === 'in').length
                const there = order.lines.some((x) => x.item === i.id)
                return (
                  <li key={i.id}>
                    <p>
                      <strong>{t(i.name)}</strong>
                      <span>{money(i.price)}</span>
                    </p>
                    <p className="about">{t(i.about)}</p>
                    <p>
                      <span className={can === 0 ? 'ribbon' : undefined}>
                        <T pt={`${can} de ${people.length} podem`} en={`${can} of ${people.length} can have it`} es={`${can} de ${people.length} pueden`} />
                      </span>
                      <button type="button" disabled={can === 0 || there} onClick={() => act({ do: 'add', item: i.id })}>
                        {there ? <T pt="Na mesa" en="On the table" es="En la mesa" /> : <T pt="Pedir para a mesa" en="Order for the table" es="Pedir para la mesa" />}
                      </button>
                    </p>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
      {items.length === 0 && (
        <p>
          <T pt="Nenhum prato com esse nome." en="No dish with that name." es="Ningún plato con ese nombre." />
        </p>
      )}
    </section>
  )
}
