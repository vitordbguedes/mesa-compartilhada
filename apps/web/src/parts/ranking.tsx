import { useState } from 'react'
import { list, rankVenues, SAMPLE_HOME } from '@mesa/core'
import { T, say, useLocale } from '../locale.tsx'

const MAX = 10

/** Cada ponto é uma pessoa. A posição é quantos pratos daquele restaurante ela pode pedir. */
export function Ranking() {
  const { t, l, number } = useLocale()
  const [by, setBy] = useState<'mean' | 'worst'>('worst')
  const ranks = rankVenues('home', SAMPLE_HOME, by)
  const name = (id: string) => SAMPLE_HOME.find((p) => p.id === id)?.name ?? id
  const top = ranks[0]
  const tip = (who: string[], n: number) => `${list(who.map(name), l)}: ${n} ${n === 1 ? say(l, 'prato', 'dish', 'plato') : say(l, 'pratos', 'dishes', 'platos')}`
  return (
    <figure className="ranking">
      <div className="faults" role="group" aria-label={say(l, 'Ordenar por', 'Sort by', 'Ordenar por')}>
        <button type="button" aria-pressed={by === 'mean'} onClick={() => setBy('mean')}>
          <T pt="Pela média da mesa" en="By the table average" es="Por la media de la mesa" />
        </button>
        <button type="button" aria-pressed={by === 'worst'} onClick={() => setBy('worst')}>
          <T pt="Por quem tem menos opção" en="By the person with fewest options" es="Por quien tiene menos opciones" />
        </button>
      </div>
      <figcaption>
        <T pt="Pratos que cada uma das 8 pessoas pode pedir, por restaurante" en="Dishes each of the 8 people can order, by restaurant" es="Platos que cada una de las 8 personas puede pedir, por restaurante" />
      </figcaption>
      <table>
        <thead>
          <tr>
            <th scope="col">
              <T pt="Restaurante" en="Restaurant" es="Restaurante" />
            </th>
            <td className="axis" aria-hidden="true">
              <div>
                {[0, 2, 4, 6, 8, 10].map((n) => (
                  <span key={n} style={{ left: `${(n / MAX) * 100}%`, '--lean': `${(n / MAX) * -100}%` } as React.CSSProperties}>
                    {n}
                  </span>
                ))}
              </div>
            </td>
            <th scope="col" className="num">
              <T pt="Média" en="Average" es="Media" />
            </th>
            <th scope="col" className="num">
              <T pt="Menor" en="Fewest" es="Menos" />
            </th>
          </tr>
        </thead>
        <tbody>
          {ranks.map((r) => {
            const stacks = new Map<number, string[]>()
            for (const [id, n] of Object.entries(r.options)) stacks.set(n, [...(stacks.get(n) ?? []), id])
            return (
              <tr key={r.venue.id} className={r === top ? 'first' : undefined}>
                <th scope="row">
                  {r.venue.name}
                  <span>{t(r.venue.kind)}</span>
                </th>
                <td className="plot">
                  <div>
                    <i className="range" style={{ left: `${(r.min / MAX) * 100}%`, right: `${100 - (Math.max(...Object.values(r.options)) / MAX) * 100}%` }} />
                    {[...stacks].map(([n, who]) => (
                      <span
                        key={n}
                        className={`dot${n === r.min ? ' fewest' : ''}`}
                        style={{ left: `${(n / MAX) * 100}%`, '--lean': `${(n / MAX) * -100}%` } as React.CSSProperties}
                        tabIndex={0}
                        onClick={(e) => e.currentTarget.focus()}
                        role="img"
                        aria-label={tip(who, n)}
                        data-tip={tip(who, n)}
                      >
                        {who.length > 1 ? who.length : ''}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="num">{number(r.mean, 1)}</td>
                <td className="num">
                  {r.min}
                  <span>{r.worst.length > 2 ? say(l, `${r.worst.length} pessoas`, `${r.worst.length} people`, `${r.worst.length} personas`) : list(r.worst.map(name), l)}</span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="lesson">
        {top && (
          <T
            pt={
              by === 'mean'
                ? `Pela média ganha ${top.venue.name}. ${list(top.worst.map(name), 'pt')} teria só ${top.min} pratos.`
                : `Assim ganha ${top.venue.name}. Ninguém fica com menos de ${top.min} pratos.`
            }
            en={
              by === 'mean'
                ? `By the average, ${top.venue.name} wins. ${list(top.worst.map(name), 'en')} would have only ${top.min} dishes.`
                : `This way ${top.venue.name} wins. Nobody has fewer than ${top.min} dishes.`
            }
            es={
              by === 'mean'
                ? `Por la media gana ${top.venue.name}. ${list(top.worst.map(name), 'es')} tendría solo ${top.min} platos.`
                : `Así gana ${top.venue.name}. Nadie queda con menos de ${top.min} platos.`
            }
          />
        )}
      </p>
    </figure>
  )
}
