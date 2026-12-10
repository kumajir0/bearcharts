import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../../hooks/useAuth';
import { useSaveBacktest } from '../../hooks/useHistory';

export default function SaveBacktest({ config }) {
  const { user } = useAuth();
  const location = useLocation();
  const save = useSaveBacktest();
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  if (!user) {
    return (
      <p className="muted">
        <Link to="/login" state={{ from: location }}>Log in</Link> or <Link to="/signup">sign up</Link> to save this backtest.
      </p>
    );
  }

  function submit(e) {
    e.preventDefault();
    if (!name.trim()) return setError('Give this backtest a name.');
    setError('');
    save.mutate({ name: name.trim(), config }, { onSuccess: () => setName('') });
  }

  return (
    <form className="save-form" onSubmit={submit} noValidate>
      <label htmlFor="save-name">Save as</label>{' '}
      <input
        id="save-name" placeholder="Strategy name" value={name} maxLength={80}
        aria-invalid={error ? true : undefined}
        onChange={(e) => { setName(e.target.value); save.reset(); }}
      />{' '}
      <button type="submit" disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save'}</button>
      {error && <div className="field-error" role="alert">{error}</div>}
      {save.isError && <div className="field-error" role="alert">{save.error.message}</div>}
      {save.isSuccess && (
        <div className="success" role="status">
          Saved. See it in <Link to="/history">Saved backtests</Link>.
        </div>
      )}
    </form>
  );
}
