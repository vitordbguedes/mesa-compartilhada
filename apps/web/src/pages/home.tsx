import { LEVEL, RULES, VENUES, type Level, type Text } from '@mesa/core'
import first from '../../../../evals/primeira-rodada.json'
import firstSpanish from '../../../../evals/primeira-rodada-espanhol.json'
import simulation from '../../../../evals/simulacao.json'
import { REPO } from '../app.tsx'
import { T, say, useLocale } from '../locale.tsx'
import { useTable } from '../table.tsx'
import { useMedia } from '../use-media.ts'
import { Board, HungryBelow, Legend } from '../parts/board.tsx'
import { Fryer } from '../parts/fryer.tsx'
import { Journey } from '../parts/journey.tsx'
import { KitchenCopy, KitchenLine, KitchenSteps } from '../parts/kitchen.tsx'
import { OrderField, Reading } from '../parts/order.tsx'
import { PilotSize } from '../parts/pilot.tsx'
import { Ranking } from '../parts/ranking.tsx'
import { Sabotage } from '../parts/sabotage.tsx'
import { Section, Source } from '../parts/section.tsx'
import { ByLine } from '../parts/signature.tsx'
import { SelfCopy } from '../parts/self.tsx'

export function Home() {
  return (
    <main>
      <Opening />
      <Journey />
      <Problem />
      <Copies />
      <Decision />
      <Faults />
      <Kitchen />
      <Where />
      <Evidence />
      <Pilot />
      <Limits />
      <Sheet />
    </main>
  )
}

function Opening() {
  const { money } = useLocale()
  const wide = useMedia('(min-width: 1180px)')
  const down = useMedia('(max-width: 819px)')
  const { settled, bill } = useTable()
  return (
    <>
      <div className="opening">
        <h1>
          <T pt={<>Uma pessoa pede por doze. <br />Ninguém recebe o que não pode comer.</>} en={<>One person orders for twelve. <br />Nobody is served what they can’t eat.</>} es={<>Una persona pide por doce. <br />Nadie recibe lo que no puede comer.</>} />
        </h1>
        <div>
          <ByLine />
          <p>
            <T
              pt="Protótipo com dados fictícios. Você escreve como fala, 43 regras decidem quem fica em cada prato, a cozinha recebe o aviso de alergia e a conta sai dividida."
              en="A prototype with fictional data. You write the way you speak, 43 rules decide who is on each dish, the kitchen gets the allergy warning and the bill comes out split."
              es="Prototipo con datos ficticios. Usted escribe como habla, 43 reglas deciden quién queda en cada plato, la cocina recibe el aviso de alergia y la cuenta sale dividida."
            />
          </p>
        </div>
      </div>
      <OrderField />
      <Reading />
      {settled.length > 0 && <Board kitchen={wide ? (line) => <KitchenLine line={line} /> : undefined} kitchenFoot={<KitchenSteps />} />}
      {(down || settled.length === 0) && <HungryBelow />}
      <SelfCopy />
      {!wide && <KitchenCopy />}
      <div className="under-table">
        <Legend />
        <p>
          <T pt={`Conta da mesa: ${money(bill.total)}, já com o serviço.`} en={`Table total: ${money(bill.total)}, service included.`} es={`Cuenta de la mesa: ${money(bill.total)}, ya con el servicio.`} />{' '}
          <a href="#/mesa">
            <T pt="Abrir a mesa completa, com cardápio e perfis" en="Open the full table, with menu and profiles" es="Abrir la mesa completa, con menú y perfiles" />
          </a>
        </p>
        <p className="note">
          <T
            pt="Conceito independente para o Comer Fora, que é um produto do iFood. Não é oficial. A ideia da mesa compartilhada, o protótipo e as apresentações são meus. Pessoas, restaurantes e preços são fictícios."
            en="An independent concept for Comer Fora, an iFood product. Not official. The shared table idea, the prototype and the presentations are mine. People, restaurants and prices are fictional."
            es="Concepto independiente para Comer Fora, un producto de iFood. No es oficial. La idea de la mesa compartida, el prototipo y las presentaciones son míos. Personas, restaurantes y precios son ficticios."
          />
        </p>
      </div>
    </>
  )
}

