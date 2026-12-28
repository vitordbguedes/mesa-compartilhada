# A mesa compartilhada

Protótipo de pedido em grupo para restaurante. Uma pessoa pede pela mesa, 43 regras decidem quem fica em cada prato, a cozinha recebe o aviso de alergia e a conta sai dividida.

A interface está em português, inglês e espanhol. Os botões PT, EN e ES ficam no topo. A escolha fica em `localStorage` (`vg-lang`) e também pode vir de `?lang=`. Italiano e francês, se estiverem gravados, abrem em inglês.

A leitura do pedido entende português e inglês. A interface em espanhol continua usando essas duas línguas para escrever o pedido.

Pessoas, restaurantes, cardápios e preços são fictícios. Não use este protótipo para decidir o que alguém com alergia pode comer.

## Como rodar

```
npm install
npm run dev
npm run check
```
