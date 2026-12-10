import { useNavigate } from 'react-router';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import { useDeleteBacktest, useHistory } from '../hooks/useHistory';
import { dateTime, describePlan, signedPercent } from '../lib/format';

export default function HistoryPage() {
  const history = useHistory();
  const remove = useDeleteBacktest();
  const navigate = useNavigate();

  return (
    <>
      <h2>Saved backtests</h2>
      {history.isPending && <p className="muted">Loading…</p>}
      {history.isError && <ErrorMessage error={history.error} onRetry={history.refetch} />}
      {remove.isError && <ErrorMessage error={remove.error} />}
      {history.isSuccess && history.data.length === 0 && (
        <EmptyState>No saved backtests yet. Run one on the Backtest page and save it.</EmptyState>
      )}
      {history.isSuccess && history.data.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Plan</th>
                <th scope="col">Dates</th>
                <th scope="col">ROI</th>
                <th scope="col">Saved</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {history.data.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.config.symbol} · {describePlan(item.config)}</td>
                  <td>{item.config.startDate} → {item.config.endDate}</td>
                  <td>
                    {signedPercent(item.summary.plain.roi)}
                    {item.summary.withTriggers && <> / {signedPercent(item.summary.withTriggers.roi)} with triggers</>}
                  </td>
                  <td>{dateTime(item.createdAt)}</td>
                  <td className="actions">
                    <button type="button" onClick={() => navigate('/', { state: { config: item.config } })}>Open</button>{' '}
                    <button
                      type="button"
                      disabled={remove.isPending && remove.variables === item.id}
                      onClick={() => {
                        if (window.confirm(`Delete "${item.name}"?`)) remove.mutate(item.id);
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