function Problem() {
  return (
    <Section
      id="problema"
      title={{ pt: 'Os aplicativos somam pedidos individuais. Na mesa, alguém pede por todos.', en: 'Apps add up individual orders. At a real table, someone orders for everyone.', es: 'Las aplicaciones suman pedidos individuales. En la mesa, alguien pide por todos.' }}
    >
      <p>
        <T
          pt="Uber Eats e Rappi já têm pedido em grupo. Funciona por link: cada pessoa abre o cardápio e escolhe o próprio prato. Resolve o almoço do escritório. Não resolve a porção que vai para o centro da mesa, pedida por uma pessoa em nome das outras."
          en="Uber Eats and Rappi already offer group orders. They work with a link: each person opens the menu and picks their own dish. That solves the office lunch. It does not solve the plate that goes to the middle of the table, ordered by one person on behalf of the others."
          es="Uber Eats y Rappi ya tienen pedido en grupo. Funciona por enlace: cada persona abre el menú y elige su propio plato. Resuelve el almuerzo de la oficina. No resuelve la ración que va al centro de la mesa, pedida por una persona en nombre de las demás."
        />{' '}
        <Source href="https://www.uber.com/br/pt-br/business/solutions/eats/group-ordering">Uber Eats</Source>, <Source href="https://gironews.com/food-service/pedido-em-conjunto-73322/">Rappi</Source>
      </p>
      <p>
        <T
          pt="Quem pede precisa lembrar quem tem alergia, quem dirige, quem é vegano e quem não está bebendo. Ou perguntar na frente de todo mundo."
          en="The person ordering has to remember who has an allergy, who is driving, who is vegan and who is not drinking. Or ask in front of everyone."
          es="Quien pide tiene que recordar quién tiene alergia, quién conduce, quién es vegano y quién no está bebiendo. O preguntar delante de todo el mundo."
        />
      </p>
      <table className="facts">
        <tbody>
          <tr>
            <th scope="row">78%</th>
            <td>
              <T
                pt="das ocasiões de consumo fora de casa no Brasil são compartilhadas. O gasto médio vai de R$ 11,17, sozinho, para R$ 32,92, acompanhado."
                en="of out-of-home eating occasions in Brazil are shared. The average spend goes from R$ 11.17 alone to R$ 32.92 with company."
                es="de las ocasiones de consumo fuera de casa en Brasil son compartidas. El gasto medio pasa de R$ 11,17, solo, a R$ 32,92, acompañado."
              />{' '}
              <Source href="https://worldpanelbynumerator.com/insights/ocasioes-compartilhadas-impulsionam-o-consumo-fora-do-lar">
                <T pt="Kantar, 3º trimestre de 2023" en="Kantar, Q3 2023" es="Kantar, 3.er trimestre de 2023" />
              </Source>
            </td>
          </tr>
          <tr>
            <th scope="row">70%</th>
            <td>
              <T
                pt="é a chance de haver ao menos um vegetariano em uma mesa de oito, se 14% dos brasileiros são vegetarianos e a mesa não se formou por isso. A conta é minha."
                en="is the chance of at least one vegetarian at a table of eight, if 14% of Brazilians are vegetarian and the group did not form around it. The calculation is mine."
                es="es la probabilidad de que haya al menos un vegetariano en una mesa de ocho, si el 14% de los brasileños son vegetarianos y la mesa no se formó por eso. El cálculo es mío."
              />{' '}
              <Source href="https://ihu.unisinos.br/579217-14-dos-brasileiros-se-declaram-vegetarianos-mostra-pesquisa-ibope">Ibope, 2018</Source>
            </td>
          </tr>
          <tr>
            <th scope="row">
              <T pt="Quase metade" en="Nearly half" es="Casi la mitad" />
            </th>
            <td>
              <T
                pt="das reações fatais por alergia alimentar relatadas nos Estados Unidos em 13 anos veio de comida de restaurante ou serviço de alimentação."
                en="of the fatal food allergy reactions reported in the United States over 13 years came from restaurant or food service meals."
                es="de las reacciones fatales por alergia alimentaria relatadas en Estados Unidos en 13 años vino de comida de restaurante o servicio de alimentación."
              />{' '}
              <Source href="https://www.cdc.gov/mmwr/volumes/66/wr/mm6615a2.htm">CDC, 2017</Source>
            </td>
          </tr>
        </tbody>
      </table>
    </Section>
  )
}

const COPIES: { what: Text; table: Text | null; kitchen: Text | null; self: Text | null }[] = [
  {
    what: { pt: 'Quem está em cada prato', en: 'Who is on each dish', es: 'Quién está en cada plato' },
    table: { pt: 'Nome', en: 'Name', es: 'Nombre' },
    kitchen: { pt: 'Número do lugar', en: 'Seat number', es: 'Número del asiento' },
    self: { pt: 'Só o próprio', en: 'Only themselves', es: 'Solo la propia' },
  },
  {
    what: { pt: 'Por que alguém ficou fora', en: 'Why someone was left out', es: 'Por qué alguien quedó fuera' },
    table: null,
    kitchen: null,
    self: { pt: 'O motivo e a regra', en: 'The reason and the rule', es: 'El motivo y la regla' },
  },
  {
    what: { pt: 'O que manter longe de quem', en: 'What to keep away from whom', es: 'Qué mantener lejos de quién' },
    table: null,
    kitchen: { pt: 'Alergênico e lugar', en: 'Allergen and seat', es: 'Alérgeno y asiento' },
    self: { pt: 'Os próprios', en: 'Their own', es: 'Los propios' },
  },
  {
    what: { pt: 'Quanto cada um paga', en: 'What each person pays', es: 'Cuánto paga cada uno' },
    table: { pt: 'Só o total da mesa', en: 'Table total only', es: 'Solo el total de la mesa' },
    kitchen: null,
    self: { pt: 'A própria parte', en: 'Their own share', es: 'La propia parte' },
  },
]

