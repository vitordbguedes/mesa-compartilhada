# A mesa compartilhada

Uma pessoa pede pela mesa inteira. 43 regras decidem quem fica em cada prato, a cozinha recebe o aviso de alergia e a conta sai dividida.

[Abrir o site](https://vitordbguedes.github.io/mesa-compartilhada/) · [Read in English](README.en.md)

![A tela da mesa: a frase do pedido, quem está em cada prato, a via da cozinha e a via de uma pessoa](docs/tela.png)

Conceito independente, não oficial. O Comer Fora é um produto do iFood; o que é meu é a ideia da mesa compartilhada, o protótipo e as apresentações. Pessoas, restaurantes, cardápios e preços são fictícios. Não use este protótipo para decidir o que alguém com alergia pode comer.

## O problema

Os aplicativos de entrega já têm pedido em grupo: cada um abre um link e escolhe o próprio prato. Isso resolve o almoço do escritório. Não resolve a porção no meio da mesa, pedida por uma pessoa em nome das outras.

Quem pede precisa lembrar quem tem alergia, quem dirige, quem é vegano e quem não está bebendo. Ou perguntar na frente de todo mundo.

## O que faz

- Lê o pedido como a pessoa fala, em português, inglês ou espanhol: "Camarão ao alho pra mesa, balde de cerveja pra quem bebe".
- Decide, por pessoa e por prato, quem recebe. Alergia, lei e saúde travam. Dieta pergunta. Bebida e gosto sugerem.
- Escreve três vias do mesmo pedido: a da mesa, a da cozinha e a de cada pessoa. O motivo de alguém ficar fora só existe na via da própria pessoa.
- Pergunta à cozinha quando o prato não leva o alergênico, mas passa pela mesma fritadeira.
- Sugere o menor número de pratos que alimenta quem ficou sem.
- Divide a conta no centavo, só entre quem comeu.
- No jantar em casa, ordena os restaurantes por quem tem menos opção.

## Como decide

Quem lê a frase não decide quem come. A leitura devolve prato, quantidade e destino. Não há campo para dizer que alguém pode comer. Um motor de regras, sem modelo e sem sorteio, decide depois.

O desenho completo está em [docs/arquitetura.md](docs/arquitetura.md). As escolhas, com as opções que descartei, estão em [docs/decisoes](docs/decisoes). As 43 regras e a base de cada uma, em [docs/regras.md](docs/regras.md).

## Evidência

| O que foi testado | Resultado | Como repetir |
| --- | --- | --- |
| 43 regras contra 267 pratos, em duas implementações separadas | Concordam em todos os casos | `npm test` |
| 1.000 mesas sorteadas e 6.500 pedidos, cada um repetido com a leitura sabotada | 316.708 lugares conferidos, nenhum prato travado entregue, todas as contas fecharam no centavo | `npm run simulate` |
| Os mesmos pedidos, se o aplicativo só obedecesse | 1.944 deles, 30%, poriam na frente de alguém algo que a pessoa não pode comer ou beber | `npm run simulate` |
| 122 frases guardadas antes de o código saber lê-las | 115 certas na primeira rodada: 77 de 82 em português e inglês, 38 de 40 em espanhol | `npm run eval` |

As mesas sorteadas são mais difíceis que a vida real de propósito. Os números medem o sistema, não o público. As fontes externas estão em [docs/fontes.md](docs/fontes.md).

## Limites

- Ainda não testei com pessoas pedindo em um restaurante de verdade.
- Ainda não medi um modelo de linguagem no lugar do interpretador local.
- Cardápio real não vem com ficha técnica. Sem ela, o prato teria de ficar travado para quem tem alergia.
- Ironia, indireta e gíria regional passam batido.
- Não há pagamento, voz nem ligação com sistema de restaurante.

## Como rodar

Precisa do Node 22.18 ou mais novo.

```
npm install
npm run dev      # abre o site
npm run check    # tipos, lint, testes, simulação, avaliação e build
```

Não há chave nem servidor. Tudo roda no navegador.

## Autoria

Projeto de [Vitor Guedes](https://vitordbguedes.github.io/vitor-guedes-portfolio/). Construído com agentes de IA; a regra de negócio, a decisão de produto e a validação são minhas.

© 2026 Vitor Guedes. Todos os direitos reservados. O código está público para leitura e avaliação; as condições estão em [LICENSE](LICENSE).
