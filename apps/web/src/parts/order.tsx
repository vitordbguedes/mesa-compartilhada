import { useState } from 'react'
import type { Locale } from '@mesa/core'
import { explain } from '../lib/reading.ts'
import { T, say, useLocale } from '../locale.tsx'
import { useTable } from '../table.tsx'

const TRY: Record<Locale, string[]> = {
  pt: ['Troca o camarão por frango a passarinho', 'Dois nhoques pra Marina e pro João', 'Uma feijoada pra mesa'],
  en: ['Swap the shrimp for fried chicken', 'Two gnocchi for Marina and João', 'Feijoada for the table'],
  es: ['Cambia las gambas por pollo frito', 'Dos ñoquis para Marina y João', 'Una paella para la mesa'],
}

/** O campo do pedido. Uma frase por vez, como em uma conversa. */
export function OrderField({ examples = TRY }: { examples?: Record<Locale, string[]> }) {
  const { l } = useLocale()
  const { act, canUndo, host } = useTable()
  const [text, setText] = useState('')
  const sayOrder = (s: string) => {
    if (!s.trim()) return
    act({ do: 'say', text: s.trim(), locale: l })
    setText('')
  }
  return (
    <div className="order">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          sayOrder(text)
          // no celular o teclado cobre a mesa: depois do pedido ele sai da frente
          if (matchMedia('(pointer: coarse)').matches) (document.activeElement as HTMLElement | null)?.blur()
        }}
      >
        <label htmlFor="pedido">
          <T pt={`${host.name} pede pela mesa`} en={`${host.name} is ordering for the table`} es={`${host.name} pide por la mesa`} />
        </label>
        <input
          id="pedido"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={say(l, 'Escreva como você falaria', 'Write it the way you would say it', 'Escríbalo como lo diría')}
          autoComplete="off"
          enterKeyHint="send"
          maxLength={240}
        />
        <button type="submit">
          <T pt="Pedir" en="Order" es="Pedir" />
        </button>
      </form>
      <p className="examples">
        <span>
          <T pt="Ou tente:" en="Or try:" es="O pruebe:" />
        </span>
        {examples[l].map((s) => (
          <button key={s} type="button" onClick={() => sayOrder(s)}>
            {s}
          </button>
        ))}
        {canUndo && (
          <button type="button" className="quiet" onClick={() => act({ do: 'undo' })}>
            <T pt="Desfazer" en="Undo" es="Deshacer" />
          </button>
        )}
        {canUndo && (
          <button type="button" className="quiet" onClick={() => act({ do: 'restart', locale: l })}>
            <T pt="Voltar ao começo" en="Start over" es="Volver al inicio" />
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
  const { text } = said

  const pieces = explain(said, order, people, hostId, l)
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
    <p className="reading" lang={l === 'pt' ? 'pt-BR' : l === 'es' ? 'es' : 'en'}>
      {out}
    </p>
  )
}
