// One place for number and date formats, so they look the same everywhere.

const usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const usd2 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const units = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 });

export const money = (n) => usd0.format(n);
export const money2 = (n) => usd2.format(n);
export const amount = (n) => units.format(n);

// Signed, so gains and losses do not rely on color: +12.3% / −4.0%
export function signedPercent(n, digits = 1) {
  const s = Math.abs(n).toFixed(digits);
  if (Number(s) === 0) return `${(0).toFixed(digits)}%`;
  return `${n > 0 ? '+' : '−'}${s}%`;
}

export const percent = (n, digits = 1) => `${n.toFixed(digits)}%`;
export const signedMoney = (n) => `${n >= 0 ? '+' : '−'}${usd2.format(Math.abs(n))}`;

// Dates stay as the server sent them ('YYYY-MM-DD'): converting to local time
// can move them by a day.
export const date = (d) => d;
export const dateTime = (iso) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

export const FREQUENCY_LABELS = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly' };

export function describePlan({ amount: a, frequency, triggers }) {
  const parts = [`${money(a)} ${frequency}`];
  if (triggers?.takeProfit) parts.push(`TP +${triggers.takeProfit.threshold}% → sell ${triggers.takeProfit.sellPercent}%`);
  if (triggers?.stopLoss) parts.push(`SL −${triggers.stopLoss.threshold}% → sell ${triggers.stopLoss.sellPercent}%`);
  return parts.join(' · ');
}
