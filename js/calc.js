// Debt consolidation check: today's debts at their own payments vs one consolidation loan, fees included. Pure math, no DOM.
import { round2, pmt, sum } from './fin.js';

export const MAX_MONTHS = 600;

/** Pay one debt at a fixed monthly payment. Interest is balance x APR / 12, rounded to the cent. */
export function payDown(balance, apr, payment) {
  const r = Math.max(0, Number(apr) || 0) / 1200;
  const pay0 = Math.max(0, Number(payment) || 0);
  let bal = round2(Math.max(0, Number(balance) || 0)), months = 0, interest = 0, paid = 0;
  while (bal > 0 && months < MAX_MONTHS) {
    months++;
    const it = round2(bal * r);
    const due = round2(bal + it);
    const pay = Math.min(pay0, due);
    interest = round2(interest + it);
    paid = round2(paid + pay);
    bal = round2(due - pay);
  }
  return { months: bal > 0 ? Infinity : months, interest, paid };
}

/**
 * debts: [{balance, apr, payment}] with APR as a percent. loan: {apr, termMonths, feePct, feeAdded}.
 * feeAdded true: the fee is added to the loan. false: the fee is paid in cash on day one.
 * Returns numbers only. saving is what you keep: positive means consolidating costs less.
 */
export function compare(debts, loan) {
  const list = (debts || [])
    .map((d) => ({ balance: Math.max(0, Number(d.balance) || 0), apr: d.apr, payment: d.payment }))
    .filter((d) => d.balance > 0);
  const owed = round2(sum(list.map((d) => d.balance)));
  const paths = list.map((d) => payDown(d.balance, d.apr, d.payment));

  const current = {
    months: paths.length ? Math.max(...paths.map((p) => p.months)) : 0,
    totalInterest: round2(sum(paths.map((p) => p.interest))),
    totalPaid: round2(sum(paths.map((p) => p.paid))),
    monthly: round2(sum(list.map((d) => Number(d.payment) || 0))),
  };

  const n = Math.min(MAX_MONTHS, Math.max(1, Math.round(Number(loan.termMonths) || 0)));
  const fee = round2((owed * Math.max(0, Number(loan.feePct) || 0)) / 100);
  const principal = loan.feeAdded ? round2(owed + fee) : owed;
  const payment = round2(pmt(Math.max(0, Number(loan.apr) || 0) / 1200, n, principal));
  const totalCost = round2(payment * n + (loan.feeAdded ? 0 : fee));
  const consolidation = { principal, fee, payment, months: n, totalCost, extraCost: round2(totalCost - owed) };

  return { owed, current, consolidation, saving: round2(current.totalPaid - totalCost) };
}
