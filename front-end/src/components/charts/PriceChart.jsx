import { useEffect, useRef } from 'react';
import { createChart } from 'lightweight-charts';

const BUY = '#2196f3';
const TP = '#e67e22';
const SL = '#e53935';

// Daily candlesticks with a marker on every buy, and TP / SL markers on sales.
export default function PriceChart({ prices, buys, trades }) {
  const ref = useRef(null);

  useEffect(() => {
    const chart = createChart(ref.current, { autoSize: true });
    const series = chart.addCandlestickSeries();
    series.setData(prices.map((p) => ({ time: p.date, open: p.open, high: p.high, low: p.low, close: p.close })));

    // Many purchases (daily plans) get smaller markers; details are in the stats and table.
    const size = buys.length > 200 ? 0.5 : 1;
    const markers = [
      ...buys.map((b) => ({ time: b.date, position: 'belowBar', color: BUY, shape: 'arrowUp', size })),
      ...trades.map((t) => ({
        time: t.date,
        position: 'aboveBar',
        color: t.type === 'takeProfit' ? TP : SL,
        shape: 'arrowDown',
        text: t.type === 'takeProfit' ? 'TP' : 'SL',
      })),
    ].sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0));
    series.setMarkers(markers);
    chart.timeScale().fitContent();

    return () => chart.remove();
  }, [prices, buys, trades]);

  return (
    <div
      ref={ref}
      className="chart"
      style={{ height: 360 }}
      role="img"
      aria-label={`Price chart with ${buys.length} purchases and ${trades.length} sales. The numbers are listed below.`}
    />
  );
}
