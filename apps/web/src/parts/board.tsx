import type { ReactNode } from 'react'
import { list, type Locale, type Mark, type SettledLine } from '@mesa/core'
import { T, useLocale } from '../locale.tsx'
import { useTable } from '../table.tsx'
import { useMedia } from '../use-media.ts'
import { Track, type Stop } from './track.tsx'

const SAYS: Record<Mark | 'pass', { pt: string; en: string; es: string }> = {
  in: { pt: 'recebe', en: 'gets it', es: 'lo recibe' },
  out: { pt: 'fora', en: 'out', es: 'fuera' },
  asked: { pt: 'esperando resposta', en: 'waiting for an answer', es: 'esperando respuesta' },
  pass: { pt: 'não foi pedido para esta pessoa', en: 'not ordered for this person', es: 'no se pidió para esta persona' },
}

interface Props {
  /** a cozinha lê a linha: conteúdo da última coluna */
  kitchen?: (line: SettledLine) => ReactNode
  kitchenFoot?: ReactNode
  /** controles embaixo do nome do prato */
  under?: (line: SettledLine) => ReactNode
  /** o que acontece ao tocar em um lugar; sem isso, o lugar não é botão */
  onSeat?: (line: SettledLine, person: string, stop: Stop) => void
}

/** 1ª via. Mostra quem está em cada prato. Não mostra o motivo, nem no HTML. */
export function Board({ kitchen, kitchenFoot, under, onSeat }: Props) {
  const { l, t } = useLocale()
  const table = useTable()
  const { people, settled, selected, act } = table
  const down = useMedia('(max-width: 819px)')

  const stopOf = (s: SettledLine, person: string): Stop => s.seats[person]?.mark ?? 'pass'
  const lastOf = (s: SettledLine) => people.findLastIndex((p) => s.seats[p.id])
  const cell = (s: SettledLine, i: number) => {
    const person = people[i]?.id ?? ''
    const stop = stopOf(s, person)
    const last = lastOf(s)
    const inner = (
      <>
        <Track stop={stop} last={i === last} after={i > last} down={down} index={i} />
        <span className="sr">{t(SAYS[stop])}</span>
      </>
    )
    return (
      <td key={`${s.line.id}-${person}`} className={person === selected ? 'chosen' : undefined}>
        {onSeat ? (
          <button type="button" className="cell" onClick={() => onSeat(s, person, stop)}>
            {inner}
          </button>
        ) : (
          inner
        )}
      </td>
    )
  }
  const seat = (id: string, name: string, i: number) => (
    <button type="button" className="seat" aria-pressed={id === selected} onClick={() => act({ do: 'select', person: id })}>
      <span className="seat-number">{i + 1}</span> <span>{name}</span>
    </button>
  )
  const label = (s: SettledLine) => (
    <>
      <span className="dish">{t(s.item.name)}</span>
      {under ? under(s) : <span className="portion">{s.line.qty} × {s.item.serves > 1 ? <T pt={`serve ${s.item.serves}`} en={`serves ${s.item.serves}`} es={`sirve a ${s.item.serves}`} /> : <T pt="individual" en="single" es="individual" />}</span>}
    </>
  )
  const caption = <T pt="1ª via: quem está em cada prato" en="Copy 1: who is on each dish" es="1.ª copia: quién está en cada plato" />

  if (down)
    return (
      <div className="board-scroll">
        <table className="board board-down" style={{ '--dishes': settled.length } as React.CSSProperties}>
          <caption>{caption}</caption>
          <thead>
            <tr>
              <td />
              {settled.map((s) => (
                <th key={s.line.id} scope="col">
                  {label(s)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {people.map((p, i) => (
              <tr key={p.id} className={p.id === selected ? 'chosen' : undefined}>
                <th scope="row">{seat(p.id, p.name, i)}</th>
                {settled.map((s) => cell(s, i))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )

  return (
    <table className="board">
      <caption>{caption}</caption>
      <colgroup>
        <col className="col-dish" />
        <col span={people.length} />
        {kitchen && <col className="col-kitchen" />}
      </colgroup>
      <thead>
        <tr>
          <td />
          {people.map((p, i) => (
            <th key={p.id} scope="col" className={p.id === selected ? 'chosen' : undefined}>
              {seat(p.id, p.name, i)}
            </th>
          ))}
          {kitchen && (
            <th scope="col" className="kitchen copy-title">
              <T pt="2ª via: a cozinha lê a linha" en="Copy 2: the kitchen reads the row" es="2.ª copia: la cocina lee la fila" />
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {settled.map((s) => (
          <tr key={s.line.id}>
            <th scope="row">{label(s)}</th>
            {people.map((_, i) => cell(s, i))}
            {kitchen && <td className="kitchen">{kitchen(s)}</td>}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">
            <T pt="Sem prato" en="No food yet" es="Sin plato" />
          </th>
          {/* a coluna rosa precisa continuar até a 3ª via, então a célula é cortada em três */}
          <Foot people={people.length} at={people.findIndex((p) => p.id === selected)}>
            <Hungry l={l} />
          </Foot>
          {kitchen && <td className="kitchen">{kitchenFoot}</td>}
        </tr>
      </tfoot>
    </table>
  )
}

function Foot({ people, at, children }: { people: number; at: number; children: ReactNode }) {
  return (
    <td colSpan={people} className="hungry" style={{ '--at': at, '--of': people } as React.CSSProperties}>
      <div>{children}</div>
    </td>
  )
}

/** O mesmo rodapé, fora da tabela: no celular ele não cabe em uma célula. */
export function HungryBelow() {
  const { l } = useLocale()
  const { hungry, settled } = useTable()
  return (
    <div className="hungry-down">
      {settled.length > 0 && hungry.length > 0 && (
        <strong>
          <T pt="Sem prato:" en="No food yet:" es="Sin plato:" />
        </strong>
      )}
      <Hungry l={l} />
    </div>
  )
}

/** Quem ficou sem comida, e o menor número de pratos que resolve. */
function Hungry({ l }: { l: Locale }) {
  const { t } = useLocale()
  const { hungry, suggestion, nameOf, settled, act } = useTable()
  if (!settled.length) return <T pt="A mesa está vazia. Peça alguma coisa." en="The table is empty. Order something." es="La mesa está vacía. Pida algo." />
  if (!hungry.length) return <T pt="Todo mundo tem o que comer." en="Everyone has something to eat." es="Todo el mundo tiene qué comer." />
  const names = list(hungry.map((p) => p.name), l)
  return (
    <>
      <span>{names}.</span>{' '}
      {suggestion.items.map(({ item, feeds }) => (
        <button key={item.id} type="button" className="fix" onClick={() => act({ do: 'add', item: item.id })}>
          <T
            pt={feeds.length === hungry.length ? `Pedir ${item.name.pt.toLowerCase()}, que serve ${hungry.length > 1 ? `aos ${hungry.length}` : 'à pessoa'}` : `Pedir ${item.name.pt.toLowerCase()} para ${list(feeds.map(nameOf), 'pt')}`}
            en={feeds.length === hungry.length ? `Order ${item.name.en.toLowerCase()}, which works for ${hungry.length > 1 ? `all ${hungry.length}` : 'them'}` : `Order ${item.name.en.toLowerCase()} for ${list(feeds.map(nameOf), 'en')}`}
            es={feeds.length === hungry.length ? `Pedir ${item.name.es.toLowerCase()}, que sirve ${hungry.length > 1 ? `a los ${hungry.length}` : 'a la persona'}` : `Pedir ${item.name.es.toLowerCase()} para ${list(feeds.map(nameOf), 'es')}`}
          />
        </button>
      ))}
      {suggestion.left.length > 0 && (
        <span>
          {' '}
          {t({
            pt: `Este cardápio não tem prato para ${list(suggestion.left.map(nameOf), 'pt')}.`,
            en: `This menu has no dish for ${list(suggestion.left.map(nameOf), 'en')}.`,
            es: `Este menú no tiene plato para ${list(suggestion.left.map(nameOf), 'es')}.`,
          })}
        </span>
      )}
    </>
  )
}

/** O que cada marca quer dizer. As mesmas peças da mesa, paradas. */
export function Legend() {
  const items: { stop: Stop; pt: string; en: string; es: string }[] = [
    { stop: 'in', pt: 'recebe o prato', en: 'gets the dish', es: 'recibe el plato' },
    { stop: 'out', pt: 'a regra pulou esta pessoa', en: 'the rule skipped this person', es: 'la regla saltó a esta persona' },
    { stop: 'asked', pt: 'falta a pessoa responder', en: 'waiting for the person', es: 'falta que la persona responda' },
    { stop: 'pass', pt: 'não foi pedido para ela', en: 'not ordered for them', es: 'no se pidió para ella' },
  ]
  return (
    <ul className="legend">
      {items.map((x) => (
        <li key={x.stop}>
          <Track stop={x.stop} last={false} after={false} index={0} />
          <T pt={x.pt} en={x.en} es={x.es} />
        </li>
      ))}
    </ul>
  )
}
