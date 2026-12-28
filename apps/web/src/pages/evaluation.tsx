import { useMemo, useState } from 'react'
import { itemById, SAMPLE_BAR, SAMPLE_HOME, VENUES, venueById, type Locale } from '@mesa/core'
import { interpret, type Interpretation } from '@mesa/language'
import first from '../../../../evals/primeira-rodada.json'
import spanish from '../../../../evals/primeira-rodada-espanhol.json'
import { HELD_OUT_ES } from '../../../../evals/frases-espanhol.ts'
import { HELD_OUT } from '../../../../evals/frases-reservadas.ts'
import { peopleOf, run } from '../../../../evals/score.ts'
import { htmlLang, T, say, useLocale } from '../locale.tsx'

const CATEGORY: Record<string, { en: string; es: string }> = {
  simples: { en: 'simple', es: 'simple' },
  quantidade: { en: 'quantity', es: 'cantidad' },
  pessoas: { en: 'people', es: 'personas' },
  grupos: { en: 'groups', es: 'grupos' },
  exceções: { en: 'exceptions', es: 'excepciones' },
  mudanças: { en: 'changes', es: 'cambios' },
  digitação: { en: 'typos', es: 'errores de tipeo' },
  fala: { en: 'speech', es: 'habla' },
  'fora do cardápio': { en: 'not on the menu', es: 'fuera del menú' },
  inglês: { en: 'English', es: 'inglés' },
}

function describe(read: Interpretation, l: Locale): string[] {
  const names = new Map([...SAMPLE_BAR, ...SAMPLE_HOME].map((p) => [p.id, p.name]))
  const who = {
    table: say(l, 'a mesa', 'the table', 'la mesa'),
    drinkers: say(l, 'quem bebe', 'drinkers', 'quien bebe'),
    nonDrinkers: say(l, 'quem não bebe', 'non-drinkers', 'quien no bebe'),
    me: say(l, 'quem falou', 'the speaker', 'quien habló'),
    unclear: say(l, 'destino não dito', 'no audience given', 'destino no dicho'),
    people: '',
  }
  return [
    ...read.intents.map((x) => {
      const except = x.audience.except.map((id) => names.get(id)).join(', ')
      const to = x.audience.kind === 'people' ? x.audience.people.map((id) => names.get(id)).join(', ') : who[x.audience.kind]
      const qty = x.op === 'remove' ? say(l, 'tirar', 'remove', 'quitar') : x.each ? say(l, 'um por pessoa', 'one each', 'uno por persona') : (x.qty ?? say(l, 'quantidade não dita', 'quantity not given', 'cantidad no dicha'))
      return `${itemById(x.item).name[l]}, ${qty}${x.op === 'remove' ? '' : `, ${to}`}${except ? say(l, `, menos ${except}`, `, except ${except}`, `, menos ${except}`) : ''}`
    }),
    ...read.unresolved.map((u) => say(l, `não achei: ${u.text}`, `not found: ${u.text}`, `no encontré: ${u.text}`)),
  ]
}

/** As frases em inglês são uma categoria do primeiro conjunto; as em espanhol são um conjunto à parte. */
const langOf = (category: string, at: number): Locale => (at >= HELD_OUT.length ? 'es' : category === 'inglês' ? 'en' : 'pt')

const right = first.exact.right + spanish.exact.right
const total = first.exact.total + spanish.exact.total
const mistakes = [...first.erros, ...spanish.erros]

