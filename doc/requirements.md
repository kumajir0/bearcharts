# BearCharts — Requirements

What BearCharts should do, level by level. For task breakdown, owners, and API shapes, see [developer-tasks.md](developer-tasks.md).

---

## 1. Core Concepts

### A. Dollar-Cost Averaging (DCA)

With **DCA**, you buy the same dollar amount on a schedule, such as $50 every Friday, whatever the price is.

- **Why use it?** It takes the guesswork out of timing. The same $100 buys more when the price is low and less when it is high.
- **The alternative:** investing everything at once (a "lump sum"), which does better if prices rise from day one and worse if you happen to buy at a peak.

### B. Backtesting

A **backtest** replays a strategy against past prices and shows where it would have ended up.

- **Example:** "If I had put $50 into Bitcoin every week for the past year, what would I have now?"
- **Limit:** it shows what would have happened, not what will happen.

### C. Terms used in the app

| Term | Meaning |
|---|---|
| **ROI** | (Final value − total invested) / total invested |
| **Average cost** | Total invested / total units bought |
| **Cost basis** | What you paid for the units you still hold |
| **Realized profit** | Profit locked in by selling |
| **Unrealized profit** | Profit on units you still hold |
| **Max drawdown** | The largest drop from an earlier peak |
| **Take-profit / stop-loss** | Rules that sell automatically after a set gain or loss |

---

## 2. Scope and Priority

Core features come from our class proposal and must work by demo day. Stretch features start only after the core works.

| Level | Feature | Priority |
|---|---|---|
| 0 | Accounts | **Core** (Google login, audit log, and account deletion are stretch) |
| 1 | DCA backtest and charts | **Core** |
| 2 | Multi-asset portfolio | Stretch |
| 3 | Take-profit and stop-loss | **Core** (single asset) |
| 4 | AI advisor | Stretch |
| 5 | Strategy Showdown leaderboard | **Core** |

