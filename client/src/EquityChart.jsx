//PLEASE feel free to change any colors or styles, this is the 
// chart that gets drawn when u run a backtest!

import { useEffect, useRef } from 'react';
import { createChart } from 'lightweight-charts';

function EquityChart({ equity }) {
  const ref = useRef(null);

  useEffect(() => {
    const chart = createChart(ref.current, { autoSize: true });

    const value = chart.addLineSeries({
      color: '#e67e22',
      lineWidth: 2,
      title: 'Portfolio value',
    });
    const invested = chart.addLineSeries({
      color: '#888888',
      lineWidth: 2,
      lineStyle: 2,
      title: 'Total invested',
    });

    value.setData(equity.map((p) => ({ time: p.time, value: p.value })));
    invested.setData(equity.map((p) => ({ time: p.time, value: p.invested })));
    chart.timeScale().fitContent();

    return () => chart.remove();
  }, [equity]);

  return <div ref={ref} style={{ height: 240 }} />;
}

export default EquityChart;