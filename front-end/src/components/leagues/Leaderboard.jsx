import EmptyState from '../common/EmptyState';
import { describePlan, money, percent, signedPercent } from '../../lib/format';

// Highest ROI first; ties go to the lower max drawdown. Scores come from the server.
export default function Leaderboard({ entries }) {
  if (!entries.length) return <EmptyState>No strategies yet. Submit yours to take the lead.</EmptyState>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">Rank</th>
            <th scope="col">Member</th>
            <th scope="col">Strategy</th>
            <th scope="col">ROI</th>
            <th scope="col">Max drawdown</th>
            <th scope="col">Final value</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e) => (
            <tr key={e.user.id} className={e.isYou ? 'you' : undefined}>
              <td>{e.rank}</td>
              <td>{e.user.name}{e.isYou && ' (you)'}</td>
              <td>{describePlan(e)}</td>
              <td>{signedPercent(e.roi)}</td>
              <td>{percent(e.maxDrawdown)}</td>
              <td>{money(e.finalValue)} of {money(e.totalInvested)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
