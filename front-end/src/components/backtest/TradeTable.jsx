import EmptyState from '../common/EmptyState';
import { amount, money2, signedMoney } from '../../lib/format';

// Every triggered sale. Each row has a TP or SL marker on the price chart.
export default function TradeTable({ trades }) {
  if (!trades.length) return <EmptyState>No sales were triggered in this period.</EmptyState>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Type</th>
            <th scope="col">Price</th>
            <th scope="col">Units sold</th>
            <th scope="col">Proceeds</th>
            <th scope="col">Realized profit</th>
          </tr>
        </thead>
        <tbody>
          {trades.map((t) => (
            <tr key={t.date}>
              <td>{t.date}</td>
              <td>{t.type === 'takeProfit' ? 'Take-profit (TP)' : 'Stop-loss (SL)'}</td>
              <td>{money2(t.price)}</td>
              <td>{amount(t.units)}</td>
              <td>{money2(t.proceeds)}</td>
              <td>{signedMoney(t.profit)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
