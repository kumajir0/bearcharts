# BearCharts — Developer Tasks

Work for the team, split into tasks that one person can own. Feature descriptions are in [requirements.md](requirements.md).

**Contents:** [Conventions](#conventions) · [Status](#status) · [Timeline](#timeline) · [Setup](#setup) · [Level 0](#level-0-accounts) · [Level 1](#level-1-dca-backtest) · [Level 2](#level-2-multi-asset-portfolio-stretch) · [Level 3](#level-3-smart-triggers) · [Level 4](#level-4-ai-advisor-stretch) · [Level 5](#level-5-strategy-showdown) · [API contract](#api-contract) · [Workflow](#team-workflow)

---

## Conventions

- **IDs:** `L1-BE-2` is Level 1, backend, task 2. `FE` is frontend. `INFRA` is setup.
- **Size:** S = up to 1 day · M = 1–2 days · L = more than 2 days
- **Owner:** A, B, C, or D. Replace these with names once the team agrees.
- **Status:** `To do` · `Prototype` (a first version exists in the repo) · `Doing` · `Done`

| Owner | Name | Main area |
|---|---|---|
| A | TBD | Backtest engine and triggers |
| B | TBD | Price data and database models |
| C | TBD | React UI, strategy form, and charts |
| D | TBD | Accounts, leaderboard, and deployment |

---

## Status

As of December 10, 2026.

| Level | Priority | Status |
|---|---|---|
| Setup | Core | Done, except deployment and Swagger |
| 0 — Accounts | Core | Done (Google login, audit log, and soft delete not started) |
| 1 — DCA backtest | Core | Done |
| 2 — Portfolio | Stretch | To do |
| 3 — Triggers | Core | Done (portfolio triggers need Level 2) |
| 4 — AI advisor | Stretch | To do |
| 5 — Strategy Showdown | Core | Done |

All core levels work from our own database and follow the [API contract](#api-contract). `npm test` in `back-end/` runs the engine and API tests. Deployment is ready: follow [deployment.md](deployment.md) with the team's Atlas, Render, and Vercel accounts. Not done yet: the stretch tasks, and replacing the CoinGecko key that was committed.

---

## Timeline

| Week | Goal | Tasks |
|---|---|---|
| 1 | A backtest works from our own database | INFRA-1 to INFRA-4, L1-BE-1 to L1-BE-4, L1-FE-1 to L1-FE-4 |
| 2 | Triggers, accounts, saved runs, and leaderboard | L3 core, L0 core, L1-BE-5, L1-FE-5, L5 |
| 3 | Polish, deployment, and demo rehearsal | INFRA-5, bug fixes, then stretch tasks |

**Stop adding features two days before the demo.** Use that time to test and rehearse.

---

## Setup

| ID | Task | Size | Needs | Owner | Status |
|---|---|---|---|---|---|
| INFRA-1 | **Clean up the repo.** Add a root `.gitignore` for `.env` and `node_modules`, stop tracking both, replace the CoinGecko key that was committed, and add `back-end/.env.example`. | S | — | B | Done, except replacing the key |
| INFRA-2 | **Docker Compose** for local MongoDB, with Redis as an optional service. | S | — | B | Done |
| INFRA-3 | **Server structure.** Move the prototype into the folders in the [back-end guide](back-end-guide.md#2-project-structure), and add the database connection, error handler, and `GET /api/health`. | M | INFRA-1 | A | Done |
| INFRA-4 | **Client structure.** Add React Router, TanStack Query, Tailwind, and the `/api` proxy from [FRONTEND_ARCHITECTURE.md](../front-end/docs/FRONTEND_ARCHITECTURE.md). | M | INFRA-1 | C | Done |
| INFRA-5 | **Deploy** the client to Vercel, the server to Render, and the database to MongoDB Atlas. | M | Core levels | D | Ready: `render.yaml`, `vercel.json`, and the [deployment guide](deployment.md) added |
| INFRA-6 | **Swagger page** at `/api/docs`. *(Stretch)* | S | INFRA-3 | D | To do |

**Done when:** a teammate can clone the repo and run the app by following the README, and `git ls-files` shows no `.env` or `node_modules`.

---

## Level 0: Accounts

| ID | Task | Size | Needs | Owner | Status |
|---|---|---|---|---|---|
| L0-BE-1 | **User model:** `firstName`, `lastName`, `email` (unique, lowercase), `passwordHash`, and timestamps. Hide `passwordHash` from queries by default. | S | INFRA-3 | D | Done |
| L0-BE-2 | **Register and login.** Hash with bcrypt. Return 409 for an email already in use, and the same 401 message for a wrong email or wrong password. | M | L0-BE-1 | D | Done |
| L0-BE-3 | **Tokens.** 15-minute access token in the response body, and a 7-day refresh token in an HttpOnly cookie. Use a different secret for each. | M | L0-BE-2 | D | Done |
| L0-BE-4 | **`requireAuth` middleware.** Check the access token and set `req.userId`, or return 401. | S | L0-BE-3 | D | Done |
| L0-BE-5 | **Refresh and logout** endpoints. | S | L0-BE-3 | D | Done |
| L0-BE-6 | **`GET` and `PATCH /api/users/me`.** Changing the password requires the current one. | M | L0-BE-4 | D | Done |
| L0-BE-7 | **Google login.** *(Stretch)* Steps are in the [back-end guide](back-end-guide.md#7-authentication). | L | L0-BE-3 | D | To do |
| L0-BE-8 | **Audit log and soft delete.** *(Stretch)* A failed audit write must not fail the request. | M | L0-BE-6 | D | To do |
| L0-FE-1 | **Sign-up and login pages** with field errors. | M | INFRA-4 | C | Done |
| L0-FE-2 | **`useAuth` hook.** Restore the session on page load, and refresh once after a 401. | M | L0-BE-5, L0-FE-1 | D | Done |
| L0-FE-3 | **`ProtectedRoute`.** Send visitors to login, then back to the page they wanted. | S | L0-FE-2 | D | Done |
| L0-FE-4 | **Settings page** for name and password. | S | L0-BE-6, L0-FE-3 | C | Done |

**Done when:** sign up, page refresh, profile update, and logout all work in the browser, and one user cannot read another user's data.

---

## Level 1: DCA Backtest

| ID | Task | Size | Needs | Owner | Status |
|---|---|---|---|---|---|
| L1-BE-1 | **Price model and first load.** Store one year of daily BTC candles, built from hourly CoinGecko prices. Unique on `symbol` + `date`. Running the script twice must not create duplicates. | L | INFRA-2, INFRA-3 | B | Done |
| L1-BE-2 | **Daily price update.** Add missing days once a day and when the server starts. Skip today, because its candle is not finished. | M | L1-BE-1 | B | Done |
| L1-BE-3 | **Backtest engine** that follows the [simulation rules](requirements.md#6-simulation-rules). A pure function with unit tests, including the [worked example](back-end-guide.md#worked-example). | L | — | A | Done |
| L1-BE-4 | **`POST /api/backtest/dca`** and **`GET /api/prices`.** Check input with Zod. | M | L1-BE-1, L1-BE-3 | A | Done |
| L1-BE-5 | **Saved backtests.** List, save, and delete. The server runs the backtest again before saving, so the stats are always ours. | M | L0-BE-4, L1-BE-4 | B | Done |
| L1-FE-1 | **Strategy form** with React Hook Form and Zod. | M | INFRA-4 | C | Done |
| L1-FE-2 | **Stat cards** for the six core stats. | S | L1-FE-1 | C | Done |
| L1-FE-3 | **Price chart** with candlesticks and buy markers. | M | L1-BE-4 | C | Done |
| L1-FE-4 | **Equity curve.** | S | L1-BE-4 | C | Done |
| L1-FE-5 | **Saved backtests page.** Replaces `localStorage` from the prototype. | M | L1-BE-5, L0-FE-3 | C | Done |

**Done when:** "$100 per week into BTC over the past year" runs from our database, matches a spot check by hand, and can be saved and deleted.

---

## Level 2: Multi-Asset Portfolio *(stretch)*

| ID | Task | Size | Needs | Owner | Status |
|---|---|---|---|---|---|
| L2-BE-1 | **More assets.** Add SOL from CoinGecko, then AAPL and TSLA from Massive (Polygon.io). Check the free plan's limits first. | M | L1-BE-2 | B | To do |
| L2-BE-2 | **Portfolio engine.** Split each purchase by weight and return a breakdown per asset. | L | L1-BE-3 | A | To do |
| L2-BE-3 | **`POST /api/backtest/portfolio`.** Reject weights that do not total 100 and repeated symbols. | M | L2-BE-2 | A | To do |
| L2-FE-1 | **Portfolio form** with a running weight total. | M | L1-FE-1 | C | To do |
| L2-FE-2 | **Allocation pie chart** (Chart.js) and **breakdown table.** | M | L2-BE-3 | C | To do |

**Done when:** a 60% BTC / 40% ETH portfolio runs, and the assets add up to the portfolio total.

---

## Level 3: Smart Triggers

How a triggered sell works:

1. Purchases continue on schedule.
2. Every day, the engine compares the price with the average cost of the units held.
3. If the gain or loss reaches a threshold, it sells the chosen share and keeps the cash.
4. It records the sale, then pauses both triggers for 30 days.

| ID | Task | Size | Needs | Owner | Status |
|---|---|---|---|---|---|
| L3-BE-1 | **Cost basis and sell logic.** Record each sale with realized profit. | M | L1-BE-3 | A | Done |
| L3-BE-2 | **Trigger tests:** exactly at the threshold, selling 100%, the cooldown, and a trigger on a day with no purchase. | M | L3-BE-1 | A | Done |
| L3-BE-3 | **Accept `triggers`** in `POST /api/backtest/dca`, and return both results. | S | L3-BE-1, L1-BE-4 | A | Done |
| L3-BE-4 | **Portfolio triggers.** *(Stretch)* Compare total value with total cost basis, and sell the same share of every asset. | M | L2-BE-2, L3-BE-1 | A | To do |
| L3-FE-1 | **Trigger settings** in the strategy form. | S | L1-FE-1 | C | Done |
| L3-FE-2 | **Sell markers** and **side-by-side comparison.** | M | L3-BE-3, L1-FE-3 | C | Done |
| L3-FE-3 | **Trade history table.** | S | L3-BE-3 | D | Done |

**Done when:** adding a trigger shows both results, and the chart markers match the trade table.

---

## Level 4: AI Advisor *(stretch)*

Read the [AI and MCP guide](level-4-ai-mcp-implementation-guide.md) first. Each step is useful on its own, so it is fine to stop after any of them.

| ID | Task | Size | Needs | Owner | Status |
|---|---|---|---|---|---|
| L4-BE-1 | **Context builder.** Turn a backtest into a short summary for the model. | M | L3-BE-3 | A | To do |
| L4-BE-2 | **`POST /api/ai/analyze`** with streaming, login required. | M | L4-BE-1, L0-BE-4 | D | To do |
| L4-BE-3 | **Rate limit** per user. Redis if available, otherwise in memory. | S | L4-BE-2 | D | To do |
| L4-BE-4 | **MCP tools** with user approval. | L | L4-BE-2 | B | To do |
| L4-FE-1 | **Chat panel** with streamed Markdown, a stop button, and clear errors. | M | L4-BE-2 | C | To do |
| L4-FE-2 | **Tool approval cards.** | M | L4-BE-4 | C | To do |

**Done when:** the advisor answers a question about the current backtest using the correct numbers, and the rest of the app still works with no OpenAI key.

---

## Level 5: Strategy Showdown

| ID | Task | Size | Needs | Owner | Status |
|---|---|---|---|---|---|
| L5-BE-1 | **League model:** `name`, `symbol`, `startDate`, `endDate`, `inviteCode` (random and unique), `ownerId`, `memberIds`, and `entries`. | S | L0-BE-1 | B | Done |
| L5-BE-2 | **Create, join, and list leagues.** Joining twice has no extra effect. | M | L5-BE-1, L0-BE-4 | D | Done |
| L5-BE-3 | **Submit an entry.** Accept only the amount, frequency, and triggers. Use the league's asset and dates, and calculate the ROI on the server. | M | L5-BE-2, L3-BE-3 | D | Done |
| L5-BE-4 | **Leaderboard.** Highest ROI first; ties go to the lower max drawdown. Return 404 to non-members. | S | L5-BE-3 | D | Done |
| L5-FE-1 | **Leagues page:** create, join, and list. | M | L5-BE-2, L0-FE-3 | D | Done |
| L5-FE-2 | **League page:** submit a strategy and see the leaderboard. | M | L5-BE-4 | C | Done |

**Done when:** two accounts in one league see the same ranking, and a third account cannot open it.

---

## API Contract

The target for the rewrite. Change this section first, then the code, so the frontend and backend stay in step.

- Base path: `/api`. Dates are `YYYY-MM-DD` in UTC. Money is in USD. Percentages are plain numbers (`30` means 30%).
- Errors: `{ "error": { "code": "VALIDATION_ERROR", "message": "...", "fields": { "amount": "..." } } }`. `fields` appears only for validation errors.

| Method | Endpoint | Login | Purpose |
|---|---|---|---|
| GET | `/api/health` | No | Check that the server and database are up |
| POST | `/api/auth/register` | No | Create an account |
| POST | `/api/auth/login` | No | Log in |
| POST | `/api/auth/refresh` | Cookie | Get a new access token |
| POST | `/api/auth/logout` | Cookie | Clear the refresh cookie |
| GET | `/api/auth/google` | No | Start Google login *(stretch)* |
| GET | `/api/auth/google/callback` | No | Finish Google login *(stretch)* |
| GET, PATCH | `/api/users/me` | Yes | View or update your profile |
| GET | `/api/prices?symbol=&from=&to=` | No | Daily candles |
| GET | `/api/prices/range?symbol=` | No | First and last stored date for one asset |
| GET | `/api/prices/symbols` | No | Every asset and its stored date range |
| POST | `/api/backtest/dca` | No | Run a single-asset backtest |
| POST | `/api/backtest/portfolio` | No | Run a portfolio backtest *(stretch)* |
| GET, POST | `/api/backtest/history` | Yes | List or save backtests |
| DELETE | `/api/backtest/history/:id` | Yes | Delete a saved backtest |
| GET, POST | `/api/leagues` | Yes | List your leagues or create one |
| POST | `/api/leagues/join` | Yes | Join with `{ inviteCode }` |
| PUT | `/api/leagues/:id/entry` | Member | Submit or replace your strategy |
| GET | `/api/leagues/:id/leaderboard` | Member | Rankings |
| POST | `/api/ai/analyze` | Yes | Stream an AI answer *(stretch)* |

### `POST /api/backtest/dca`

Request:

```json
{
  "symbol": "BTC",
  "amount": 100,
  "frequency": "weekly",
  "startDate": "2026-01-05",
  "endDate": "2026-11-30",
  "triggers": {
    "takeProfit": { "threshold": 30, "sellPercent": 50 },
    "stopLoss": null
  }
}
```

Response:

```
{
  prices:       [{ date, open, high, low, close }],
  plain:        Result,
  withTriggers: Result | null        // null when no trigger is set
}

Result = {
  summary:  { totalInvested, finalValue, roi, purchases, averageCost,
              maxDrawdown, realizedProfit, cash, units },
  timeline: [{ date, value, invested }],
  buys:     [{ date, price, units }],
  trades:   [{ date, type: "takeProfit" | "stopLoss", price, units, proceeds, profit }]
}
```

### Other responses

Every list or item is wrapped in a named field.

| Endpoint | Response |
|---|---|
| `POST /api/auth/register`, `login`, `refresh` | `{ user, accessToken }`, and the refresh cookie is set. `register` returns 201 |
| `GET`, `PATCH /api/users/me` | `{ user }`. `user` is `{ id, firstName, lastName, email, createdAt }` |
| `PATCH /api/users/me` request | `{ firstName?, lastName?, currentPassword?, newPassword? }`. A wrong `currentPassword` is a 400 with `fields.currentPassword` |
| `GET /api/prices` | `{ symbol, prices: [{ date, open, high, low, close }] }` |
| `GET /api/prices/range` | `{ symbol, from, to }`. Both are `null` while the first load runs |
| `GET /api/prices/symbols` | `{ symbols: [{ symbol, from, to }] }` |
| `GET /api/backtest/history` | `{ items: [{ id, name, config, summary: { plain, withTriggers }, createdAt }] }` |
| `POST /api/backtest/history` | Request `{ name, config }`, where `config` is the `POST /api/backtest/dca` body. Returns 201 `{ item }` |
| `GET /api/leagues`, `POST /api/leagues`, `POST /api/leagues/join` | `{ leagues }` or `{ league }`. A league is `{ id, name, symbol, startDate, endDate, inviteCode, memberCount, entryCount, isOwner, hasEntry }` |
| `PUT /api/leagues/:id/entry` | Request `{ amount, frequency, triggers }`. Returns `{ entry }` |
| `GET /api/leagues/:id/leaderboard` | `{ league, entries: [{ rank, user: { id, name }, isYou, amount, frequency, triggers, roi, maxDrawdown, finalValue, totalInvested, submittedAt }] }` |

### Changes from the prototype

| Prototype | Contract |
|---|---|
| `POST /api/backtest` | `POST /api/backtest/dca` |
| `asset` | `symbol` |
| `everyDays: 7` | `frequency: "weekly"` |
| `takeProfit: { gainPct, sellPct }` | `triggers.takeProfit: { threshold, sellPercent }` |
| `stopLoss: { lossPct, sellPct }` | `triggers.stopLoss: { threshold, sellPercent }` |
| `bars`, `withRules`, `stats`, `equity`, `sells` | `prices`, `withTriggers`, `summary`, `timeline`, `trades` |

---

## Team Workflow

1. Update `develop`, then create a branch: `feature/L1-BE-3-backtest-engine` or `fix/chart-markers`.
2. Make small commits: `feat(backtest): add stop-loss`, `fix(auth): clear cookie on logout`, `docs: update API contract`.
3. Open a pull request into `develop` with the task ID and how you tested it. Another teammate reviews it.
4. Merge `develop` into `main` when it is ready to demo.

**Never commit** `.env`, API keys, `node_modules/`, or `dist/`. If a key is committed, replace it right away: deleting the file does not remove it from Git history.

A task is **done** when it works in the browser or Postman, its errors are handled, engine changes have tests, and its status here is updated.
