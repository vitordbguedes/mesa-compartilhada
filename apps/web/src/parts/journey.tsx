import { useEffect, useMemo, useRef, useState } from 'react'
import { decide, RULES, STATION, type Text } from '@mesa/core'
import first from '../../../../evals/primeira-rodada.json'
import spanish from '../../../../evals/primeira-rodada-espanhol.json'
import simulation from '../../../../evals/simulacao.json'
import { explain } from '../lib/reading.ts'
import { say, T, useLocale } from '../locale.tsx'
import type { Journey as Stage, JourneyData } from '../scene/journey-scene.ts'
import { useTable } from '../table.tsx'
import { UPRIGHT } from '../use-media.ts'

const LEVELS = [...new Set(RULES.map((r) => r.level))]

/** O pedido que está na mesa, no formato que a cena desenha. */
function useJourneyData(): JourneyData {
  const { l, t, money } = useLocale()
  const { said, order, people, hostId, settled, bill, ticket, selected, nameOf, seatOf, view } = useTable()
  return useMemo(() => {
    const names = settled.map((s) => t(s.item.name))
    const sentence = said?.text ?? names.join(', ')
    const pieces = said
      ? explain(said, order, people, hostId, l).map((p) => ({ text: said.text.slice(p.from, p.to), note: p.note, kind: p.kind }))
      : settled.map((s) => ({ text: t(s.item.name), note: `${s.line.qty}`, kind: 'item' as const }))
    const acted = new Set(settled.flatMap(({ line, item }) => line.audience.flatMap((id) => decide(people.find((p) => p.id === id) ?? { needs: [] }, item).hits.map((h) => h.rule.id))))
    const mine = view(selected)
    return {
      sentence,
      pieces,
      cards: RULES.map((r) => ({ level: LEVELS.indexOf(r.level), hit: acted.has(r.id), name: t(r.label) })),
      table: [
        { kind: 'title', text: say(l, '1ª via, a mesa', 'Copy 1, the table', '1.ª copia, la mesa') },
        { kind: 'rule' },
        ...settled.slice(0, 5).map((s) => ({ kind: 'marks' as const, text: `${s.line.qty} ${t(s.item.name)}`, marks: people.map((p) => s.seats[p.id]?.mark ?? null) })),
        { kind: 'rule' },
        { kind: 'text', text: say(l, 'Total', 'Total', 'Total'), right: money(bill.total) },
        { kind: 'hatch', text: say(l, 'Por que alguém ficou fora', 'Why someone was left out', 'Por qué alguien quedó fuera') },
      ],
      kitchen: [
        { kind: 'title', text: say(l, '2ª via, a cozinha', 'Copy 2, the kitchen', '2.ª copia, la cocina') },
        { kind: 'rule' },
        ...ticket.lines.slice(0, 5).flatMap((x) => [
          { kind: 'print' as const, text: `${x.qty} ${t(x.name)}`, right: t(STATION[x.station]) },
          ...(x.keepAway.length ? [{ kind: 'red' as const, text: say(l, `NÃO SERVIR: LUGAR ${x.keepAway.join(', ')}`, `DO NOT SERVE: SEAT ${x.keepAway.join(', ')}`, `NO SERVIR: ASIENTO ${x.keepAway.join(', ')}`) }] : []),
        ]),
        { kind: 'rule' },
        { kind: 'hatch', text: say(l, 'Nomes e motivos', 'Names and reasons', 'Nombres y motivos') },
      ],
      self: [
        { kind: 'title', text: say(l, `3ª via, ${nameOf(selected)}`, `Copy 3, ${nameOf(selected)}`, `3.ª copia, ${nameOf(selected)}`) },
        { kind: 'soft', text: say(l, `Lugar ${seatOf(selected)}`, `Seat ${seatOf(selected)}`, `Asiento ${seatOf(selected)}`) },
        { kind: 'rule' },
        ...mine.lines.slice(0, 4).flatMap((x) => [
          { kind: 'text' as const, text: t(x.name) },
          x.mark === 'in'
            ? { kind: 'soft' as const, text: say(l, 'Você recebe', 'You get it', 'Usted lo recibe') }
            : { kind: 'red' as const, text: x.reasons[0] ? t(x.reasons[0]) : say(l, 'Você ficou fora', 'You were left out', 'Usted quedó fuera') },
        ]),
        { kind: 'rule' },
        { kind: 'text', text: say(l, 'A sua parte', 'Your share', 'Su parte'), right: money(mine.bill.total) },
      ],
      orders: simulation.orders,
      harmed: simulation.literal.orders,
    }
  }, [said, order, people, hostId, settled, bill, ticket, selected, nameOf, seatOf, view, l, t, money])
}

