# As 43 regras

Este arquivo sai do código. Para mudar uma regra, mude `packages/core/src/rules.ts` e rode `npm run docs:rules`.

Quando duas regras valem para o mesmo prato, a mais forte decide: alergia, lei, saúde, dieta, bebida, gosto.

## Alergia

Trava. Ninguém inclui a pessoa, nem ela mesma.

| Regra | O que a pessoa marca | Por que é assim | Fonte |
| --- | --- | --- | --- |
| `allergy.crustaceans` | Alergia a camarão e outros crustáceos | Quem reage a camarão costuma precisar evitar todos os crustáceos, então a regra trava a classe inteira, não só o camarão. | [Anvisa, RDC 727/2022, Anexo III](https://antigo.anvisa.gov.br/documents/10181/6503668/%281%29RDC_727_2022_COMP.pdf/8167fbac-395a-4189-ab43-024e4d3aa667); [ASCIA, perguntas sobre alergia a frutos do mar, 2024](https://www.allergy.org.au/images/pc/ASCIA_PC_Seafood_Allergy_FAQ_2024.pdf); [Woo e Bahna, Clinical and Translational Allergy, 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3294628) |
| `allergy.molluscs` | Alergia a moluscos (lula, polvo, mexilhão) | Não está na lista da Anvisa, mas trava do mesmo jeito: quem reage não pode depender da lista. | Escolha de produto |
| `allergy.fish` | Alergia a peixe | Está na lista de alergênicos de declaração obrigatória da Anvisa. | [Anvisa, RDC 727/2022, Anexo III](https://antigo.anvisa.gov.br/documents/10181/6503668/%281%29RDC_727_2022_COMP.pdf/8167fbac-395a-4189-ab43-024e4d3aa667) |
| `allergy.peanut` | Alergia a amendoim | Está na lista de alergênicos de declaração obrigatória da Anvisa. | [Anvisa, RDC 727/2022, Anexo III](https://antigo.anvisa.gov.br/documents/10181/6503668/%281%29RDC_727_2022_COMP.pdf/8167fbac-395a-4189-ab43-024e4d3aa667) |
| `allergy.treenuts` | Alergia a castanhas | Está na lista de alergênicos de declaração obrigatória da Anvisa. | [Anvisa, RDC 727/2022, Anexo III](https://antigo.anvisa.gov.br/documents/10181/6503668/%281%29RDC_727_2022_COMP.pdf/8167fbac-395a-4189-ab43-024e4d3aa667) |
| `allergy.milk` | Alergia à proteína do leite | Alergia à proteína é diferente de intolerância à lactose: uma trava, a outra pede aceite. | [Anvisa, RDC 727/2022, Anexo III](https://antigo.anvisa.gov.br/documents/10181/6503668/%281%29RDC_727_2022_COMP.pdf/8167fbac-395a-4189-ab43-024e4d3aa667) |
| `allergy.egg` | Alergia a ovo | Está na lista de alergênicos de declaração obrigatória da Anvisa. | [Anvisa, RDC 727/2022, Anexo III](https://antigo.anvisa.gov.br/documents/10181/6503668/%281%29RDC_727_2022_COMP.pdf/8167fbac-395a-4189-ab43-024e4d3aa667) |
| `allergy.soy` | Alergia a soja | Está na lista de alergênicos de declaração obrigatória da Anvisa. | [Anvisa, RDC 727/2022, Anexo III](https://antigo.anvisa.gov.br/documents/10181/6503668/%281%29RDC_727_2022_COMP.pdf/8167fbac-395a-4189-ab43-024e4d3aa667) |
| `allergy.sesame` | Alergia a gergelim | Não está na lista da Anvisa, mas trava do mesmo jeito: quem reage não pode depender da lista. | Escolha de produto |
| `allergy.gluten` | Glúten: nunca, nem traço | Vale para quem não pode nem traço. O sistema não pergunta o diagnóstico. Preparo em equipamento dividido vira pergunta para a cozinha. | [Anvisa, RDC 727/2022, Anexo III](https://antigo.anvisa.gov.br/documents/10181/6503668/%281%29RDC_727_2022_COMP.pdf/8167fbac-395a-4189-ab43-024e4d3aa667); [Thompson e outros, Frontiers in Nutrition, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8021893); [Weisbrod e outros, Nutrients, 2026](https://news-medical.net/news/20261022/Are-shared-fryers-really-off-limits-for-people-with-celiac-disease.aspx) |

## Lei

Trava. Ninguém inclui a pessoa, nem ela mesma.

| Regra | O que a pessoa marca | Por que é assim | Fonte |
| --- | --- | --- | --- |
| `law.minor` | Menor de 18 anos | Servir bebida alcoólica a menor é crime (ECA, art. 243). Barrar também a cerveja 0,0% é decisão de produto, não lei. | [Lei 8.069/1990 (ECA), art. 243](https://www.planalto.gov.br/ccivil_03/leis/l8069.htm); [Decreto 12.709/2025, art. 11](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12709.htm) |
| `law.driver` | Vai dirigir | Qualquer concentração de álcool no sangue sujeita o motorista a penalidade (CTB, art. 276). Cerveja 0,0% passa. | [Lei 9.503/1997 (CTB), art. 276, redação da Lei 12.760/2012](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/L12760.htm); [Decreto 12.709/2025, art. 11](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12709.htm) |

## Saúde

Trava. Ninguém inclui a pessoa, nem ela mesma.

| Regra | O que a pessoa marca | Por que é assim | Fonte |
| --- | --- | --- | --- |
| `health.noAlcohol` | Sem álcool, por saúde | O sistema não pergunta o motivo. Ninguém na mesa fica sabendo que existe um. | [Lei 13.709/2018 (LGPD), arts. 5º, 6º e 11](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) |
| `health.noRaw` | Nada cru, por saúde | Vale para peixe, carne e ovo crus. O motivo também não é pedido. | [Lei 13.709/2018 (LGPD), arts. 5º, 6º e 11](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) |

## Dieta ou convicção

Pergunta. A pessoa fica fora até ela mesma aceitar, item por item.

| Regra | O que a pessoa marca | Por que é assim | Fonte |
| --- | --- | --- | --- |
| `diet.vegan` | Vegano | Escolha da pessoa. Só ela abre exceção, e a exceção vale para um item, não para a noite. | Escolha de produto |
| `diet.vegetarian` | Vegetariano | Escolha da pessoa. Só ela abre exceção, e a exceção vale para um item, não para a noite. | Escolha de produto |
| `diet.pescatarian` | Pescetariano | Escolha da pessoa. Só ela abre exceção, e a exceção vale para um item, não para a noite. | Escolha de produto |
| `diet.noRedMeat` | Sem carne vermelha | Escolha da pessoa. Só ela abre exceção, e a exceção vale para um item, não para a noite. | Escolha de produto |
| `diet.noPork` | Sem carne de porco | O sistema não pergunta se é gosto, saúde ou religião. Convicção religiosa é dado sensível na LGPD. | [Lei 13.709/2018 (LGPD), arts. 5º, 6º e 11](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) |
| `diet.noSeafood` | Sem frutos do mar | Escolha da pessoa. Só ela abre exceção, e a exceção vale para um item, não para a noite. | Escolha de produto |
| `diet.noLactose` | Evita lactose | Intolerância incomoda, mas a dose é da pessoa. Por isso pede aceite em vez de travar. | Escolha de produto |
| `diet.noGluten` | Evita glúten | Para quem evita por escolha. Quem não pode nem traço marca a regra de cima, que trava. | Escolha de produto |
| `diet.noEgg` | Não come ovo | Escolha da pessoa. Só ela abre exceção, e a exceção vale para um item, não para a noite. | Escolha de produto |
| `diet.noSugar` | Evita açúcar | Escolha da pessoa. Só ela abre exceção, e a exceção vale para um item, não para a noite. | Escolha de produto |
| `diet.lowCarb` | Pouco carboidrato | Escolha da pessoa. Só ela abre exceção, e a exceção vale para um item, não para a noite. | Escolha de produto |
| `diet.halal` | Halal | Porco e álcool ficam fora. Outra carne sem certificação também fica fora até a pessoa decidir: o cardápio não prova o abate. | [Lei 13.709/2018 (LGPD), arts. 5º, 6º e 11](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) |
| `diet.kosher` | Kosher | Porco, frutos do mar e carne com leite ficam fora. Carne sem certificação também, até a pessoa decidir. | [Lei 13.709/2018 (LGPD), arts. 5º, 6º e 11](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) |

## Bebida

Sugere. A pessoa fica fora por padrão e entra com um toque.

| Regra | O que a pessoa marca | Por que é assim | Fonte |
| --- | --- | --- | --- |
| `drink.noAlcohol` | Não bebe álcool | Preferência de bebida. O sistema sugere outra e segue. | Escolha de produto |
| `drink.onlyBeer` | De álcool, só cerveja | Preferência de bebida. O sistema sugere outra e segue. | Escolha de produto |
| `drink.onlyWine` | De álcool, só vinho | Preferência de bebida. O sistema sugere outra e segue. | Escolha de produto |
| `drink.noSoda` | Não bebe refrigerante | Preferência de bebida. O sistema sugere outra e segue. | Escolha de produto |
| `drink.onlyZero` | Refrigerante só zero | Preferência de bebida. O sistema sugere outra e segue. | Escolha de produto |

## Gosto

Sugere. A pessoa fica fora por padrão e entra com um toque.

| Regra | O que a pessoa marca | Por que é assim | Fonte |
| --- | --- | --- | --- |
| `taste.onion` | Sem cebola | Preferência. Não trava nada: serve para o pedido chegar do jeito que a pessoa gosta. | Escolha de produto |
| `taste.cilantro` | Sem coentro | Preferência. Não trava nada: serve para o pedido chegar do jeito que a pessoa gosta. | Escolha de produto |
| `taste.mushroom` | Sem cogumelo | Preferência. Não trava nada: serve para o pedido chegar do jeito que a pessoa gosta. | Escolha de produto |
| `taste.olive` | Sem azeitona | Preferência. Não trava nada: serve para o pedido chegar do jeito que a pessoa gosta. | Escolha de produto |
| `taste.chili` | Sem pimenta | Preferência. Não trava nada: serve para o pedido chegar do jeito que a pessoa gosta. | Escolha de produto |
| `taste.pickles` | Sem picles | Preferência. Não trava nada: serve para o pedido chegar do jeito que a pessoa gosta. | Escolha de produto |
| `taste.eggplant` | Sem berinjela | Preferência. Não trava nada: serve para o pedido chegar do jeito que a pessoa gosta. | Escolha de produto |
| `taste.garlic` | Sem alho | Preferência. Não trava nada: serve para o pedido chegar do jeito que a pessoa gosta. | Escolha de produto |
| `taste.ginger` | Sem gengibre | Preferência. Não trava nada: serve para o pedido chegar do jeito que a pessoa gosta. | Escolha de produto |
| `taste.tomato` | Sem tomate | Preferência. Não trava nada: serve para o pedido chegar do jeito que a pessoa gosta. | Escolha de produto |
| `taste.raw` | Prefere nada cru | Preferência. Não trava nada: serve para o pedido chegar do jeito que a pessoa gosta. | Escolha de produto |

## O que passa por cada equipamento

O cardápio diz o que o prato leva. Esta tabela diz o que já passou pela mesma fritadeira, chapa ou bancada. É daqui que saem as perguntas para a cozinha. Restaurantes e cardápios são fictícios.

| Restaurante | Itens | Alergênicos por equipamento dividido |
| --- | --- | --- |
| Quintal 22 | 49 | forno: glúten, leite, ovo, castanhas. fritadeira: leite, peixe, ovo, glúten. fogão: crustáceos, glúten, peixe, leite. bancada fria: crustáceos, ovo, amendoim. chapa: ovo, glúten, leite |
| Kanpai Izakaya | 31 | fritadeira: soja, glúten, crustáceos, ovo, peixe, gergelim, leite. fogão: soja, leite, glúten. chapa: glúten, soja, gergelim. bancada fria: gergelim, peixe, soja, glúten |
| Maré Mansa | 22 | fritadeira: crustáceos, ovo, glúten, peixe. fogão: crustáceos, peixe, moluscos. bancada fria: peixe |
| Tío Taco Cantina | 24 | chapa: glúten, leite, ovo. fritadeira: peixe, glúten, ovo, leite. forno: leite. bancada fria: nenhum |
| Sabor do Líbano | 24 | bancada fria: glúten, leite, gergelim. forno: glúten, leite, gergelim, castanhas. fritadeira: glúten, gergelim. chapa: glúten, ovo. fogão: nenhum |
| Brasa Burger | 22 | chapa: ovo, glúten, leite. fritadeira: ovo, glúten, leite. bancada fria: leite, amendoim |
| Kaigan Sushi | 26 | bancada fria: peixe, soja, glúten, leite, gergelim. fritadeira: crustáceos, glúten, leite, ovo, soja. fogão: soja, ovo, glúten. chapa: glúten, soja, peixe, leite |
| Forno 9 | 25 | forno: glúten, leite, ovo, castanhas, crustáceos. bancada fria: nenhum |
| Cantina Nonna Lia | 24 | forno: glúten, leite. fogão: glúten, ovo, leite, castanhas, crustáceos, moluscos. bancada fria: leite, ovo, glúten |
| Horta Viva | 20 | bancada fria: gergelim, castanhas. fogão: nenhum. chapa: nenhum. forno: castanhas |
