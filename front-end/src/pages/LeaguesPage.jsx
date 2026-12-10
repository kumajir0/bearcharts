import { Link, useNavigate } from 'react-router';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import LeagueForm from '../components/leagues/LeagueForm';
import JoinForm from '../components/leagues/JoinForm';
import { useCreateLeague, useJoinLeague, useLeagues } from '../hooks/useLeagues';
import { useSymbols, SYMBOL_NAMES } from '../hooks/useSymbols';

export default function LeaguesPage() {
  const leagues = useLeagues();
  const symbols = useSymbols();
  const create = useCreateLeague();
  const join = useJoinLeague();
  const navigate = useNavigate();

  const ready = symbols.isSuccess && Object.values(symbols.data).every((r) => r.from);

  return (
    <>
      <h2>Your leagues</h2>
      {leagues.isPending && <p className="muted">Loading…</p>}
      {leagues.isError && <ErrorMessage error={leagues.error} onRetry={leagues.refetch} />}
      {leagues.isSuccess && leagues.data.length === 0 && (
        <EmptyState>You are not in a league yet. Create one or join with an invite code.</EmptyState>
      )}
      {leagues.isSuccess && leagues.data.length > 0 && (
        <ul className="league-list">
          {leagues.data.map((l) => (
            <li key={l.id}>
              <Link to={`/leagues/${l.id}`}>{l.name}</Link>{' '}
              <span className="muted">
                · {SYMBOL_NAMES[l.symbol] ?? l.symbol} · {l.startDate} → {l.endDate} · {l.memberCount} member{l.memberCount === 1 ? '' : 's'}
                {!l.hasEntry && ' · you have not submitted a strategy'}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="compare">
        <section>
          <h2>Create a league</h2>
          {ready ? (
            <LeagueForm
              ranges={symbols.data}
              isPending={create.isPending}
              onCreate={async (values) => {
                const { league } = await create.mutateAsync(values);
                navigate(`/leagues/${league.id}`);
              }}
            />
          ) : symbols.isError ? (
            <ErrorMessage error={symbols.error} onRetry={symbols.refetch} />
          ) : (
            <p className="muted">Loading prices…</p>
          )}
        </section>
        <section>
          <h2>Join a league</h2>
          <JoinForm
            isPending={join.isPending}
            onJoin={async (code) => {
              const { league } = await join.mutateAsync(code);
              navigate(`/leagues/${league.id}`);
            }}
          />
        </section>
      </div>
    </>
  );
}