const TITLE: Text = { pt: 'Da frase à cozinha, camada por camada', en: 'From sentence to kitchen, layer by layer', es: 'De la frase a la cocina, capa por capa' }

export function Journey() {
  const { l, t, number } = useLocale()
  const data = useJourneyData()
  const { settled, people, host } = useTable()
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<Stage | null>(null)
  const latest = useRef(data)
  const [drawn, setDrawn] = useState(false)
  const [obey, setObey] = useState(true)
  latest.current = data

  useEffect(() => {
    const el = root.current
    const cv = canvas.current
    if (!el || !cv) return
    let gone = false
    let started = false
    const steps = [...el.querySelectorAll<HTMLElement>('.step')]
    /** a etapa é a que está no meio da faixa de leitura; entre duas, a cena fica no caminho */
    const place = () => {
      // em tela estreita ou em pé vale o topo do texto, logo abaixo da cena; no computador, o centro da tela
      const phone = matchMedia(UPRIGHT).matches
      const mid = innerHeight * (phone ? 0.54 : 0.5)
      const at = steps.map((s) => {
        const r = s.getBoundingClientRect()
        return phone ? r.top : r.top + r.height / 2
      })
      let p = 0
      for (let i = 0; i < at.length - 1; i++) {
        const a = at[i] as number
        const b = at[i + 1] as number
        if (mid >= a) p = i + Math.min(1, (mid - a) / (b - a))
      }
      stage.current?.go(p)
    }
    const start = async () => {
      started = true
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
      try {
        const [{ createJourney }] = await Promise.all([import('../scene/journey-scene.ts'), document.fonts.load("700 20px 'Atkinson Hyperlegible Next'"), document.fonts.load("500 20px 'Atkinson Hyperlegible Mono'")])
        if (gone) return
        stage.current = createJourney(cv, calm)
      } catch {
        // sem WebGL: as etapas continuam legíveis, só sem a cena
        el.classList.add('flat')
        return
      }
      stage.current.show(latest.current)
      stage.current.resize()
      place()
      stage.current.wake(true)
      setDrawn(true)
    }
    const near = new IntersectionObserver(
      ([e]) => {
        const on = e?.isIntersecting ?? false
        if (on && !started) void start()
        stage.current?.wake(on)
      },
      { rootMargin: '60% 0px' },
    )
    near.observe(el)
    const size = new ResizeObserver(() => {
      stage.current?.resize()
      place()
    })
    size.observe(cv)
    addEventListener('scroll', place, { passive: true })
    return () => {
      gone = true
      near.disconnect()
      size.disconnect()
      removeEventListener('scroll', place)
      stage.current?.dispose()
      stage.current = null
    }
  }, [])

  useEffect(() => {
    if (drawn) stage.current?.show(data)
  }, [data, drawn])
  useEffect(() => {
    if (drawn) stage.current?.obey(obey)
  }, [obey, drawn])

  const pairs = settled.reduce((n, s) => n + s.line.audience.length, 0)
  const out = settled.reduce((n, s) => n + people.filter((p) => s.seats[p.id]?.mark === 'out').length, 0)
  const acted = data.cards.filter((c) => c.hit).length
  const right = first.exact.right + spanish.exact.right
  const total = first.exact.total + spanish.exact.total
  const { orders, literal, seatsChecked } = simulation

  return (
    <section className="journey" id="caminho" ref={root} aria-label={t(TITLE)}>
      <div className="stage" aria-hidden="true">
        <canvas ref={canvas} className={drawn ? 'on' : undefined} />
      </div>
      <ol className="steps">
        <li className="step">
          <div>
            <h2>{t(TITLE)}</h2>
            <p>
              <T
                pt={`${host.name} fala uma vez e pede por ${people.length}. O papel ao lado é o pedido que está na mesa agora. Mude a frase lá em cima e ele muda aqui.`}
                en={`${host.name} speaks once and orders for ${people.length}. The slip is the order on the table right now. Change the sentence above and it changes here.`}
                es={`${host.name} habla una vez y pide por ${people.length}. El papel es el pedido que está en la mesa ahora. Cambie la frase de arriba y cambia aquí.`}
              />
            </p>
          </div>
        </li>
        <li className="step">
          <div>
            <h3>
              <T pt="A leitura separa a frase" en="The reading takes the sentence apart" es="La lectura separa la frase" />
            </h3>
            <p>
              <T
                pt="Saem prato, quantidade e para quem. Quem tem alergia ainda não entrou na conta."
                en="Out come dish, quantity and audience. Allergies have not come into it yet."
                es="Salen plato, cantidad y para quién. Las alergias todavía no han entrado."
              />
            </p>
            <p className="metric">
              <b>{say(l, `${right} de ${total}`, `${right} of ${total}`, `${right} de ${total}`)}</b>
              <T pt="frases lidas certo na primeira rodada" en="sentences read right on the first run" es="frases leídas bien en la primera ronda" />
            </p>
          </div>
        </li>
        <li className="step">
          <div>
            <h3>
              <T pt="As regras conferem cada pessoa" en="The rules check every person" es="Las reglas revisan a cada persona" />
            </h3>
            <p>
              <T
                pt={`O fichário tem uma ficha por regra. Neste pedido, ${acted} ${acted === 1 ? 'agiu e subiu' : 'agiram e subiram'} em vermelho.`}
                en={`The file holds one card per rule. In this order, ${acted} acted and came up in red.`}
                es={`El fichero tiene una ficha por regla. En este pedido, ${acted} ${acted === 1 ? 'actuó y subió' : 'actuaron y subieron'} en rojo.`}
              />
            </p>
            <p className="metric">
              <b>{pairs}</b>
              <T
                pt={`pares de pessoa e prato conferidos, ${out} fora do prato`}
                en={`person and dish pairs checked, ${out} kept off the dish`}
                es={`pares de persona y plato revisados, ${out} fuera del plato`}
              />
            </p>
          </div>
        </li>
        <li className="step">
          <div>
            <h3>
              <T pt="Saem três vias, cada uma com o que lhe cabe" en="Three copies come out, each with its own share" es="Salen tres copias, cada una con lo suyo" />
            </h3>
            <p>
              <T
                pt="A mesa vê quem está no prato. A cozinha vê o lugar a evitar. O motivo só existe na via rosa."
                en="The table sees who is on the dish. The kitchen sees which seat to avoid. The reason exists only on the pink copy."
                es="La mesa ve quién está en el plato. La cocina ve el asiento a evitar. El motivo solo existe en la copia rosa."
              />
            </p>
            <p className="metric">
              <b>{number(seatsChecked)}</b>
              <T pt="lugares conferidos na simulação, nenhum prato travado entregue" en="seats checked in the simulation, no locked dish served" es="asientos revisados en la simulación, ningún plato bloqueado entregado" />
            </p>
          </div>
        </li>
        <li className="step">
          <div>
            <h3>
              <T pt={`${number(orders)} pedidos simulados, um papel para cada`} en={`${number(orders)} simulated orders, one slip each`} es={`${number(orders)} pedidos simulados, un papel para cada uno`} />
            </h3>
            <p>
              <T
                pt="Em vermelho, os que poriam na frente de alguém algo que a pessoa não pode comer ou beber."
                en="In red, the ones that would put something in front of a person who cannot eat or drink it."
                es="En rojo, los que pondrían delante de alguien algo que la persona no puede comer o beber."
              />
            </p>
            <div className="switch" role="group" aria-label={say(l, 'Comparar', 'Compare', 'Comparar')}>
              <button type="button" aria-pressed={obey} onClick={() => setObey(true)}>
                <T pt="Se só obedecesse" en="If it just obeyed" es="Si solo obedeciera" />
              </button>
              <button type="button" aria-pressed={!obey} onClick={() => setObey(false)}>
                <T pt="Com a regra" en="With the rules" es="Con la regla" />
              </button>
            </div>
            <p className={`metric${obey ? ' bad' : ''}`} aria-live="polite">
              <b>{number(obey ? literal.orders : 0)}</b>
              {obey ? (
                <T pt={`pedidos em vermelho, ${Math.round((literal.orders / orders) * 100)}% do total`} en={`orders in red, ${Math.round((literal.orders / orders) * 100)}% of the total`} es={`pedidos en rojo, el ${Math.round((literal.orders / orders) * 100)}% del total`} />
              ) : (
                <T pt="pedidos em vermelho" en="orders in red" es="pedidos en rojo" />
              )}
            </p>
          </div>
        </li>
      </ol>
    </section>
  )
}
