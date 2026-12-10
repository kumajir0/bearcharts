import PriceChart from '../charts/PriceChart';
import EquityChart from '../charts/EquityChart';
import StatList from './StatList';
import TradeTable from './TradeTable';

// Price chart, stats (side by side when triggers are on), equity curve, and trades.
export default function Results({ result }) {
  const main = result.withTriggers ?? result.plain;
  const compare = Boolean(result.withTriggers);

  return (
    <section aria-label="Backtest results">
      <PriceChart prices={result.prices} buys={main.buys} trades={main.trades} />

      {compare ? (
        <div className="compare">
          <div>
            <h2>Plain DCA</h2>
            <StatList summary={result.plain.summary} />
          </div>
          <div>
            <h2>With triggers</h2>
            <StatList summary={result.withTriggers.summary} trades={result.withTriggers.trades} />
          </div>
        </div>
      ) : (
        <StatList summary={result.plain.summary} />
      )}

      <h2>Portfolio value vs. total invested</h2>
      <EquityChart timeline={main.timeline} plainTimeline={compare ? result.plain.timeline : undefined} />

      {compare && (
        <>
          <h2>Trade history</h2>
          <TradeTable trades={result.withTriggers.trades} />
        </>
      )}
    </section>
  );
}
