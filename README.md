# Debt Consolidation Check

Is that consolidation loan actually cheaper? Compare total cost, fees included.

**Live demo: [essa-shakeel.github.io/debt-consolidation-check/](https://essa-shakeel.github.io/debt-consolidation-check/)**

[![Debt Consolidation Check screenshot](assets/preview.png)](https://essa-shakeel.github.io/debt-consolidation-check/)

[![tests](https://github.com/Essa-Shakeel/debt-consolidation-check/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/debt-consolidation-check/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #16 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Debt.

## Features

- Simulates each current debt at its own monthly payment, with months to clear and total interest
- Prices a consolidation loan from rate and term, with an origination fee
- Adds the fee to the loan or pays it in cash, your choice
- Shows total paid under each option and the difference
- Plain-language verdict and a bar chart of total paid

## How it works

Each debt accrues `balance x APR / 12` and is paid at its own payment. The loan payment is `PMT = P x r / (1 - (1 + r)^-n)`, where `P` is the owed amount plus any financed fee and `r` is the rate divided by 12. Savings are the current total paid minus the loan's total cost, fee included.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/debt-consolidation-check.git
cd debt-consolidation-check
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