The level numbers are labels, not the build order. The order is in [developer-tasks.md](developer-tasks.md#timeline).

---

## 3. Features

### 3.1 Level 0: Accounts

Accounts let users save strategies and join leagues.

- **Sign up** with name, email, and password. Emails are unique, and passwords are at least 8 characters.
- **Log in and log out.** Users stay logged in after a page refresh.
- **Profile.** View and update your own name and password.
- **Privacy.** Users can only see and change their own data. Password hashes never leave the server.
- **Stretch:** Google login, an audit log of account events, and account deletion by soft delete (`deletedAt` is set, and the user can no longer log in).

**Accepted when:** a new user can sign up, refresh the page and stay logged in, change their name, and log out. A logged-out visitor who opens a protected page is sent to the login page.

---

### 3.2 Level 1: DCA Backtest

The main simulator: one asset, a simple plan, and a clear result.

- **Strategy form:** asset, amount per purchase (USD), frequency (daily, weekly, or monthly), start date, and end date.
- **Validation:** the amount is more than 0, the end date is after the start date, and both dates fall within the prices we have.
- **Stats:** total invested, final value, ROI, number of purchases, average cost, and max drawdown.
- **Price chart:** daily candlesticks with a marker on every buy.
- **Equity curve:** portfolio value vs. total invested.
- **Price data:** stored in our own database and updated daily. Bitcoin is the core asset; Ethereum uses the same code.
- **Saved backtests:** logged-in users can save, view, and delete them.

**Accepted when:** "$100 per week into BTC over the past year" shows both charts and all six stats, and invalid input shows a message next to the field.

---

### 3.3 Level 2: Multi-Asset Portfolio *(stretch)*

Split each purchase across several assets.

- **Portfolio builder:** add and remove assets and give each a weight. Weights must total 100%.
- **Results:** the same stats and equity curve for the whole portfolio, plus a breakdown per asset.
- **Allocation pie chart** of the chosen weights.
- **More assets:** Solana, then stocks such as Apple and Tesla. Stocks do not trade on weekends and holidays, so those purchases move to the next trading day.

**Accepted when:** 60% BTC / 40% ETH runs and shows a breakdown that adds up to the portfolio total, and 60% / 30% cannot be submitted.

---

### 3.4 Level 3: Smart Triggers

Sell automatically when a gain or loss reaches a threshold.

- **Settings:** turn take-profit and stop-loss on or off separately. Each has a threshold (%) and a share of holdings to sell (%).
- **Comparison:** plain DCA and DCA + triggers, side by side.
- **Sell markers** on the price chart, labeled `TP` or `SL`.
- **Trade history:** date, type, price, units, and realized profit.

**Accepted when:** adding a 30% take-profit to a plan shows both results side by side, and every sell in the table has a marker on the chart.

---

### 3.5 Level 4: AI Advisor *(stretch)*

Explains a backtest in plain English.

- **Chat panel** opened from the results page, aware of the backtest on screen.
- **Grounded answers** that use the backtest's numbers and say so when the data cannot answer a question.
- **Streaming**, so text appears as it is written.
- **Tools (last):** the advisor can ask to look up market data or run risk checks, and the user approves or denies each request.

**Accepted when:** asking "Why did this strategy lose money?" gives an answer that quotes the correct numbers from the results page.

---

### 3.6 Level 5: Strategy Showdown

Friends compete over the same time period.

- **Create a league** with a name, asset, and date range, and get an invite code.
- **Join a league** with the code.
- **Submit a strategy.** Each member has one entry and can replace it.
- **Leaderboard** ranked by ROI. Every entry uses the league's asset and dates, and the server calculates the score.

**Accepted when:** two accounts join the same league, submit different strategies, and see the same ranking. Someone outside the league cannot open it.

---

## 4. User Flow

1. Open BearCharts and try a backtest. No account is needed.
2. Optionally turn on take-profit or stop-loss.
3. Run the backtest and compare the results.
4. Sign up or log in to save it.
5. Create or join a league and submit a strategy.
6. Check the leaderboard.
7. *(Stretch)* Ask the AI advisor about the result.

---

## 5. Results Page

| Area | Contents | Level |
|---|---|---|
| Stat cards | Total invested, final value, ROI, purchases, average cost, max drawdown | 1 |
| Price chart | Candlesticks with buy and sell markers | 1, 3 |
| Equity curve | Portfolio value vs. total invested | 1 |
| Comparison | Plain DCA vs. DCA + triggers | 3 |
| Trade history | Every triggered sell | 3 |
| Allocation and breakdown | Pie chart and table per asset | 2 |
| AI advisor | Chat panel | 4 |

---

## 6. Simulation Rules

The app and the docs must agree on these, because they change the results.

1. **Price:** buys and sells happen at the day's closing price.
2. **Dates:** all dates are UTC calendar days. Start and end dates are included.
3. **Weekly** means every 7 days from the start date. **Monthly** means the same day each month, or the last day of a shorter month. Always count from the original start date: January 31 → February 28 → March 31.
4. **Order within a day:** buy first, then check triggers, then record the portfolio value.
5. **Triggers** are checked every day, not only on purchase days. They compare the closing price with the average cost of the units still held.
6. **Cooldown:** after a sale, both triggers pause for 30 days. Selling does not change the average cost of what is left, so without a pause "sell half at +30%" would sell again every day the price stayed high.
7. **Cash from sales** stays in the portfolio as cash and is not reinvested. Scheduled purchases continue with new money.
8. **Max drawdown** ignores deposits. Otherwise, each new $100 would hide part of a loss. The formula is in the [back-end guide](back-end-guide.md#6-the-backtest-engine).
9. **Not included:** fees, taxes, and slippage.

---

## 7. Non-Functional Requirements

- **Speed:** a one-year backtest returns in under 1 second once prices are stored.
- **Security:** no secrets in Git, hashed passwords, and input checked on the server as well as in the browser.
- **Errors:** every failure shows a message that says what to do next.
- **Clarity:** results pages include "Past performance does not predict future results."

---

## 8. Out of Scope

Real trading, live prices that update by the second, short selling, borrowing, and personal financial advice.