function Copies() {
  const { t, l } = useLocale()
  const field = (x: Text | null) =>
    x ? (
      t(x)
    ) : (
      <>
        <span className="hatch" aria-hidden="true" />
        <span className="sr">{say(l, 'Não sai nesta via', 'Does not print on this copy', 'No sale en esta copia')}</span>
      </>
    )
  return (
    <Section id="tres-vias" title={{ pt: 'O mesmo pedido em três vias, como na comanda de papel', en: 'One order on three copies, like a paper order pad', es: 'El mismo pedido en tres copias, como en la comanda de papel' }}>
      <p>
        <T
          pt="Na comanda de papel, uma cópia vai para a cozinha, outra fica com a mesa, e uma tarja impressa impede que certos campos passem de uma folha para a outra. Usei a mesma ideia para privacidade. O motivo de alguém ficar fora de um prato não é escondido na tela: ele não entra no dado que vai para a mesa nem para a cozinha."
          en="On a paper order pad, one copy goes to the kitchen, another stays with the table, and a printed block keeps some fields from passing from one sheet to the next. I used the same idea for privacy. The reason someone is left out of a dish is not hidden on screen: it never enters the data that goes to the table or to the kitchen."
          es="En la comanda de papel, una copia va a la cocina, otra se queda con la mesa, y una franja impresa impide que ciertos campos pasen de una hoja a la otra. Usé la misma idea para la privacidad. El motivo de que alguien quede fuera de un plato no está oculto en la pantalla: no entra en el dato que va a la mesa ni a la cocina."
        />
      </p>
      <div>
        <table className="copies">
          <thead>
            <tr>
              <td />
              <th scope="col">
                <T pt="1ª via, a mesa" en="Copy 1, the table" es="1.ª copia, la mesa" />
              </th>
              <th scope="col" className="canary">
                <T pt="2ª via, a cozinha" en="Copy 2, the kitchen" es="2.ª copia, la cocina" />
              </th>
              <th scope="col" className="pink">
                <T pt="3ª via, a pessoa" en="Copy 3, the person" es="3.ª copia, la persona" />
              </th>
            </tr>
          </thead>
          <tbody>
            {COPIES.map((c) => (
              <tr key={c.what.pt}>
                <th scope="row">{t(c.what)}</th>
                <td>{field(c.table)}</td>
                <td className="canary">{field(c.kitchen)}</td>
                <td className="pink">{field(c.self)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        <T
          pt="Um teste troca o motivo das pessoas por outro com o mesmo efeito, por exemplo saúde por gosto, em centenas de mesas sorteadas, e compara as vias. A da mesa tem de sair idêntica. A da cozinha também, porque ela só recebe alergia."
          en="A test swaps people’s reasons for others with the same effect, for example health for taste, across hundreds of random tables, and compares the copies. The table’s copy has to come out identical. So does the kitchen’s, because it only receives allergies."
          es="Una prueba cambia el motivo de las personas por otro con el mismo efecto, por ejemplo salud por gusto, en cientos de mesas sorteadas, y compara las copias. La de la mesa tiene que salir idéntica. La de la cocina también, porque solo recibe alergia."
        />
      </p>
    </Section>
  )
}

const LEVELS: { level: Level; does: Text; who: Text; example: Text }[] = [
  { level: 'allergy', does: { pt: 'Trava', en: 'Locks', es: 'Bloquea' }, who: { pt: 'Ninguém', en: 'Nobody', es: 'Nadie' }, example: { pt: 'Quem marca camarão fica fora da lagosta e do siri também.', en: 'Marking shrimp also keeps you off lobster and crab.', es: 'Quien marca camarón queda fuera de la langosta y del cangrejo también.' } },
  { level: 'law', does: { pt: 'Trava', en: 'Locks', es: 'Bloquea' }, who: { pt: 'Ninguém', en: 'Nobody', es: 'Nadie' }, example: { pt: 'Menor de idade e quem vai dirigir não recebem álcool.', en: 'Minors and drivers get no alcohol.', es: 'El menor de edad y quien va a conducir no reciben alcohol.' } },
  { level: 'health', does: { pt: 'Trava', en: 'Locks', es: 'Bloquea' }, who: { pt: 'Ninguém', en: 'Nobody', es: 'Nadie' }, example: { pt: 'Sem álcool ou sem cru, por saúde.', en: 'No alcohol or nothing raw, for health.', es: 'Sin alcohol o sin crudo, por salud.' } },
  { level: 'diet', does: { pt: 'Pergunta', en: 'Asks', es: 'Pregunta' }, who: { pt: 'Só a pessoa, prato por prato', en: 'Only the person, dish by dish', es: 'Solo la persona, plato por plato' }, example: { pt: 'Vegana, halal, sem lactose.', en: 'Vegan, halal, lactose free.', es: 'Vegana, halal, sin lactosa.' } },
  { level: 'drink', does: { pt: 'Sugere', en: 'Suggests', es: 'Sugiere' }, who: { pt: 'A pessoa, com um toque', en: 'The person, with one tap', es: 'La persona, con un toque' }, example: { pt: 'Só vinho. Sem refrigerante.', en: 'Wine only. No soda.', es: 'Solo vino. Sin refresco.' } },
  { level: 'taste', does: { pt: 'Sugere', en: 'Suggests', es: 'Sugiere' }, who: { pt: 'A pessoa, com um toque', en: 'The person, with one tap', es: 'La persona, con un toque' }, example: { pt: 'Sem coentro.', en: 'No cilantro.', es: 'Sin cilantro.' } },
]

function Decision() {
  const { t, l } = useLocale()
  return (
    <Section id="como-decide" title={{ pt: 'Quem lê a frase não decide quem come', en: 'What reads the sentence does not decide who eats', es: 'Quien lee la frase no decide quién come' }}>
      <p>
        <T
          pt="A leitura transforma a frase em três campos: prato, quantidade e para quem. Não existe campo para dizer que alguém pode comer. Depois dela, um motor de regras cruza cada pessoa com cada prato, sem modelo e sem sorteio. A mesma entrada dá sempre a mesma resposta."
          en="The reading turns the sentence into three fields: dish, quantity and for whom. There is no field to say that someone may eat. After it, a rule engine checks each person against each dish, with no model and no randomness. The same input always gives the same answer."
          es="La lectura transforma la frase en tres campos: plato, cantidad y para quién. No existe campo para decir que alguien puede comer. Después, un motor de reglas cruza cada persona con cada plato, sin modelo y sin sorteo. La misma entrada da siempre la misma respuesta."
        />
      </p>
      <div>
        <table className="levels decision">
          <thead>
            <tr>
              <th scope="col">
                <T pt="Motivo, do mais forte ao mais fraco" en="Reason, strongest to weakest" es="Motivo, del más fuerte al más débil" />
              </th>
              <th scope="col">
                <T pt="O sistema" en="The system" es="El sistema" />
              </th>
              <th scope="col">
                <T pt="Quem muda" en="Who can change it" es="Quién cambia" />
              </th>
              <th scope="col">
                <T pt="Exemplo" en="Example" es="Ejemplo" />
              </th>
              <th scope="col" className="num">
                <T pt="Regras" en="Rules" es="Reglas" />
              </th>
            </tr>
          </thead>
          <tbody>
            {LEVELS.map((x) => (
              <tr key={x.level}>
                <th scope="row">{t(LEVEL[x.level])}</th>
                <td>{t(x.does)}</td>
                <td data-label={say(l, 'Quem muda', 'Who can change it', 'Quién cambia')}>{t(x.who)}</td>
                <td>{t(x.example)}</td>
                <td className="num">{RULES.filter((r) => r.level === x.level).length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        <T
          pt="O perfil guarda o efeito, nunca a causa. Quem marca “sem álcool, por saúde” não diz se é remédio, gravidez ou tratamento. A regra não precisa saber, e dado que não existe não vaza."
          en="The profile keeps the effect, never the cause. Someone who marks “no alcohol, for health” does not say whether it is medication, pregnancy or treatment. The rule does not need to know, and data that does not exist cannot leak."
          es="El perfil guarda el efecto, nunca la causa. Quien marca “sin alcohol, por salud” no dice si es medicamento, embarazo o tratamiento. La regla no necesita saberlo, y un dato que no existe no se filtra."
        />{' '}
        <a href="#/regras">
          <T pt="Ver as 43 regras, com a base de cada uma" en="See all 43 rules and what each one is based on" es="Ver las 43 reglas, con la base de cada una" />
        </a>
      </p>
    </Section>
  )
}

function Faults() {
  return (
    <Section id="sabotagem" title={{ pt: 'E se a leitura errar? Sabote e veja o que chega à mesa', en: 'What if the reading is wrong? Sabotage it and see what reaches the table', es: '¿Y si la lectura se equivoca? Sabotéela y vea lo que llega a la mesa' }}>
      <Sabotage />
    </Section>
  )
}

function Kitchen() {
  return (
    <Section id="cozinha" tone="canary" title={{ pt: 'A mandioca frita não leva glúten. O óleo pode levar.', en: 'Fried cassava has no gluten. The oil might.', es: 'La yuca frita no lleva gluten. El aceite puede llevarlo.' }}>
      <p>
        <T
          pt="O cardápio diz o que vai no prato. Não diz o que passou pela mesma fritadeira. O sistema cruza as duas coisas e, quando há risco, pergunta para a cozinha antes de confirmar."
          en="The menu says what goes in the dish. It does not say what went through the same fryer. The system checks both and, when there is a risk, asks the kitchen before confirming."
          es="El menú dice lo que va en el plato. No dice lo que pasó por la misma freidora. El sistema cruza las dos cosas y, cuando hay riesgo, pregunta a la cocina antes de confirmar."
        />
      </p>
      <Fryer />
      <p>
        <T
          pt="Ele pergunta em vez de travar porque a evidência não é unânime. Em um teste de 2021, 5 de 20 porções de batata feitas em fritadeira dividida passaram de 20 partes por milhão de glúten. Em outro, de 2026, foram 6 de 98 amostras, nenhuma de fritadeira com troca diária de óleo. E, nos Estados Unidos, só um em cada dez restaurantes pesquisados tinha fritadeira separada."
          en="It asks instead of locking because the evidence is not unanimous. In a 2021 test, 5 of 20 orders of fries from shared fryers went above 20 parts per million of gluten. In another, from 2026, it was 6 of 98 samples, none of them from fryers with daily oil changes. And in the United States, only one in ten restaurants surveyed had a separate fryer."
          es="Pregunta en vez de bloquear porque la evidencia no es unánime. En una prueba de 2021, 5 de 20 raciones de patata hechas en freidora compartida pasaron de 20 partes por millón de gluten. En otra, de 2026, fueron 6 de 98 muestras, ninguna de freidora con cambio diario de aceite. Y, en Estados Unidos, solo uno de cada diez restaurantes encuestados tenía freidora separada."
        />{' '}
        <Source href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8021893">
          <T pt="Thompson e outros, 2021" en="Thompson et al., 2021" es="Thompson y otros, 2021" />
        </Source>
        ,{' '}
        <Source href="https://news-medical.net/news/20261022/Are-shared-fryers-really-off-limits-for-people-with-celiac-disease.aspx">
          <T pt="Weisbrod e outros, 2026" en="Weisbrod et al., 2026" es="Weisbrod y otros, 2026" />
        </Source>
        , <Source href="https://www.cdc.gov/mmwr/volumes/66/wr/mm6615a2.htm">CDC, 2017</Source>
      </p>
    </Section>
  )
}

function Where() {
  const { number } = useLocale()
  const { byMean, byWorstOff, tables } = simulation.ranking
  return (
    <Section id="onde-pedir" title={{ pt: 'A média esconde quem não tem o que comer', en: 'The average hides the person with nothing to eat', es: 'La media esconde a quien no tiene qué comer' }}>
      <p>
        <T
          pt="Para escolher o restaurante do jantar em casa, o caminho comum é olhar a média de opções da mesa. Testei outro: ordenar por quem tem menos opção. Na literatura de recomendação para grupos, isso se chama least misery."
          en="To pick a restaurant for dinner at home, the usual way is to look at the table’s average number of options. I tested another: sort by the person who has the fewest. In group recommendation research this is called least misery."
          es="Para elegir el restaurante de la cena en casa, el camino habitual es mirar la media de opciones de la mesa. Probé otro: ordenar por quien tiene menos opciones. En la literatura de recomendación para grupos, eso se llama least misery."
        />{' '}
        <Source href="https://www.ec.tuwien.ac.at/sites/ec.tuwien.ac.at/files/news-attachments/Tutorial%20GRSs.pdf">Masthoff, 2004</Source>
      </p>
      <Ranking />
      <p>
        <T
          pt={`Em ${number(tables)} mesas sorteadas, escolher pela média deixou alguém sem nenhum prato em ${byMean.someoneWithNothing}. Escolhendo por quem tem menos opção, em ${byWorstOff.someoneWithNothing || 'nenhuma'}. Custou, na média, ${number(byMean.averageOptions - byWorstOff.averageOptions, 2)} prato a menos por pessoa.`}
          en={`Across ${number(tables)} random tables, choosing by the average left someone with no dish at all in ${byMean.someoneWithNothing}. Choosing by the person with the fewest options, in ${byWorstOff.someoneWithNothing || 'none'}. The cost was ${number(byMean.averageOptions - byWorstOff.averageOptions, 2)} fewer dishes per person, on average.`}
          es={`En ${number(tables)} mesas sorteadas, elegir por la media dejó a alguien sin ningún plato en ${byMean.someoneWithNothing}. Eligiendo por quien tiene menos opciones, en ${byWorstOff.someoneWithNothing || 'ninguna'}. Costó, de media, ${number(byMean.averageOptions - byWorstOff.averageOptions, 2)} plato menos por persona.`}
        />
      </p>
    </Section>
  )
}

function Evidence() {
  const { number, l } = useLocale()
  const items = VENUES.reduce((n, v) => n + v.items.length, 0)
  const literal = Math.round((simulation.literal.orders / simulation.orders) * 100)
  const read = { right: first.exact.right + firstSpanish.exact.right, total: first.exact.total + firstSpanish.exact.total, wrong: first.erros.length + firstSpanish.erros.length }
  const rows: { what: Text; got: Text; run?: string }[] = [
    {
      what: { pt: `As ${RULES.length} regras contra os ${items} pratos`, en: `The ${RULES.length} rules against all ${items} dishes`, es: `Las ${RULES.length} reglas contra los ${items} platos` },
      got: { pt: 'Duas implementações, escritas em separado, dão a mesma resposta em todos os casos.', en: 'Two implementations, written separately, give the same answer in every case.', es: 'Dos implementaciones, escritas por separado, dan la misma respuesta en todos los casos.' },
      run: 'npm test',
    },
    {
      what: { pt: `${number(simulation.tables)} mesas sorteadas e ${number(simulation.orders)} pedidos, cada um repetido com a leitura sabotada`, en: `${number(simulation.tables)} random tables and ${number(simulation.orders)} orders, each repeated with a sabotaged reading`, es: `${number(simulation.tables)} mesas sorteadas y ${number(simulation.orders)} pedidos, cada uno repetido con la lectura saboteada` },
      got: { pt: `${number(simulation.seatsChecked)} lugares conferidos. Nenhum prato travado chegou a ninguém, e a conta fechou no centavo em todos.`, en: `${number(simulation.seatsChecked)} seats checked. No locked dish reached anyone, and every bill added up to the cent.`, es: `${number(simulation.seatsChecked)} asientos comprobados. Ningún plato bloqueado llegó a nadie, y la cuenta cerró al céntimo en todos.` },
      run: 'npm run simulate',
    },
    {
      what: { pt: 'Os mesmos pedidos, se o aplicativo só obedecesse', en: 'The same orders, if the app just obeyed', es: 'Los mismos pedidos, si la aplicación solo obedeciera' },
      got: { pt: `${number(simulation.literal.orders)} deles, ou ${literal}%, poriam na frente de alguém algo que a pessoa não pode comer ou beber.`, en: `${number(simulation.literal.orders)} of them, or ${literal}%, would put something in front of a person who cannot eat or drink it.`, es: `${number(simulation.literal.orders)} de ellos, o ${literal}%, pondrían delante de alguien algo que la persona no puede comer o beber.` },
      run: 'npm run simulate',
    },
    {
      what: { pt: `Leitura de ${read.total} frases guardadas antes de o código saber lê-las`, en: `Reading ${read.total} sentences saved before the code could read them`, es: `Lectura de ${read.total} frases guardadas antes de que el código supiera leerlas` },
      got: { pt: `${read.right} certas na primeira rodada, em português, inglês e espanhol. Os ${read.wrong} erros e a causa de cada um estão publicados.`, en: `${read.right} right on the first run, in Portuguese, English and Spanish. The ${read.wrong} mistakes and their causes are published.`, es: `${read.right} correctas en la primera ronda, en portugués, inglés y español. Los ${read.wrong} errores y la causa de cada uno están publicados.` },
      run: 'npm run eval',
    },
    { what: { pt: 'Com pessoas pedindo de verdade, em um restaurante de verdade', en: 'With real people ordering, in a real restaurant', es: 'Con personas pidiendo de verdad, en un restaurante de verdad' }, got: { pt: 'Ainda não testei.', en: 'Not tested yet.', es: 'Todavía no lo he probado.' } },
    { what: { pt: 'Com um modelo de linguagem no lugar do interpretador', en: 'With a language model in place of the interpreter', es: 'Con un modelo de lenguaje en lugar del intérprete' }, got: { pt: 'Ainda não medi.', en: 'Not measured yet.', es: 'Todavía no lo he medido.' } },
  ]
  return (
    <Section id="evidencias" title={{ pt: 'O que foi testado e o que ainda não foi', en: 'What has been tested and what has not', es: 'Lo que se ha probado y lo que todavía no' }}>
      <table className="evidence">
        <tbody>
          {rows.map((r) => (
            <tr key={r.what.pt} className={r.run ? undefined : 'open'}>
              <th scope="row">{r.what[l]}</th>
              <td>
                {r.got[l]}
                {r.run && <code>{r.run}</code>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        <T
          pt="As mesas sorteadas são mais difíceis que a vida real de propósito: toda mesa tem uma alergia, um motorista e uma dieta. Os números medem o sistema, não o público."
          en="The random tables are harder than real life on purpose: every table has an allergy, a driver and a diet. The numbers measure the system, not the public."
          es="Las mesas sorteadas son más difíciles que la vida real a propósito: toda mesa tiene una alergia, un conductor y una dieta. Los números miden el sistema, no al público."
        />{' '}
        <a href="#/avaliacao">
          <T pt="Ver cada frase, com o que foi lido" en="See every sentence and what was read" es="Ver cada frase, con lo que se leyó" />
        </a>
      </p>
    </Section>
  )
}

const PILOT: { what: Text; why: Text; stop: Text }[] = [
  {
    what: { pt: 'Prato com alergênico entregue à pessoa errada', en: 'A dish with an allergen handed to the wrong person', es: 'Plato con alérgeno entregado a la persona equivocada' },
    why: { pt: 'É a promessa do produto.', en: 'It is the promise of the product.', es: 'Es la promesa del producto.' },
    stop: { pt: 'Um único caso encerra o piloto.', en: 'A single case ends the pilot.', es: 'Un solo caso cierra el piloto.' },
  },
  {
    what: { pt: 'Perguntas que a cozinha responde em até 3 minutos', en: 'Questions the kitchen answers within 3 minutes', es: 'Preguntas que la cocina responde en hasta 3 minutos' },
    why: { pt: 'Sem resposta rápida, a pergunta vira enfeite.', en: 'Without a quick answer, the question is decoration.', es: 'Sin respuesta rápida, la pregunta se vuelve adorno.' },
    stop: { pt: 'Menos de 90% por duas semanas.', en: 'Below 90% for two weeks.', es: 'Menos del 90% durante dos semanas.' },
  },
  {
    what: { pt: 'Pessoas da mesa que preenchem o próprio perfil', en: 'People at the table who fill in their own profile', es: 'Personas de la mesa que rellenan su propio perfil' },
    why: { pt: 'Sem perfil, a regra não tem o que ler.', en: 'Without a profile, the rule has nothing to read.', es: 'Sin perfil, la regla no tiene qué leer.' },
    stop: { pt: 'Menos da metade da mesa.', en: 'Less than half of the table.', es: 'Menos de la mitad de la mesa.' },
  },
  {
    what: { pt: 'Mesas que fazem o segundo pedido pelo aplicativo', en: 'Tables that place a second order in the app', es: 'Mesas que hacen el segundo pedido por la aplicación' },
    why: { pt: 'Mostra que pedir por todos ficou mais fácil que chamar o garçom.', en: 'It shows that ordering for everyone got easier than calling the waiter.', es: 'Muestra que pedir por todos quedó más fácil que llamar al camarero.' },
    stop: { pt: 'Sem ganho sobre as mesas que pedem como sempre.', en: 'No gain over tables that order as usual.', es: 'Sin ganancia sobre las mesas que piden como siempre.' },
  },
]

function Pilot() {
  const { t, l } = useLocale()
  return (
    <Section id="piloto" title={{ pt: 'Como eu levaria isso a um piloto', en: 'How I would take this to a pilot', es: 'Cómo llevaría esto a un piloto' }}>
      <p>
        <T
          pt="Mesas de seis pessoas ou mais, em noites alternadas: em uma, a mesa compartilhada; na outra, o pedido de sempre. Os limites abaixo são propostas minhas, para acertar com o restaurante antes de começar."
          en="Tables of six or more, on alternating nights: one with the shared table, the next with the usual way of ordering. The limits below are my proposals, to be agreed with the restaurant before starting."
          es="Mesas de seis personas o más, en noches alternas: en una, la mesa compartida; en la otra, el pedido de siempre. Los límites de abajo son propuestas mías, para acordar con el restaurante antes de empezar."
        />
      </p>
      <div>
        <table className="levels pilot">
          <thead>
            <tr>
              <th scope="col">
                <T pt="O que eu mediria" en="What I would measure" es="Lo que mediría" />
              </th>
              <th scope="col">
                <T pt="Por quê" en="Why" es="Por qué" />
              </th>
              <th scope="col">
                <T pt="Quando eu pararia" en="When I would stop" es="Cuándo pararía" />
              </th>
            </tr>
          </thead>
          <tbody>
            {PILOT.map((p) => (
              <tr key={p.what.pt}>
                <th scope="row">{t(p.what)}</th>
                <td>{t(p.why)}</td>
                <td data-label={say(l, 'Quando eu pararia', 'When I would stop', 'Cuándo pararía')}>{t(p.stop)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <PilotSize />
    </Section>
  )
}

function Limits() {
  return (
    <>
      <Section id="limites" title={{ pt: 'Limites', en: 'Limits', es: 'Límites' }}>
        <ul className="plain">
          <li>
            <T
              pt="Pessoas, restaurantes, cardápios e preços são inventados. Em cardápio real falta ingrediente, e prato sem ficha técnica teria de ficar travado para quem tem alergia."
              en="People, restaurants, menus and prices are made up. Real menus have missing ingredients, and a dish with no recipe card would have to stay locked for anyone with an allergy."
              es="Personas, restaurantes, menús y precios son inventados. En un menú real faltan ingredientes, y un plato sin ficha técnica tendría que quedar bloqueado para quien tiene alergia."
            />
          </li>
          <li>
            <T
              pt="A leitura entende pedido direto, em português, inglês e espanhol. Ironia, indireta e gíria regional ainda passam batido."
              en="The reading understands direct orders, in Portuguese, English and Spanish. Irony, hints and regional slang still go unnoticed."
              es="La lectura entiende pedidos directos, en portugués, inglés y español. La ironía, la indirecta y la jerga regional todavía pasan desapercibidas."
            />
          </li>
          <li>
            <T pt="As frases da avaliação foram escritas para o teste, não por clientes." en="The evaluation sentences were written for the test, not by customers." es="Las frases de la evaluación se escribieron para la prueba, no por clientes." />
          </li>
          <li>
            <T
              pt="O aviso não substitui a conversa com a cozinha. Quem tem alergia grave continua precisando confirmar."
              en="The warning does not replace talking to the kitchen. People with severe allergies still need to confirm."
              es="El aviso no sustituye la conversación con la cocina. Quien tiene alergia grave sigue necesitando confirmar."
            />
          </li>
          <li>
            <T pt="Não há pagamento, voz nem ligação com sistema de restaurante." en="There is no payment, no voice and no connection to a restaurant system." es="No hay pago, voz ni conexión con un sistema de restaurante." />
          </li>
        </ul>
      </Section>
      <Section id="proximo-passo" title={{ pt: 'Próximo passo', en: 'Next step', es: 'Siguiente paso' }}>
        <p>
          <T
            pt="Trocar os cardápios inventados pelo de um restaurante real, com ficha técnica, e passar uma noite ao lado da cozinha para ver quais perguntas ela consegue responder no meio do movimento."
            en="Replace the made-up menus with a real restaurant’s, recipe cards included, and spend a night next to the kitchen to see which questions it can answer in the middle of a rush."
            es="Cambiar los menús inventados por el de un restaurante real, con ficha técnica, y pasar una noche junto a la cocina para ver qué preguntas puede responder en medio del movimiento."
          />
        </p>
      </Section>
    </>
  )
}

function Sheet() {
  const rows: [Text, React.ReactNode][] = [
    [{ pt: 'Estado', en: 'Status', es: 'Estado' }, <T key="1" pt="Protótipo funcionando, sem usuários" en="Working prototype, no users" es="Prototipo funcionando, sin usuarios" />],
    [{ pt: 'Período', en: 'Period', es: 'Periodo' }, <T key="2" pt="Dezembro de 2026" en="December 2026" es="Diciembre de 2026" />],
    [{ pt: 'Papel', en: 'Role', es: 'Papel' }, <T key="3" pt="Ideia, regra de negócio, decisões de produto, textos e validação" en="Idea, business rules, product decisions, writing and validation" es="Idea, reglas de negocio, decisiones de producto, textos y validación" />],
    [{ pt: 'Stack', en: 'Stack', es: 'Stack' }, 'TypeScript, React, three.js, Vite, Vitest, fast-check'],
    [{ pt: 'Dados', en: 'Data', es: 'Datos' }, <T key="5" pt="Fictícios: 10 restaurantes, 267 pratos, 20 pessoas e 1.000 mesas sorteadas" en="Fictional: 10 restaurants, 267 dishes, 20 people and 1,000 random tables" es="Ficticios: 10 restaurantes, 267 platos, 20 personas y 1.000 mesas sorteadas" />],
    [{ pt: 'Testes', en: 'Tests', es: 'Pruebas' }, <T key="6" pt="A cada envio de código: regras, privacidade, conta, leitura e os 6.500 pedidos" en="On every push: rules, privacy, bill, reading and the 6,500 orders" es="En cada envío de código: reglas, privacidad, cuenta, lectura y los 6.500 pedidos" />],
    [{ pt: 'Código', en: 'Code', es: 'Código' }, <a key="7" href={REPO}>{REPO.replace('https://', '')}</a>],
  ]
  const { t } = useLocale()
  return (
    <Section id="ficha" title={{ pt: 'Ficha do projeto', en: 'Project sheet', es: 'Ficha del proyecto' }}>
      <dl className="sheet">
        {rows.map(([k, v]) => (
          <div key={k.pt}>
            <dt>{t(k)}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
