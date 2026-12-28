import { useState } from 'react'
import { INGREDIENT, isAllergen, list, venueById } from '@mesa/core'
import { T, say, useLocale } from '../locale.tsx'

/** O que passa pela mesma fritadeira. O prato limpo herda uma pergunta. */
export function Fryer() {
  const { t, l } = useLocale()
  const [answer, setAnswer] = useState<'yes' | 'no' | null>(null)
  const items = venueById('quintal').items.filter((i) => i.station === 'fryer' && !i.dedicated)
  const clean = items.find((i) => i.id === 'q-cassava')
  return (
    <div className="fryer">
      <table>
        <caption>
          <T pt="Fritadeira do Quintal 22" en="The fryer at Quintal 22" es="La freidora del Quintal 22" />
        </caption>
        <tbody>
          {items.map((i) => {
            const found = i.contains.filter(isAllergen).map((a) => t(INGREDIENT[a]))
            return (
              <tr key={i.id} className={i === clean ? 'clean' : undefined}>
                <th scope="row">{t(i.name)}</th>
                <td>{found.length ? list(found, l) : say(l, 'nenhum alergênico no cardápio', 'no allergen on the menu', 'ningún alérgeno en el menú')}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="print">
        <p className="print-head">
          <T pt="PERGUNTA DO LUGAR 4" en="QUESTION FROM SEAT 4" es="PREGUNTA DEL ASIENTO 4" />
        </p>
        <p>
          <T pt="Mandioca frita. Dá para fritar em óleo que não recebeu glúten?" en="Fried cassava. Can you fry it in oil that has not touched gluten?" es="Yuca frita. ¿Se puede freír en aceite que no haya tocado gluten?" />
        </p>
        <div className="choices">
          <button type="button" aria-pressed={answer === 'yes'} onClick={() => setAnswer('yes')}>
            <T pt="Dá" en="Yes" es="Sí" />
          </button>
          <button type="button" aria-pressed={answer === 'no'} onClick={() => setAnswer('no')}>
            <T pt="Não dá" en="No" es="No" />
          </button>
        </div>
        <p className={answer === 'no' ? 'ribbon' : undefined} aria-live="polite">
          {answer === null && <T pt="Sem resposta, o lugar 4 vê que falta a cozinha confirmar." en="With no answer, seat 4 sees that the kitchen still has to confirm." es="Sin respuesta, el asiento 4 ve que falta que la cocina confirme." />}
          {answer === 'yes' && <T pt="Confirmado. O prato do lugar 4 é o primeiro a sair." en="Confirmed. Seat 4’s dish goes out first." es="Confirmado. El plato del asiento 4 es el primero en salir." />}
          {answer === 'no' && <T pt="LUGAR 4 FORA DESTE PRATO. O sistema sugere outro." en="SEAT 4 IS OFF THIS DISH. The system suggests another." es="ASIENTO 4 FUERA DE ESTE PLATO. El sistema sugiere otro." />}
        </p>
      </div>
    </div>
  )
}
