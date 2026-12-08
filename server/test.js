// this is js a test set lol feel free 2 change it when u run 

const { dcaBacktest } = require('./backtest');

const bars = [
  { time: '2024-01-01', close: 100 },
  { time: '2024-01-02', close: 100 },
  { time: '2024-01-03', close: 150 },
];

const result = dcaBacktest(bars, {
  amount: 100,
  everyDays: 1,
  takeProfit: { gainPct: 30, sellPct: 50 },
});
console.log(result.stats, result.sells);