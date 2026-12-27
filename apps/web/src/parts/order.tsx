import { useState } from 'react'
import type { Locale } from '@mesa/core'
import { decideAudience } from '../lib/reading.ts'
import { T, useLocale } from '../locale.tsx'
import { useTable } from '../table.tsx'

const TRY: Record<Locale, string[]> = {
  pt: ['Troca o camarão por frango a passarinho', 'Dois nhoques pra Marina e pro João', 'Uma feijoada pra mesa'],
  en: ['Swap the shrimp for fried chicken', 'Two gnocchi for Marina and João', 'Feijoada for the table'],
}

/** O campo do pedido. Uma frase por vez, como em uma conversa. */
export function OrderField({ examples = TRY }: { examples?: Record<Locale, string[]> }) {
  const { l } = useLocale()
  const { act, canUndo, host } = useTable()
  const [text, setText] = useState('')
  const say = (s: string) => {
    if (!s.trim()) return
    act({ do: 'say', text: s.trim() })
    setText('')
  }
  return (
    <div className="order">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          say(text)
        }}
      >
        <label htmlFor="pedido">
          <T pt={`${host.name} pede pela mesa`} en={`${host.name} is ordering for the table`} />
        </label>
        <input
          id="pedido"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={l === 'pt' ? 'Escreva como você falaria' : 'Write it the way you would say it'}
          autoComplete="off"
          enterKeyHint="send"
          maxLength={240}
        />
        <button type="submit">
          <T pt="Pedir" en="Order" />
        </button>
      </form>
      <p className="examples">
        <span>
          <T pt="Ou tente:" en="Or try:" />
        </span>
        {examples[l].map((s) => (
          <button key={s} type="button" onClick={() => say(s)}>
            {s}
          </button>
        ))}
        {canUndo && (
          <button type="button" className="quiet" onClick={() => act({ do: 'undo' })}>
            <T pt="Desfazer" en="Undo" />
          </button>
        )}
        {canUndo && (
          <button type="button" className="quiet" onClick={() => act({ do: 'restart', locale: l })}>
            <T pt="Voltar ao começo" en="Start over" />
          </button>
        )}
      </p>
    </div>
  )
}

/** A última frase, com o que foi lido embaixo de cada pedaço. */
export function Reading() {
  const { l } = useLocale()
  const table = useTable()
  const { said, people, hostId, order } = table
  if (!said) return null
  const { text, reading } = said

  const pieces: { from: number; to: number; kind: 'item' | 'who' | 'missing'; note: string }[] = []
  for (const x of reading.intents) {
    const [first, ...rest] = x.spans
    const line = order.lines.find((o) => said.lines.includes(o.id) && o.item === x.item)
    if (first) {
      const qty = line?.qty ?? x.qty
      const note =
        x.op === 'remove'
          ? l === 'pt' ? 'sai do pedido' : 'leaves the order'
          : x.each
            ? l === 'pt' ? 'um por pessoa' : 'one each'
            : x.qty === null
              ? l === 'pt' ? `calculei ${qty ?? 1}` : `worked out ${qty ?? 1}`
              : `${x.qty}`
      pieces.push({ from: first[0], to: first[1], kind: 'item', note })
    }
    const who = decideAudience(x, people, hostId)
    rest.forEach((s, i) => {
      if (pieces.some((p) => p.from === s[0])) return
      pieces.push({ from: s[0], to: s[1], kind: 'who', note: i === 0 ? (l === 'pt' ? `${who} ${who === 1 ? 'pessoa' : 'pessoas'}` : `${who} ${who === 1 ? 'person' : 'people'}`) : l === 'pt' ? 'fica fora' : 'left out' })
    })
  }
  for (const u of reading.unresolved)
    pieces.push({ from: u.span[0], to: u.span[1], kind: 'missing', note: u.reason === 'person' ? (l === 'pt' ? 'não está na mesa' : 'not at the table') : l === 'pt' ? 'não está no cardápio' : 'not on the menu' })
  pieces.sort((a, b) => a.from - b.from)

  const out: React.ReactNode[] = []
  let at = 0
  for (const p of pieces) {
    if (p.from < at) continue
    if (p.from > at) out.push(text.slice(at, p.from))
    out.push(
      <span key={p.from} className={`read ${p.kind}`}>
        <span>{text.slice(p.from, p.to)}</span>
        <small>{p.note}</small>
      </span>,
    )
    at = p.to
  }
  out.push(text.slice(at))

  return (
    <p className="reading" lang={l === 'pt' ? 'pt-BR' : 'en'}>
      {out}
    </p>
  )
}
