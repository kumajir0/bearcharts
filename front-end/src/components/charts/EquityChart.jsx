import { useEffect, useRef } from 'react';
import { createChart } from 'lightweight-charts';

// Portfolio value vs. total invested. With triggers, the plain plan is drawn too.
export default function EquityChart({ timeline, plainTimeline }) {
  const ref = useRef(null);

  useEffect(() => {
    const chart = createChart(ref.current, { autoSize: true });
    const line = (options, key, data) => {
      chart.addLineSeries({ lineWidth: 2, priceLineVisible: false, ...options })
        .setData(data.map((p) => ({ time: p.date, value: p[key] })));
    };
    line({ color: '#888888', lineStyle: 2, title: 'Total invested' }, 'invested', timeline);
    if (plainTimeline) line({ color: '#2196f3', title: 'Plain DCA' }, 'value', plainTimeline);
    line({ color: '#e67e22', title: plainTimeline ? 'With triggers' : 'Portfolio value' }, 'value', timeline);
    chart.timeScale().fitContent();
    return () => chart.remove();
  }, [timeline, plainTimeline]);

  return <div ref={ref} className="chart" style={{ height: 240 }} role="img" aria-label="Portfolio value compared with total invested" />;
}