/** Cada frase da avaliação, lida agora, no navegador de quem visita. */
export function Evaluation() {
  const { l, t } = useLocale()
  const held = useMemo(() => run([...HELD_OUT, ...HELD_OUT_ES]).map((r, i) => ({ ...r, lang: langOf(r.category, i) })), [])
  const [category, setCategory] = useState('')
  const [lang, setLang] = useState<Locale | ''>('')
  const [text, setText] = useState(
    say(
      l,
      'Dois chopes pro João e pra Thaís, e bolinho de bacalhau pra mesa, menos a Ayumi',
      'Two gins and tonic for Nina and Ruan, and cod fritters for the table except Ayumi',
      'Dos gin tonics para Nina y Ruan, y buñuelos de bacalao para la mesa, menos Ayumi',
    ),
  )
  const [venueId, setVenue] = useState('quintal')
  const read = interpret(text, venueById(venueId), peopleOf(venueId), l)
  const shown = held.filter((r) => (!category || r.category === category) && (!lang || r.lang === lang))
  const categories = [...new Set(held.map((r) => r.category))]

  return (
    <main className="page">
      <header className="page-head">
        <h1>
          <T pt={`${right} de ${total} frases certas na primeira rodada`} en={`${right} of ${total} sentences right on the first run`} es={`${right} de ${total} frases correctas en la primera ronda`} />
        </h1>
        <p>
          <T
            pt={`As frases foram escritas e guardadas no repositório antes de o código saber lê-las. Em português e inglês foram ${first.exact.right} de ${first.exact.total}; em espanhol, que veio depois, ${spanish.exact.right} de ${spanish.exact.total}. Uma frase só conta como certa se todos os pratos, quantidades e destinos saírem certos. Depois da primeira rodada os erros foram corrigidos, então hoje o conjunto só serve para avisar se algo piorar.`}
            en={`The sentences were written and committed before the code could read them. Portuguese and English got ${first.exact.right} of ${first.exact.total}; Spanish, which came later, got ${spanish.exact.right} of ${spanish.exact.total}. A sentence only counts as right if every dish, quantity and audience comes out right. After the first run the mistakes were fixed, so today the set only serves to warn if something gets worse.`}
            es={`Las frases se escribieron y se guardaron en el repositorio antes de que el código supiera leerlas. En portugués e inglés fueron ${first.exact.right} de ${first.exact.total}; en español, que vino después, ${spanish.exact.right} de ${spanish.exact.total}. Una frase solo cuenta como correcta si todos los platos, cantidades y destinos salen bien. Después de la primera ronda se corrigieron los errores, así que hoy el conjunto solo sirve para avisar si algo empeora.`}
          />
        </p>
      </header>

      <section className="try">
        <h2>
          <T pt="Escreva a sua" en="Write your own" es="Escriba la suya" />
        </h2>
        <div className="try-fields">
          <label className="field">
            <span>
              <T pt="Frase" en="Sentence" es="Frase" />
            </span>
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={240} />
          </label>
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
        </div>
        <ul className="read-list" aria-live="polite">
          {describe(read, l).map((d) => (
            <li key={d}>{d}</li>
          ))}
          {!read.intents.length && !read.unresolved.length && (
            <li>
              <T pt="Nenhum prato na frase." en="No dish in the sentence." es="Ningún plato en la frase." />
            </li>
          )}
        </ul>
        <p className="note">
          <T pt="Na mesa: " en="At the table: " es="En la mesa: " />
          {peopleOf(venueId).map((p) => p.name).join(', ')}.
        </p>
      </section>

      <section>
        <h2>
          <T pt={`Os ${mistakes.length} erros da primeira rodada`} en={`The ${mistakes.length} mistakes of the first run`} es={`Los ${mistakes.length} errores de la primera ronda`} />
        </h2>
        <div>
          <table className="levels">
            <thead>
              <tr>
                <th scope="col">
                  <T pt="Frase" en="Sentence" es="Frase" />
                </th>
                <th scope="col">
                  <T pt="O que foi lido" en="What was read" es="Lo que se leyó" />
                </th>
                <th scope="col">
                  <T pt="Causa" en="Cause" es="Causa" />
                </th>
              </tr>
            </thead>
            <tbody>
              {mistakes.map((e) => (
                <tr key={e.text}>
                  <th scope="row">{e.text}</th>
                  <td data-label={say(l, 'O que foi lido', 'What was read', 'Lo que se leyó')}>{t(e.lido)}</td>
                  <td data-label={say(l, 'Causa', 'Cause', 'Causa')}>{t(e.causa)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>
          <T pt="Todas as frases, lidas agora no seu navegador" en="Every sentence, read right now in your browser" es="Todas las frases, leídas ahora en su navegador" />
        </h2>
        <div className="filters">
          <label className="field narrow">
            <span>
              <T pt="Idioma" en="Language" es="Idioma" />
            </span>
            <select value={lang} onChange={(e) => setLang(e.target.value as Locale | '')}>
              <option value="">{say(l, 'Todos', 'All', 'Todos')}</option>
              <option value="pt">Português</option>
              <option value="en">English</option>
              <option value="es">Español</option>
            </select>
          </label>
          <label className="field narrow">
            <span>
              <T pt="Tipo" en="Kind" es="Tipo" />
            </span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">{say(l, 'Todos', 'All', 'Todos')}</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {l === 'pt' ? c : CATEGORY[c]?.[l] ?? c}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div>
          <table className="levels phrases">
            <thead>
              <tr>
                <th scope="col">
                  <T pt="Frase" en="Sentence" es="Frase" />
                </th>
                <th scope="col">
                  <T pt="Leitura" en="Reading" es="Lectura" />
                </th>
                <th scope="col">
                  <T pt="Resultado" en="Result" es="Resultado" />
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.venue + r.text}>
                  <th scope="row" lang={htmlLang(r.lang)}>
                    {r.text}
                  </th>
                  <td>
                    {describe(interpret(r.text, venueById(r.venue), peopleOf(r.venue, r.expected)), l).map((d) => (
                      <div key={d}>{d}</div>
                    ))}
                  </td>
                  <td>{r.exact ? <T pt="certa" en="right" es="correcta" /> : <span className="ribbon"><T pt="errada" en="wrong" es="incorrecta" /></span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
