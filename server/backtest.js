
// this is a dca backtest that takes in a list of bars and an amount to invest 
// every x days :) amount/price is how many units u get, and the final val is just 
// units*price, so we can compare the gains to what was originally put in 

function dcaBacktest(bars, { amount, everyDays, takeProfit, stopLoss }) {
  let units = 0;          // coins you currently hold, 
  let basis = 0;          // what you paid for the coins you still hold
  let cash = 0;           // money you got from selling
  let totalInvested = 0;
  let totalUnitsBought = 0;
  let lastBuy = null;
  let lastSellIndex = -Infinity;
  let peak = 0;
  let maxDrawdown = 0;
  const buys = [];
  const sells = [];
  const equity = [];

  bars.forEach((bar, i) => {
    const day = Date.parse(bar.time);

    // 1. buy on schedule!
    if (lastBuy === null || (day - lastBuy) / 86400000 >= everyDays) {
      const bought = amount / bar.close;
      units += bought;
      totalUnitsBought += bought;
      basis += amount;
      totalInvested += amount;
      lastBuy = day;
      buys.push({ time: bar.time, price: bar.close });
    }

    // 2. check sell rules (ex. 30-day cooldown after a sale), 
    if (units > 0 && i - lastSellIndex > 30) {
      const avgCost = basis / units;
      let fraction = 0;
      let type = '';

      if (takeProfit && bar.close >= avgCost * (1 + takeProfit.gainPct / 100)) {
        fraction = takeProfit.sellPct / 100;
        type = 'TP';
      } else if (stopLoss && bar.close <= avgCost * (1 - stopLoss.lossPct / 100)) {
        fraction = stopLoss.sellPct / 100;
        type = 'SL';
      }

      if (fraction > 0) {
        cash += units * fraction * bar.close;
        units *= 1 - fraction;
        basis *= 1 - fraction;
        lastSellIndex = i;
        sells.push({ time: bar.time, price: bar.close, type });
      }
    }

    // 3. record portfolio value (coins you hold + cash from sales) so that sales don't look like losses
    const value = units * bar.close + cash;
    equity.push({ time: bar.time, value, invested: totalInvested });

    if (value > peak) peak = value;
    if (peak > 0) maxDrawdown = Math.max(maxDrawdown, (peak - value) / peak);
  });

  const finalValue = equity[equity.length - 1].value;
  return {
    buys,
    sells,
    equity,
    stats: {
      totalInvested,
      finalValue,
      roi: ((finalValue - totalInvested) / totalInvested) * 100,
      purchases: buys.length,
      avgCost: totalInvested / totalUnitsBought,
      maxDrawdown: maxDrawdown * 100,
      sells: sells.length,
    },
  };
}

module.exports = { dcaBacktest };