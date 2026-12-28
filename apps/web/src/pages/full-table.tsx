import { useState } from 'react'
import { list, rankVenues, type Locale, type Scene } from '@mesa/core'
import { T, say, useLocale } from '../locale.tsx'
import { useTable } from '../table.tsx'
import { useMedia } from '../use-media.ts'
import { Board, Hungry, Legend } from '../parts/board.tsx'
import { KitchenCopy, KitchenLine, KitchenSteps } from '../parts/kitchen.tsx'
import { Menu } from '../parts/menu.tsx'
import { OrderField, Reading } from '../parts/order.tsx'
import { Profile } from '../parts/profile.tsx'
import { SelfCopy } from '../parts/self.tsx'

const TRY: Record<Scene, Record<Locale, string[]>> = {
  bar: {
    pt: ['Duas porções de batata rústica pra mesa, menos o Ruan', 'Uma água pra cada um', 'Tira o balde'],
    en: ['Two rustic potatoes for the table except Ruan', 'One water for each', 'Remove the bucket'],
    es: ['Two rustic potatoes for the table except Ruan', 'One water for each', 'Remove the bucket'],
  },
  home: {
    pt: ['Dois homus pra mesa', 'Uma esfiha de carne pra cada um', 'Tira o mezze'],
    en: ['Two hummus for the table', 'One beef pie for each', 'Remove the mezze'],
    es: ['Two hummus for the table', 'One beef pie for each', 'Remove the mezze'],
  },
}

