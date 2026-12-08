
//ignore...
const { dcaBacktest } = require('./backtest');
const { getBars } = require('./marketData');

// creates the server + lets react talk to the server without getting
// blocked requests :) 
const express = require('express'); 
const cors = require('cors');

// this part is so that the server can read JSON, needed for backtest stufs
const app = express(); 
app.use(cors());
app.use(express.json());

// defines a route for when someone visits the url :p 
app.get('/api/hello', (req, res) => {
    res.json({message: 'Hello!!'});
});

// TEMPORARY: fake prices until we plug in CoinGecko lol
function fakeBars(startDate, endDate) {
  const bars = [];
  let price = 100;
  // changed so that date stuff works properly :) 
  for (let d = new Date(startDate); d <= new Date(endDate); d.setUTCDate(d.getUTCDate() + 1)) {
    const open = price;
    const close = open * (1 + (Math.random() - 0.48) * 0.04);
    const high = Math.max(open, close) * (1 + Math.random() * 0.01);
    const low = Math.min(open, close) * (1 - Math.random() * 0.01);
    price = close;
    bars.push({ time: d.toISOString().slice(0, 10), open, high, low, close });
  }
  return bars;
}

// req.body is the JSON the frontend sends, which express.json() lets us read! 
app.post('/api/backtest', async (req, res) => {
  const { asset, amount, everyDays, startDate, endDate, takeProfit, stopLoss } = req.body;

  if (!(amount > 0) || !(everyDays > 0)) {
    return res.status(400).json({ error: 'Amount and frequency must be greater than 0.' });
  }
  if (!startDate || !endDate || startDate >= endDate) {
    return res.status(400).json({ error: 'Start date must be before end date.' });
  }
  const oldest = new Date(Date.now() - 364 * 86400000).toISOString().slice(0, 10);
  if (startDate < oldest) {
    return res.status(400).json({ error: `Free price data only goes back to ${oldest}. Pick a later start date.` });
  }

  try {
    const bars = await getBars(asset, startDate, endDate);
    if (bars.length < 2) {
      return res.status(400).json({ error: 'Not enough price data in that range.' });
    }
    const plain = dcaBacktest(bars, { amount, everyDays });
    const withRules =
      takeProfit || stopLoss
        ? dcaBacktest(bars, { amount, everyDays, takeProfit, stopLoss })
        : null;
    res.json({ bars, plain, withRules });
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});


app.listen(3001, () => {
    console.log('Server running on http://localhost:3001');
});


