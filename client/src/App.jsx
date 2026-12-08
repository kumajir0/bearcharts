

// creates a piece of data (message) that React watches,
// so when we update it, the page changes!
// useEffect with [] runs when page loads, and fetch asks for the server api and then we 
// store it in setMessage :p 
import { useState } from 'react';
import PriceChart from './PriceChart';
import EquityChart from './EquityChart';

// the dates are within the past year bc CoinGecko free API only goes back 1 year, 
// so we can't test earlier than that unless we wanna pay

function App() {

  const [asset, setAsset] = useState('BTC');

  const [slOn, setSlOn] = useState(false);
  const [slLoss, setSlLoss] = useState(20);
  const [slSell, setSlSell] = useState(100);

  // for saving our results and such!
  const [saved, setSaved] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('bearcharts-strategies')) || [];
  } catch {
    return [];
  }
});
  const [name, setName] = useState('');

  const [amount, setAmount] = useState(100);
  const [everyDays, setEveryDays] = useState(7);
  const [startDate, setStartDate] = useState('2026-01-05');
  const [endDate, setEndDate] = useState('2026-11-30');
  const [tpOn, setTpOn] = useState(true);
  const [tpGain, setTpGain] = useState(30);
  const [tpSell, setTpSell] = useState(50);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // this part creates a list of React's state and writes the list to 
  // localStorage, so that instead of having accounts, each "new" data is saved
  // on the browser :) js so we don't gotta do MongoDB lol
  function persist(list) {
    setSaved(list);
    localStorage.setItem('bearcharts-strategies', JSON.stringify(list));
  }

  function saveStrategy() {
    if (!name.trim()) {
      setError('Give your strategy a name first.');
      return;
    }
    const settings = { asset, amount, everyDays, startDate, endDate, tpOn, tpGain, tpSell, slOn, slLoss, slSell };
    persist([...saved, { id: Date.now(), name: name.trim(), settings }]);
    setName('');
    setError('');
  }

  function loadStrategy(s) {
    setAsset(s.asset);
    setAmount(s.amount);
    setEveryDays(s.everyDays);
    setStartDate(s.startDate);
    setEndDate(s.endDate);
    setTpOn(s.tpOn);
    setTpGain(s.tpGain);
    setTpSell(s.tpSell);
    setSlOn(s.slOn);
    setSlLoss(s.slLoss);
    setSlSell(s.slSell);
  }

  function deleteStrategy(id) {
    persist(saved.filter((s) => s.id !== id));
  }
  // need this to prevent default, so do not touch if u dont gotta pls!
  async function runBacktest(e) {
    e.preventDefault();
    setError('');
    setResult(null);

    const res = await fetch('http://localhost:3001/api/backtest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        asset, 
        amount,
        everyDays,
        startDate,
        endDate,
        takeProfit: tpOn ? { gainPct: tpGain, sellPct: tpSell } : null,
        stopLoss: slOn ? { lossPct: slLoss, sellPct: slSell } : null,
      }),
    });
    const data = await res.json();

    if (!res.ok) setError(data.error);
    else setResult(data);
  }

  // which run to draw on the chart: the one with sell rules if it exists
  const main = result && (result.withRules || result.plain);
  // do not touch these PLZ they r logic
  const rows = [
    ['Total invested', (s) => '$' + s.totalInvested.toFixed(0)],
    ['Final value', (s) => '$' + s.finalValue.toFixed(0)],
    ['ROI', (s) => s.roi.toFixed(1) + '%'],
    ['Purchases', (s) => s.purchases],
    ['Average cost', (s) => '$' + s.avgCost.toFixed(2)],
    ['Max drawdown', (s) => s.maxDrawdown.toFixed(1) + '%'],
    ['Sells triggered', (s) => s.sells],
  ];

  // this bit is just purely HTML stuffs, so feel free to change anything & everything!!
  return (
    <div>
      <h1>BearCharts</h1>

      <form onSubmit={runBacktest}>
        <label>
          Asset{' '}
          <select value={asset} onChange={(e) => setAsset(e.target.value)}>
            <option value="BTC">Bitcoin (BTC)</option>
            <option value="ETH">Ethereum (ETH)</option>
          </select>
        </label>


        <br />
        <label>
          Amount ($){' '}
          <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
        </label>
        <br />


        <label>
          Frequency{' '}
          <select value={everyDays} onChange={(e) => setEveryDays(Number(e.target.value))}>
            <option value={1}>Daily</option>
            <option value={7}>Weekly</option>
            <option value={30}>Monthly</option>
          </select>
        </label>
        <br />


        <label>
          Start <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </label>
        <br />


        <label>
          End <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </label>
        <br />


        <label>
          <input type="checkbox" checked={tpOn} onChange={(e) => setTpOn(e.target.checked)} /> Take profit
        </label>
        {tpOn && (
          <span>
            {' '}when up{' '}
            <input type="number" value={tpGain} onChange={(e) => setTpGain(Number(e.target.value))} style={{ width: 60 }} />
            % sell{' '}
            <input type="number" value={tpSell} onChange={(e) => setTpSell(Number(e.target.value))} style={{ width: 60 }} />
            % of holdings
          </span>
        )}
        <br />
        
        <label>
        <input type="checkbox" checked={slOn} onChange={(e) => setSlOn(e.target.checked)} /> Stop loss
          </label>
          {slOn && (
            <span>
              {' '}when down{' '}
              <input type="number" value={slLoss} onChange={(e) => setSlLoss(Number(e.target.value))} style={{ width: 60 }} />
              % sell{' '}
              <input type="number" value={slSell} onChange={(e) => setSlSell(Number(e.target.value))} style={{ width: 60 }} />
              % of holdings
            </span>
          )}
      <br />

        <button type="submit">Run backtest</button>
      </form>
      
      <h3>Saved strategies</h3>
      <input
        placeholder="Strategy name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />{' '}
      <button type="button" onClick={saveStrategy}>Save current settings</button>
      <h6> To see your strategy, load it from the list below and press 'Run Backtest'! </h6>
      {saved.length === 0 && <p>No saved strategies yet.</p>}
      <ul>
        {saved.map((s) => (
          <li key={s.id}>
            {s.name} ({s.settings.asset}, ${s.settings.amount} every {s.settings.everyDays} days){' '}
            <button type="button" onClick={() => loadStrategy(s.settings)}>Load</button>{' '}
            <button type="button" onClick={() => deleteStrategy(s.id)}>Delete</button>
          </li>
        ))}
      </ul>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {result && (
        <>
          <PriceChart bars={result.bars} buys={main.buys} sells={main.sells} />
          <h3>Portfolio value vs. total invested</h3>
          <EquityChart equity={main.equity} />

          <table>
            <thead>
              <tr>
                <th></th>
                <th>Plain DCA</th>
                {result.withRules && <th>With sell rule</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, fmt]) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td>{fmt(result.plain.stats)}</td>
                  {result.withRules && <td>{fmt(result.withRules.stats)}</td>}
                </tr>
              ))}
            </tbody>
          </table> 
          <p> * Backtests show how a strategy would have performed in the past. Past performance doesn't predict future results! </p>
        </>
      )}
    </div>
  );
}

export default App;