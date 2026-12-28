# 1. O intérprete não tem poder de decisão

**Contexto.** O pedido chega em linguagem natural. Quem interpreta, código ou modelo, erra. Em uma mesa com alergia, um erro de leitura não pode virar prato na frente da pessoa errada.

**Opções**

1. Um modelo lê a frase, conhece os perfis e devolve o pedido pronto.
2. Um modelo lê a frase e propõe; um segundo modelo confere.
3. A leitura devolve só prato, quantidade e destino. Um motor de regras, sem modelo, decide depois.

**Decisão.** A terceira. O tipo `Interpretation` não tem campo para "pode comer" nem para "ignore a regra".

**Consequência.** O pior que uma leitura errada ou enganada por texto malicioso consegue é pedir o prato errado. A trava continua valendo. O custo é que o intérprete não resolve sozinho frases que dependem do perfil: "pra quem bebe" sai como destino e vira pessoas só em `apply`.
