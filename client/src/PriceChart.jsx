// this file is the main react component that changes stuff 
// when the user presses a button lol , feel free to change any colors anywhere

import { useEffect, useRef } from 'react';
import { createChart } from 'lightweight-charts';

function PriceChart({ bars, buys, sells }) {
  const ref = useRef(null);

  useEffect(() => {
    const chart = createChart(ref.current, { autoSize: true });
    const series = chart.addCandlestickSeries();
    series.setData(bars);

    const markers = [
      ...buys.map((b) => ({
        time: b.time,
        position: 'belowBar',
        color: '#2196f3',
        shape: 'arrowUp',
      })),
      ...sells.map((s) => ({
        time: s.time,
        position: 'aboveBar',
        color: '#e67e22',
        shape: 'arrowDown',
        text: s.type,
      })),
    ].sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0));

    series.setMarkers(markers);
    chart.timeScale().fitContent();

    return () => chart.remove();
  }, [bars, buys, sells]);

  return <div ref={ref} style={{ height: 360 }} />;
}

export default PriceChart;