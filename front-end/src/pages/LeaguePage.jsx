import { useState } from 'react';
import { Link, useParams } from 'react-router';
import ErrorMessage from '../components/common/ErrorMessage';
import EntryForm from '../components/leagues/EntryForm';
import Leaderboard from '../components/leagues/Leaderboard';
import { useLeaderboard, useSubmitEntry } from '../hooks/useLeagues';
import { SYMBOL_NAMES } from '../hooks/useSymbols';
import { fromConfig, PLAN_DEFAULTS } from '../schemas/strategy';
import { signedPercent } from '../lib/format';

export default function LeaguePage() {
  const { id } = useParams();
  const board = useLeaderboard(id);
  const submit = useSubmitEntry(id);
  const [copied, setCopied] = useState(false);

  if (board.isPending) return <p className="muted">Loading…</p>;
  if (board.isError) {
    return (
      <>
        <ErrorMessage error={board.error} onRetry={board.error.status === 404 ? undefined : board.refetch} />
        <p><Link to="/leagues">Back to your leagues</Link></p>
      </>
    );
  }

  const { league, entries } = board.data;
  const mine = entries.find((e) => e.isYou);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(league.inviteCode);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <h2>{league.name}</h2>
      <p className="muted">
        {SYMBOL_NAMES[league.symbol] ?? league.symbol} · {league.startDate} → {league.endDate} · {league.memberCount} member{league.memberCount === 1 ? '' : 's'}
      </p>
      <p>
        Invite code: <code>{league.inviteCode}</code>{' '}
        <button type="button" onClick={copyCode}>{copied ? 'Copied' : 'Copy'}</button>
      </p>

      <h2>Leaderboard</h2>
      <Leaderboard entries={entries} />

      <h2>{mine ? 'Your strategy' : 'Submit your strategy'}</h2>
      <p className="muted">
        Everyone uses the league's asset and dates. The server runs each strategy and calculates the score.
        {mine && <> You are #{mine.rank} with {signedPercent(mine.roi)}.</>}
      </p>
      <EntryForm
        key={mine ? mine.submittedAt : 'new'}
        defaultValues={mine ? fromConfig(mine) : PLAN_DEFAULTS}
        hasEntry={Boolean(mine)}
        onSubmit={(plan) => submit.mutate(plan)}
        isPending={submit.isPending}
        serverError={submit.error?.fields ? submit.error : null}
      />
      {submit.isError && !submit.error.fields && <ErrorMessage error={submit.error} />}
      {submit.isSuccess && <p className="success" role="status">Strategy submitted.</p>}
      <p><Link to="/leagues">Back to your leagues</Link></p>
    </>
  );
}
