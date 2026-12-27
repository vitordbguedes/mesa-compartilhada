import { T } from '../locale.tsx'
import { useTable } from '../table.tsx'
import { useMedia } from '../use-media.ts'
import { Board, Hungry } from '../parts/board.tsx'
import { KitchenCopy, KitchenLine, KitchenSteps } from '../parts/kitchen.tsx'
import { OrderField, Reading } from '../parts/order.tsx'
import { SelfCopy } from '../parts/self.tsx'
import { useLocale } from '../locale.tsx'

export function Home() {
  const { l } = useLocale()
  const wide = useMedia('(min-width: 1180px)')
  const down = useMedia('(max-width: 819px)')
  const { settled } = useTable()
  return (
    <main>
      <div className="opening">
        <h1>
          <T pt="Uma pessoa pede por doze. Ninguém recebe o que não pode comer." en="One person orders for twelve. Nobody is served what they can’t eat." />
        </h1>
        <div>
          <p>
            <T
              pt="Protótipo de pedido em grupo para restaurante. Você escreve como fala, 43 regras decidem quem fica em cada prato, a cozinha recebe o aviso de alergia e a conta já sai dividida."
              en="A prototype for group ordering in restaurants. You write the way you speak, 43 rules decide who is on each dish, the kitchen gets the allergy warning and the bill comes out already split."
            />
          </p>
          <p className="note">
            <T
              pt="Conceito independente para o Comer Fora, que é um produto do iFood. Não é oficial. Pessoas e restaurantes são fictícios."
              en="An independent concept for Comer Fora, an iFood product. Not official. People and restaurants are fictional."
            />
          </p>
        </div>
      </div>
      <OrderField />
      <Reading />
      {settled.length > 0 && <Board kitchen={wide ? (line) => <KitchenLine line={line} /> : undefined} kitchenFoot={<KitchenSteps />} />}
      {down && (
        <div className="hungry-down">
          <Hungry l={l} />
        </div>
      )}
      <SelfCopy />
      {!wide && <KitchenCopy />}
    </main>
  )
}
