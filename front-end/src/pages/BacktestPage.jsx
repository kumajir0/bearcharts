import { useEffect } from 'react';
import { useLocation } from 'react-router';
import StrategyForm from '../components/backtest/StrategyForm';
import Results from '../components/backtest/Results';
import SaveBacktest from '../components/backtest/SaveBacktest';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import { useSymbols } from '../hooks/useSymbols';
import { useRunBacktest } from '../hooks/useBacktest';
import { fromConfig, PLAN_DEFAULTS } from '../schemas/strategy';

export default function BacktestPage() {
  const symbols = useSymbols();
  const run = useRunBacktest();
  const location = useLocation();
  // A saved backtest opened from the history page.
  const savedConfig = location.state?.config;
  const { mutate } = run;

  useEffect(() => {
    if (savedConfig) mutate(savedConfig);
  }, [savedConfig, mutate]);

  if (symbols.isPending) return <p className="muted">Loading prices…</p>;
  if (symbols.isError) return <ErrorMessage error={symbols.error} onRetry={symbols.refetch} />;
  const ranges = symbols.data;
  const btc = ranges.BTC;
  if (!btc?.from) return <p className="muted">Loading a year of prices from CoinGecko. This takes about a minute the first time…</p>;

  const defaults = savedConfig
    ? fromConfig(savedConfig)
    : { ...PLAN_DEFAULTS, symbol: 'BTC', startDate: btc.from, endDate: btc.to };
  const fieldError = run.error?.fields ? run.error : null;

  return (
    <>
      <StrategyForm
        key={location.key}
        ranges={ranges}
        defaultValues={defaults}
        onSubmit={(config) => run.mutate(config)}
        isPending={run.isPending}
        serverError={fieldError}
      />

      {run.isError && !fieldError && <ErrorMessage error={run.error} onRetry={() => run.mutate(run.variables)} />}
      {run.isIdle && <EmptyState>Choose a strategy and run your first backtest.</EmptyState>}
      {run.isSuccess && (
        <>
          <Results result={run.data} />
          <SaveBacktest config={run.variables} />
        </>
      )}
    </>
  );
}
