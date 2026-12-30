# Histórico

## 1.3.0, 30/12/2026

- Celular em pé e deitado. Deitado, a cena em 3D fica ao lado do texto, como no computador.
- Tudo o que se toca tem 44 px de altura, e o fundo de "mouse em cima" não fica preso depois do toque.
- Página de regras: uma faixa fixa mostra quantos pratos continuam liberados enquanto se marcam as regras.
- Girar o aparelho mantém o trecho que estava na tela.
- Safari: a leitura usava uma expressão que só funciona a partir do iOS 16.4 e impedia a página de abrir nos anteriores. Um nome comprido de restaurante também alargava a mesa completa.
- Conta do piloto: dá para apagar o número e escrever outro.

## 1.2.0, 28/12/2026

- Cena em 3D depois da capa: o pedido que está na mesa vira papel e passa pela leitura, pelas 43 regras e pelas três vias, até os 6.500 pedidos da simulação. Muda junto com a frase, nas três línguas.
- Quem pede menos movimento vê as mesmas etapas sem transição. Sem WebGL, ficam os textos e os números.

## 1.1.0, 28/12/2026

- Lê pedidos em espanhol. Primeira rodada: 38 de 40 frases guardadas antes ([decisão 6](docs/decisoes/0006-espanhol-pela-gramatica-do-portugues.md)).
- Corrige "batata frita", que também adicionava salada de frutas. Palavra que existe em algum cardápio não é mais tratada como erro de digitação.
- Corrige "torta de frango" onde não há torta, e "não quero o brownie", que adicionava o prato.
- A via da pessoa mostra quando falta a cozinha confirmar.
- A capa cabe em telas de 320 px em diante, nas três línguas.
- A simulação passa a ter pedidos em espanhol.
- O `index.html` já traz a capa escrita. Título por página, documentação, registros de decisão e testes no GitHub.

## 1.0.0, 27/12/2026

- Motor de decisão com 43 regras como dados e uma segunda implementação para conferir.
- Interpretador local em português e inglês. Primeira rodada: 77 de 82 frases.
- Aviso para a cozinha com alergênico, lugar e pergunta sobre equipamento dividido.
- Conta em centavos, com desconto por quantidade, serviço e vale-refeição.
- Simulação de 1.000 mesas e 6.500 pedidos.
- Site em português, inglês e espanhol.