/** A mesa inteira: cenário, restaurante, pessoas, perfis, cardápio, cozinha e conta. */
export function FullTable() {
  const { l, money, t } = useLocale()
  const table = useTable()
  const { scene, people, venue, settled, order, bill, act, nameOf } = table
  const wide = useMedia('(min-width: 1180px)')
  const down = useMedia('(max-width: 819px)')
  const [name, setName] = useState('')
  const ranks = rankVenues(scene, people)
  const here = ranks.find((r) => r.venue.id === venue.id)

  return (
    <main className="full">
      <header className="setup">
        <h1>
          <T pt={`Mesa de ${people.length}`} en={`Table of ${people.length}`} es={`Mesa de ${people.length}`} />
        </h1>
        <div className="choices" role="group" aria-label={say(l, 'Situação', 'Setting', 'Situación')}>
          <button type="button" aria-pressed={scene === 'bar'} onClick={() => scene !== 'bar' && act({ do: 'scene', scene: 'bar', locale: l })}>
            <T pt="No bar" en="At the bar" es="En el bar" />
          </button>
          <button type="button" aria-pressed={scene === 'home'} onClick={() => scene !== 'home' && act({ do: 'scene', scene: 'home', locale: l })}>
            <T pt="Jantar em casa" en="Dinner at home" es="Cena en casa" />
          </button>
          <button type="button" onClick={() => act({ do: 'shuffle', seed: Math.floor(Math.random() * 100000) })}>
            <T pt="Sortear outra mesa" en="Draw another table" es="Sortear otra mesa" />
          </button>
        </div>
        <label className="field">
          <span>
            <T pt="Restaurante, do que melhor atende quem tem menos opção" en="Restaurant, starting with the best for the person with fewest options" es="Restaurante, empezando por el que mejor atiende a quien tiene menos opciones" />
          </span>
          <select value={venue.id} onChange={(e) => act({ do: 'venue', venue: e.target.value })}>
            {ranks.map((r) => (
              <option key={r.venue.id} value={r.venue.id}>
                {r.venue.name}, {t(r.venue.kind).toLowerCase()}: {say(l, `mínimo de ${r.min} pratos por pessoa`, `at least ${r.min} dishes per person`, `mínimo de ${r.min} ${r.min === 1 ? 'plato' : 'platos'} por persona`)}
              </option>
            ))}
          </select>
        </label>
        {here && here.min === 0 && (
          <p className="ribbon">
            <T pt={`Aqui ${list(here.worst.map(nameOf), 'pt')} não tem o que pedir.`} en={`Here ${list(here.worst.map(nameOf), 'en')} has nothing to order.`} es={`Aquí ${list(here.worst.map(nameOf), 'es')} no tiene qué pedir.`} />
          </p>
        )}
        <form
          className="join"
          onSubmit={(e) => {
            e.preventDefault()
            if (!name.trim()) return
            act({ do: 'join', name: name.trim().slice(0, 14) })
            setName('')
          }}
        >
          <label className="field">
            <span>
              <T pt="Chegou mais alguém?" en="Someone else arrived?" es="¿Llegó alguien más?" />
            </span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={14} placeholder={say(l, 'Nome', 'Name', 'Nombre')} autoComplete="off" />
          </label>
          <button type="submit" disabled={people.length >= 14}>
            <T pt="Sentar" en="Sit down" es="Sentarse" />
          </button>
        </form>
      </header>

      <OrderField examples={TRY[scene]} />
      <Reading />
      {settled.length > 0 && (
        <Board
          kitchen={wide ? (line) => <KitchenLine line={line} /> : undefined}
          kitchenFoot={<KitchenSteps />}
          under={(s) => (
            <span className="stepper">
              <button type="button" aria-label={say(l, `Menos ${t(s.item.name)}`, `Fewer ${t(s.item.name)}`, `Menos ${t(s.item.name)}`)} onClick={() => (s.line.qty > 1 ? act({ do: 'qty', line: s.line.id, qty: s.line.qty - 1 }) : act({ do: 'drop', line: s.line.id }))}>
                −
              </button>
              <span>{s.line.qty}</span>
              <button type="button" aria-label={say(l, `Mais ${t(s.item.name)}`, `More ${t(s.item.name)}`, `Más ${t(s.item.name)}`)} onClick={() => act({ do: 'qty', line: s.line.id, qty: s.line.qty + 1 })}>
                +
              </button>
              <button type="button" className="quiet" onClick={() => act({ do: 'drop', line: s.line.id })}>
                <T pt="Tirar" en="Remove" es="Quitar" />
              </button>
            </span>
          )}
          onSeat={(s, person, stop) => (stop === 'pass' || stop === 'in' ? act({ do: 'include', line: s.line.id, person }) : act({ do: 'select', person }))}
        />
      )}
      {(down || settled.length === 0) && (
        <div className="hungry-down">
          <Hungry l={l} />
        </div>
      )}
      <SelfCopy>
        <Profile />
      </SelfCopy>
      {!wide && settled.length > 0 && <KitchenCopy />}
      <div className="under-table">
        <Legend />
        <p>
          <T pt="Toque em um lugar para incluir ou tirar alguém do prato. Quem a regra pulou só entra se aceitar, na própria via." en="Tap a seat to include or remove someone. People the rule skipped only join by accepting, on their own copy." es="Toque un asiento para incluir o quitar a alguien del plato. Quien la regla saltó solo entra si acepta, en su propia copia." />
        </p>
      </div>

      <section className="table-bill">
        <h2>
          <T pt="Conta da mesa" en="Table bill" es="Cuenta de la mesa" />
        </h2>
        <dl className="sheet">
          <div>
            <dt>
              <T pt="Itens" en="Items" es="Ítems" />
            </dt>
            <dd>{money(bill.items)}</dd>
          </div>
          {bill.discount > 0 && (
            <div>
              <dt>
                <T pt="Desconto por quantidade" en="Quantity discount" es="Descuento por cantidad" />
              </dt>
              <dd>−{money(bill.discount)}</dd>
            </div>
          )}
          {bill.delivery > 0 && (
            <div>
              <dt>
                <T pt="Entrega" en="Delivery" es="Entrega" />
              </dt>
              <dd>{money(bill.delivery)}</dd>
            </div>
          )}
          <div>
            <dt>
              <T pt="Serviço" en="Service" es="Servicio" />
            </dt>
            <dd>
              <span className="choices">
                {[0, 10, 12].map((n) => (
                  <button key={n} type="button" aria-pressed={(order.tip ?? 0) === n} onClick={() => act({ do: 'tip', tip: n })}>
                    {n}%
                  </button>
                ))}
              </span>
              {money(bill.tip)}
            </dd>
          </div>
          <div>
            <dt>
              <T pt="Total" en="Total" es="Total" />
            </dt>
            <dd>
              <strong>{money(bill.total)}</strong>
            </dd>
          </div>
        </dl>
      </section>
      <Menu />
    </main>
  )
}
