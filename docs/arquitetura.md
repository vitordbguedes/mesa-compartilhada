# Arquitetura

O sistema tem uma ideia central: quem entende a frase não decide quem come. Tudo o que vem a seguir existe para manter as duas coisas separadas.

## O caminho de um pedido

```mermaid
flowchart LR
  F["Frase<br/>'Camarão ao alho pra mesa'"] --> I
  subgraph language["packages/language"]
    I["interpret<br/>prato, quantidade, para quem"] --> S["sanitize<br/>descarta o que não existe"]
    S --> A["apply<br/>troca 'quem bebe' por pessoas"]
  end
  subgraph core["packages/core"]
    A --> O["Order"]
    P["Perfis<br/>43 marcações possíveis"] --> D["decide<br/>pessoa × prato"]
    O --> T["settle<br/>regra, resposta da pessoa, resposta da cozinha"]
    D --> T
    T --> V1["tableView<br/>1ª via, a mesa"]
    T --> V2["kitchenView<br/>2ª via, a cozinha"]
    T --> V3["selfView<br/>3ª via, a pessoa"]
    T --> B["bill<br/>conta em centavos"]
  end
```

## Os três pacotes

| Pacote | O que faz | O que não pode fazer |
| --- | --- | --- |
| `packages/core` | Cardápios, regras, decisão, vias, conta, sugestão e escolha do restaurante | Ler frase, falar com rede, sortear |
| `packages/language` | Transforma frase em intenção: prato, quantidade, para quem | Dizer que alguém pode comer. O contrato não tem esse campo |
| `apps/web` | Tela em React | Guardar regra de negócio |

`core` e `language` não têm dependência de execução. Rodam no navegador, no Node e nos testes, com o mesmo código.

## As peças que sustentam a segurança

**Regra é dado.** As 43 regras estão em `packages/core/src/rules.ts`, cada uma com nível, comportamento, texto em três línguas e fundamento. O nível define a força: alergia, lei e saúde travam; dieta pergunta; bebida e gosto sugerem. [`docs/regras.md`](regras.md) sai desse arquivo.

**A trava vem primeiro.** `settle` testa a trava antes de olhar qualquer resposta. Um "aceito" gravado em cima de uma alergia não muda nada, venha de quem vier.

**O contrato é estreito.** `Interpretation` só tem item, quantidade, destino e a posição na frase. `sanitize` recebe `unknown` e descarta o que o restaurante e a mesa não conhecem. Por isso trocar o interpretador local por um modelo de linguagem não muda quem come.

**O traço sai do cruzamento.** O cardápio diz o que vai no prato e em que praça ele é feito. `cross.ts` junta tudo o que passa pela mesma fritadeira e transforma a dúvida em pergunta para a cozinha, com o número do lugar.

**A privacidade está no dado.** `tableView` e `kitchenView` não recebem o motivo para depois esconder: o motivo não entra no objeto. O teste de não interferência troca a razão de uma pessoa por outra de mesmo efeito e exige que as duas vias saiam idênticas.

**Dinheiro é inteiro.** A conta anda em centavos. A divisão igual gira o centavo que sobra, e a proporcional usa maiores restos.

## A leitura da frase

Não é um modelo. É um interpretador de duas passadas:

1. Cada palavra vira prato, nome, número, pausa ou palavra de função. O prato casa com o cardápio por escrita e por som, com tolerância a erro de digitação.
2. Quantidade, prato e destino são juntados. O que sobra sem explicação vira "não achei".

Português, inglês e espanhol passam pela mesma gramática. O espanhol tem as palavras de função trocadas pelas do português antes da leitura, depois que o idioma da frase foi reconhecido ([decisão 6](decisoes/0006-espanhol-pela-gramatica-do-portugues.md)).

## Como se prova

| Pergunta | Onde |
| --- | --- |
| A regra está certa? | `packages/core/test/oracle.ts` é uma segunda implementação, escrita em separado. As duas têm de concordar em todos os pares de regra e prato |
| Dá para furar a trava? | Testes de propriedade com respostas que a tela nunca deixaria passar |
| O motivo vaza? | Teste de não interferência em `privacy.test.ts` |
| O sistema inteiro aguenta? | `npm run simulate`: 1.000 mesas, 6.500 pedidos, cada um repetido com a leitura sabotada |
| A leitura entende? | `npm run eval`: 122 frases guardadas antes de o código saber lê-las |

`npm run check` roda tudo e falha se um número publicado não bater com o código.

## O site

React e Vite, sem servidor. As páginas moram em `#/mesa`, `#/regras` e `#/avaliacao`, então o mesmo build abre na raiz de um domínio ou dentro de uma pasta. O build grava a capa em português dentro do `index.html`, para o texto existir antes do JavaScript.

A cena em 3D (`apps/web/src/scene`) recebe só dados já decididos: a frase, os pedaços lidos, as regras que agiram, as três vias e os totais da simulação. Ela não calcula nada do pedido. O three.js fica em um arquivo separado, baixado quando a seção se aproxima da tela, e a cena só desenha quando algo muda.
