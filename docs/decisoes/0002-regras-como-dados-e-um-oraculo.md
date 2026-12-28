# 2. Regras como dados, com uma segunda implementação para conferir

**Contexto.** São 43 regras e 267 pratos. Regra espalhada em `if` some de vista, e um teste que repete o código só prova que o código é igual a ele mesmo.

**Opções**

1. Condições no código, com testes de exemplo.
2. Regras em uma lista de dados, com testes de exemplo.
3. Regras em uma lista de dados e uma segunda implementação, escrita em separado, que precisa concordar em tudo.

**Decisão.** A terceira. O catálogo está em `rules.ts` e o oráculo, em `packages/core/test/oracle.ts`. O oráculo é uma tabela plana e não lê o catálogo.

**Consequência.** Mudar uma regra exige mudar os dois lugares, de propósito. A documentação das regras e a página do site saem do mesmo catálogo, então não ficam para trás. O oráculo não protege contra um entendimento errado que eu tenha repetido nos dois.
