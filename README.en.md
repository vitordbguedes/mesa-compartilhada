# A mesa compartilhada (the shared table)

One person orders for the whole table. 43 rules decide who is on each dish, the kitchen gets the allergy warning and the bill comes out split.

[Open the site](https://vitordbguedes.github.io/mesa-compartilhada/?lang=en) · [Leia em português](README.md)

An independent concept, not official. Comer Fora is an iFood product; what is mine is the shared table idea, the prototype and the presentations. People, restaurants, menus and prices are fictional. Do not use this prototype to decide what someone with an allergy can eat.

## The problem

Delivery apps already have group orders: everyone opens a link and picks their own dish. That solves the office lunch. It does not solve the plate in the middle of the table, ordered by one person on behalf of the others.

Whoever orders has to remember who has an allergy, who is driving, who is vegan and who is not drinking. Or ask in front of everyone.

## What it does

- Reads the order the way people speak, in Portuguese, English or Spanish: "Garlic shrimp for the table, a bucket of beer for those who drink".
- Decides, per person and per dish, who gets it. Allergy, law and health lock. Diet asks. Drinks and taste suggest.
- Writes three copies of the same order: the table's, the kitchen's and each person's. The reason someone is left out exists only on that person's copy.
- Asks the kitchen when a dish has no allergen but goes through the same fryer.
- Suggests the smallest number of dishes that feeds whoever was left without one.
- Splits the bill to the cent, only among those who ate.
- For dinner at home, ranks restaurants by the person with the fewest options.

## How it decides

What reads the sentence does not decide who eats. The reading returns dish, quantity and audience. There is no field to say that someone may eat. A rule engine, with no model and no randomness, decides afterwards.

The design is in [docs/arquitetura.md](docs/arquitetura.md) and the decision records in [docs/decisoes](docs/decisoes), both in Portuguese.

## Evidence

| What was tested | Result | How to repeat |
| --- | --- | --- |
| 43 rules against 267 dishes, in two separate implementations | They agree in every case | `npm test` |
| 1,000 random tables and 6,500 orders, each repeated with a sabotaged reading | 316,708 seats checked, no locked dish served, every bill added up to the cent | `npm run simulate` |
| The same orders, if the app just obeyed | 1,944 of them, 30%, would put something in front of a person who cannot eat or drink it | `npm run simulate` |
| 122 sentences saved before the code could read them | 115 right on the first run: 77 of 82 in Portuguese and English, 38 of 40 in Spanish | `npm run eval` |

The random tables are harder than real life on purpose. The numbers measure the system, not the public. External sources are in [docs/fontes.md](docs/fontes.md).

## Limits

- Not yet tested with people ordering in a real restaurant.
- Not yet measured with a language model in place of the local interpreter.
- Real menus come without recipe cards. Without one, the dish would have to stay locked for anyone with an allergy.
- Irony, hints and regional slang go unnoticed.
- No payment, voice or link to a restaurant system.

## How to run

Needs Node 22.18 or newer.

```
npm install
npm run dev      # opens the site
npm run check    # types, lint, tests, simulation, evaluation and build
```

There are no keys and no server. Everything runs in the browser.

## Author

A project by [Vitor Guedes](https://vitordbguedes.github.io/vitor-guedes-portfolio/en/). Built with AI agents; the business rules, the product decisions and the validation are mine.

© 2026 Vitor Guedes. All rights reserved. The code is public for reading and evaluation; the terms are in [LICENSE](LICENSE).
