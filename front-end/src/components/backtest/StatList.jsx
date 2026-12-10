import { money, money2, percent, signedPercent, signedMoney } from '../../lib/format';

// The six core stats, plus sales when triggers are on.
export default function StatList({ summary, trades }) {
  return (
    <ul className="stats">
      <li>Total invested: {money(summary.totalInvested)}</li>
      <li>Final value: {money(summary.finalValue)}</li>
      <li>ROI: {signedPercent(summary.roi)}</li>
      <li>Purchases: {summary.purchases}</li>
      <li>Average cost: {money2(summary.averageCost)}</li>
      <li>Max drawdown: {percent(summary.maxDrawdown)}</li>
      {trades && (
        <>
          <li>Sales triggered: {trades.length}</li>
          <li>Realized profit: {signedMoney(summary.realizedProfit)}</li>
          <li>Cash from sales: {money(summary.cash)}</li>
        </>
      )}
    </ul>
  );
}
