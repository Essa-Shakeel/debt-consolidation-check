// UI wiring for Debt Consolidation Check.
import { $, money, months, kpis, table, rowEditor, readForm, onInput, ready } from './ui.js';
import { barChart } from './chart.js';
import { compare } from './calc.js';

const DEFAULTS = [
  { name: 'TD Visa', balance: 4820.17, apr: 20.99, payment: 145 },
  { name: 'Rogers Bank Mastercard', balance: 1187.5, apr: 22.99, payment: 60 },
  { name: 'Line of credit', balance: 6430, apr: 9.2, payment: 65 },
];

const editor = rowEditor($('#debts'), {
  columns: [
    { key: 'name', label: 'Debt', type: 'text', placeholder: 'e.g. Store card' },
    { key: 'balance', label: 'Balance ($)', type: 'number', min: 0 },
    { key: 'apr', label: 'APR (%)', type: 'number', min: 0 },
    { key: 'payment', label: 'Monthly payment ($)', type: 'number', min: 0 },
  ],
  rows: DEFAULTS,
  blank: { name: '', balance: 0, apr: 0, payment: 0 },
  addLabel: '+ Add debt',
  onChange: () => render(),
});
onInput($('#inputs'), render);

function render() {
  const f = readForm($('#inputs'));
  const r = compare(editor.get(), { apr: f.rate, termMonths: f.term, feePct: f.fee, feeAdded: f.feeAdded });
  const { current: cur, consolidation: c, saving } = r;

  kpis($('#kpis'), [
    { label: 'Paid per month now', value: money(cur.monthly) },
    { label: 'Consolidation payment', value: money(c.payment), tone: 'main' },
    { label: saving >= 0 ? 'Saved by consolidating' : 'Extra cost of consolidating', value: money(Math.abs(saving)), tone: saving > 0 ? 'good' : saving < 0 ? 'bad' : '' },
    { label: 'Time to clear now', value: months(cur.months) },
  ]);

  $('#verdict').textContent = r.owed === 0
    ? 'Add your debts to compare them with the loan.'
    : cur.months === Infinity
      ? 'At these payments the current debts never clear. Consolidating is the only option that ends the balance.'
      : saving > 0.5
        ? `Consolidating saves ${money(saving)} in total. The payment is ${money(c.payment)} a month over ${months(c.months)}. Make sure that payment fits your budget.`
        : saving < -0.5
          ? `Consolidating costs ${money(-saving)} more in total, even with a payment of ${money(c.payment)} a month. Keep the current debts.`
          : 'The two options cost about the same in total.';

  table($('#table'), ['Option', 'Monthly payment', 'Time to clear', 'Interest and fees', 'Total paid'], [
    ['Keep current debts', money(cur.monthly), months(cur.months), money(cur.totalInterest), money(cur.totalPaid)],
    ['Consolidation loan', money(c.payment), months(c.months), money(c.extraCost), money(c.totalCost)],
  ], { num: [1, 3, 4], highlight: saving > 0.5 ? [1] : [] });

  barChart($('#chart'), {
    labels: ['Keep current debts', 'Consolidation loan'],
    series: [{ name: 'Total paid', data: [cur.totalPaid, c.totalCost] }],
    y: (v) => money(v, 0),
  });
}

render();
ready();
