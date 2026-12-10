# BearCharts — Backtest Before You Invest

> A paper-trading and backtesting web app for Bitcoin. Design an investment plan, test it on real price history, and ask an AI advisor to explain the results.

---

> **Project status (December 10, 2026): all core levels work locally.** Accounts, DCA backtests with charts, take-profit and stop-loss, saved backtests, and the AI advisor all run from our own MongoDB price data. Ready to deploy with [the deployment guide](doc/deployment.md). Not done yet: advisor tools (MCP) and the other *(stretch)* features. Task status is in [developer-tasks.md](doc/developer-tasks.md#status).
>
> **Run it** (Node.js 22.12+; Docker is optional):
> 1. `cd back-end && cp .env.example .env`, then fill in `COINGECKO_API_KEY` and the two JWT secrets. Add `OPENAI_API_KEY` to turn on the AI advisor
> 2. `npm install && npm run dev`. The first start loads a year of BTC and ETH prices, which takes about a minute
> 3. In a second terminal: `cd front-end && npm install && npm run dev`, then open http://localhost:5173

---

## Table of Contents

- [About BearCharts](#about-bearcharts)
- [Planned Features](#planned-features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Overview](#api-overview)
- [Key Engineering Decisions](#key-engineering-decisions)
- [Talking About This Project](#talking-about-this-project)
- [Documentation](#documentation)
- [Project Score (Targets)](#project-score-targets)

---

## About BearCharts

### Why We Are Building It

New investors are often told to "just invest a little every week," but they cannot see how that would have played out. Many start without testing a plan, then panic and sell when prices drop.

BearCharts lets them try a plan on past prices first, with no money at risk. For example:

- *Is it better to buy Bitcoin every week or once a month?*
- *What if I sell half whenever I am up 30%?*
- *How bad would the worst drop have felt?*
- *Can my plan beat my friends' plans?*

### Two Ideas to Know

**Dollar-Cost Averaging (DCA)** is buying the same dollar amount on a schedule, such as $50 of Bitcoin every Friday, without trying to guess the best moment.

**Backtesting** is replaying a plan against old prices to see where it would have ended up. It explains the past; it cannot promise the future.

---

## Planned Features

### Level 0 — Accounts
- Sign up, log in, and stay logged in after a page refresh
- Update your name and password
- Google login, audit log, and account deletion *(stretch)*

### Level 1 — Backtest and Charts
- Pick Bitcoin or Ethereum, a dollar amount, a schedule, and dates
- See what you put in, what it became, ROI, number of purchases, average cost, and max drawdown
- **TradingView-style candlestick chart** with a marker on every buy
- **Equity curve** comparing portfolio value with money invested
- A year of daily prices in our own database, updated every day
- Saved backtests for logged-in users

### Level 2 — Portfolios *(stretch)*
- Split each purchase between assets, such as 60% BTC and 40% ETH
- Solana, then stocks such as Apple and Tesla
- Pie chart of the split, and results for each asset

### Level 3 — Take-Profit and Stop-Loss
- Sell automatically after a gain or loss you choose
- Decide how much to sell each time
- Compare the plan with and without these rules, side by side
- Find every sale on the chart and in a table

### Level 4 — AI Advisor
- Ask questions about a backtest and get plain-English answers, streamed live
- Answers use only the numbers of the backtest on screen, and follow-up questions work
- Let the advisor look up extra data with MCP tools, only after you approve each request *(stretch)*

---

## Tech Stack

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| **React** | 19 | UI framework |
| **JavaScript (JSX)** | — | Frontend language |
| **Vite** | 8 | Build tool & dev server |
| **Lightweight Charts** | 4 | Candlesticks, trade markers, equity curve |
| **React Router** | — | Client-side routing |
| **TanStack Query** | — | Server state management & caching |
| **React Hook Form** | — | Form state management |
| **Zod** | — | Form validation |
| **TailwindCSS** | 4 | Utility-first styling, with dark and light themes |
| **shadcn/ui** | — | Component library (Radix UI + lucide icons), with the Trading Lab look |
| **Chart.js** *(stretch)* | — | Allocation pie chart |

### Backend

| Technology | Version | Purpose |
|---|---|---|
| **Node.js** | 22.12+ | JavaScript runtime |
| **Express** | 5 | REST API |
| **MongoDB** | via Mongoose | Prices, users, backtest history |
| **JWT** | via `jsonwebtoken` | Authentication |
| **bcrypt** | — | Password hashing |
| **Zod** | — | Request validation |
| **BigNumber.js** | — | Decimal arithmetic for financial calculations |
| **Docker Compose** | — | Local MongoDB (Redis optional) |
| **mongodb-memory-server** | — | Local MongoDB without Docker, and test databases |
| **Redis** *(optional)* | — | AI rate limiting |
| **Swagger/OpenAPI** *(stretch)* | — | API documentation |
| **OpenAI API** | via `fetch` | AI advisor with streaming (no SDK needed) |
| **MCP SDK** *(stretch)* | — | AI tool server protocol |

Versions are listed for packages already in the repo.

### External APIs

| API | Usage |
|---|---|
| CoinGecko (free Demo key) | BTC, ETH, SOL historical prices |
| Massive, formerly Polygon.io *(stretch)* | AAPL, TSLA historical daily prices |
| Google Gemini (free tier) or OpenAI | AI advisor, through the OpenAI-compatible API |

---

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│               Browser (React app, port 5173)            │
│                                                         │
│  Pages: Backtest + AI Advisor · Login · History ·       │
│         Settings                                        │
│                                                         │
│  State: TanStack Query (server) + React (UI)            │
│  Forms: React Hook Form + Zod validation                │
└────────────────────────────┬────────────────────────────┘
                             │  HTTP/REST + SSE (AI answers)
                             ▼
┌─────────────────────────────────────────────────────────┐
│                Express Server (port 3001)               │
│                                                         │
│  Pipeline: Parse → requireAuth → validate → Route       │
│            → Service → errorHandler                     │
│                                                         │
│  Modules:                                               │
│  ┌──────┐ ┌────────┐ ┌──────────┐ ┌──────┐              │
│  │ Auth │ │ Prices │ │ Backtest │ │  AI  │              │
│  └──────┘ └────────┘ └──────────┘ └──────┘              │
└───────┬────────────────────┬────────────────────┬───────┘
        │                    │ daily price job    │ optional
        ▼                    ▼                    ▼
  ┌───────────┐     ┌─────────────────┐    ┌─────────────┐
  │  MongoDB  │     │   Market APIs   │    │   OpenAI    │
  │  prices   │     │   CoinGecko     │    │  MCP tools  │
  │  users    │     │   Massive       │    └─────────────┘
  │  history  │     │   (stretch)     │
  └───────────┘     └─────────────────┘
```

---

## Project Structure

The current layout.

```
bearcharts/
├── front-end/                    # React app
│   ├── docs/
│   │   └── FRONTEND_ARCHITECTURE.md
│   ├── PRODUCTION_REVIEW.md
│   └── src/
│       ├── components/           # ui (shadcn), common, backtest (incl. AI advisor), charts
│       ├── layouts/              # MainLayout: sidebar + header
│       ├── hooks/                # useAuth, useBacktest, useHistory, useAdvisor
│       ├── lib/                  # API client, AI answer stream, number formatting
│       ├── pages/                # One per route
│       ├── schemas/              # Zod form rules
│       └── router.jsx
│
├── back-end/                     # Express API
│   ├── src/
│   │   ├── config/               # Environment and database
│   │   ├── middleware/           # requireAuth, validate, errorHandler
│   │   ├── modules/              # auth, users, prices, backtest, ai
│   │   ├── jobs/                 # Daily price update
│   │   ├── utils/                # dates, AppError
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/                    # Engine, API, and AI advisor tests
│   ├── .env.example
│   └── docker-compose.yml
│
└── doc/                          # Project documentation
    ├── requirements.md
    ├── developer-tasks.md
    ├── back-end-guide.md
    ├── knowledge-tech-stack.md
    └── level-4-ai-mcp-implementation-guide.md
```

---

## Getting Started

These are the full steps. The short version is at the top of this page.

### Prerequisites

- **Node.js** v22.12+
- **Docker & Docker Compose** for local MongoDB, or a free MongoDB Atlas database
- A free CoinGecko Demo API key

### 1. Start the Database

With Docker:

```bash
cd back-end
docker compose up -d
```

Then set `MONGODB_URI=mongodb://localhost:27017/bearcharts` in `back-end/.env`.

Without Docker, keep `MONGODB_URI=memory` from `.env.example`. The server then starts a local MongoDB by itself and keeps its data in `back-end/.data/`. Use this only for development.

### 2. Start the Backend

```bash
cd back-end
cp .env.example .env        # Fill in your values
npm install
npm run dev                 # Runs on http://localhost:3001 and loads missing prices
npm test                    # Engine and API tests
```

### 3. Start the Frontend

In a separate terminal:

```bash
cd front-end
npm install
npm run dev                 # Runs on http://localhost:5173
```

### Environment Variables

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection string, or `memory` for a local development database |
| `JWT_SECRET` | Yes | Long random string that signs access tokens |
| `JWT_REFRESH_SECRET` | Yes | A different secret for refresh tokens |
| `COINGECKO_API_KEY` | Yes | CoinGecko Demo key |
| `MASSIVE_API_KEY` | For stocks | Massive key |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | For Google login | Google Cloud Console credentials |
| `OPENAI_API_KEY` | For AI | Key for an OpenAI-compatible API. We use a free Google Gemini key. Without it the advisor says it is not available |
| `OPENAI_BASE_URL` | For Gemini | `https://generativelanguage.googleapis.com/v1beta/openai`. Leave it out for OpenAI |
| `OPENAI_MODEL` | No | `gemini-3.5-flash-lite` with Gemini. The default is OpenAI's `gpt-4.1-mini` |
| `REDIS_URL` | No | Redis connection for rate limiting |

---

## API Overview

The planned endpoints. Request and response shapes are in the [API contract](doc/developer-tasks.md#api-contract).

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Create account |
| `POST` | `/api/auth/login` | Public | Login, get access + refresh token |
| `POST` | `/api/auth/refresh` | Cookie | Get a new access token |
| `POST` | `/api/auth/logout` | Cookie | Clear session |
| `GET` / `PATCH` | `/api/users/me` | JWT | Get or update own profile |
| `GET` | `/api/prices` | Public | Daily candles |
| `POST` | `/api/backtest/dca` | Public | Run single-asset DCA backtest |
| `GET` / `POST` | `/api/backtest/history` | JWT | List or save backtests |
| `DELETE` | `/api/backtest/history/:id` | JWT | Delete a saved backtest |
| `POST` | `/api/backtest/portfolio` | Public | Run portfolio backtest *(stretch)* |
| `GET` | `/api/auth/google` | Public | Start Google login *(stretch)* |
| `GET` | `/api/auth/google/callback` | Public | Finish Google login *(stretch)* |
| `GET` | `/api/ai/status` | Public | Whether the AI advisor is turned on |
| `POST` | `/api/ai/analyze` | JWT | Stream an AI answer about a backtest |

---

## Key Engineering Decisions

These are the planned design choices and the reasons behind them.

### 1. BigNumber.js for Financial Arithmetic

JavaScript decimals are not exact: `0.1 + 0.2 === 0.30000000000000004`. The engine compares gains with exact thresholds, where a tiny error can decide whether a sale happens, so it uses `BigNumber.js` for money and units.

### 2. Prices Come From Our Own Database

Only a daily job calls CoinGecko. Backtests read from MongoDB, so they are fast, and more users do not mean more API calls. Daily candles are built from hourly prices, because the free one-year candle data has only one candle every 4 days.

### 3. Dual-Token JWT Authentication

- **Access token** (15 min) — kept in memory, sent as `Authorization: Bearer`
- **Refresh token** (7 days) — stored in an `HttpOnly` cookie that page scripts cannot read

A stolen access token stops working quickly, and users still stay logged in.

### 4. UTC Dates in the Backtest Engine

A time zone shift of a few hours can move a January 1 purchase to December 31. Every date is a UTC calendar day. Monthly plans that start on the 31st buy on the last day of shorter months.

### 5. A Cooldown After Each Triggered Sell

Selling part of a position does not change the average cost of the rest. Without a pause, "sell half at +30%" would sell again every day the price stayed high. After a sale, triggers pause for 30 days.

### 6. A Grounded AI Advisor

The browser sends only the strategy settings. The server runs the backtest again and gives the model a short summary of the real result, so nobody can feed it made-up numbers. Answers stream with Server-Sent Events, so users do not wait for the full response. The rules forbid buy or sell advice and invented reasons such as news, and model output is shown as Markdown that never runs HTML.

*(Stretch)* The advisor can ask to use read-only tools through MCP. The user sees and approves each request: **inspect → approve → execute**.

---

## Talking About This Project

Use this after the features are built, and include only the parts you worked on.

### Resume Points

```
BearCharts — Bitcoin Backtesting Web App (Team Project)
React 19 · Node.js · Express 5 · MongoDB · TradingView Lightweight Charts

• Backtest engine: simulates recurring purchases and automatic sells on real
  price history, with precise decimal math and unit tests.

• Market data: daily price job that builds candles from hourly CoinGecko data
  and stores them in MongoDB, so backtests make no external API calls.

• Accounts: dual-token JWT authentication with a 15-minute access token and a
  7-day HttpOnly refresh cookie.

• AI advisor: streamed answers grounded in a backtest the server re-runs,
  with per-user rate limits and tests that use a fake model.
```

### Interview Practice

| Question | What to Talk About |
|---|---|
| *"How does login work in your app?"* | Dual tokens, HttpOnly cookies, restoring a session after refresh |
| *"Why not use normal JavaScript numbers for money?"* | Exact thresholds and decimal rounding |
| *"How do you handle API rate limits?"* | Daily job and our own price database |
| *"What is the order of a request in Express?"* | Parse → auth → validate → route → service → error handler |
| *"How do you know the results are correct?"* | Pure function, hand-checked example, edge-case tests |
| *"How do you stop the AI from making things up?"* | The server builds its data from a fresh backtest; rules in the system prompt; tests check the numbers |
| *"Where does state live in your React app?"* | TanStack Query for server data, React state for the UI |

---

## Documentation

| Document | Purpose |
|---|---|
| [`doc/requirements.md`](doc/requirements.md) | Features for every level, with acceptance criteria and simulation rules |
| [`doc/developer-tasks.md`](doc/developer-tasks.md) | Task breakdown with IDs, owners, timeline, and the API contract |
| [`doc/deployment.md`](doc/deployment.md) | Step-by-step deployment to MongoDB Atlas, Render, and Vercel |
| [`doc/back-end-guide.md`](doc/back-end-guide.md) | Express structure, price data, backtest engine, and authentication |
| [`doc/knowledge-tech-stack.md`](doc/knowledge-tech-stack.md) | Beginner's guide to every tool, with links |
| [`doc/level-4-ai-mcp-implementation-guide.md`](doc/level-4-ai-mcp-implementation-guide.md) | Step-by-step guide to the AI advisor and MCP |
| [`front-end/PRODUCTION_REVIEW.md`](front-end/PRODUCTION_REVIEW.md) | Review checklist, known issues, and interview prep |
| [`front-end/docs/FRONTEND_ARCHITECTURE.md`](front-end/docs/FRONTEND_ARCHITECTURE.md) | Frontend structure and patterns |

---

## Project Score (Targets)

Nothing has been scored yet. These are the targets for our [production review](front-end/PRODUCTION_REVIEW.md).

| Module | Target | What It Takes |
|---|---|---|
| Backend: Accounts | 9/10 | Dual tokens, bcrypt, private data stays private |
| Backend: Backtest Engine | 9/10 | Correct triggers and dates, worked example passes |
| Backend: Price Data | 9/10 | No gaps or duplicates, works when CoinGecko is down |
| Backend: Tests | 7/10 | Engine and trigger edge cases covered |
| Frontend: Structure and State | 8/10 | Clear folders, server and UI state kept separate |
| Frontend: Charts | 9/10 | Markers match the trade table |
| Frontend: Errors and Accessibility | 8/10 | Clear messages, works with a keyboard |
| Setup and Deployment | 8/10 | Runs from the README alone |
| AI Advisor | 8/10 | Answers use the correct numbers |

---

*BearCharts is an educational class project (COMPSCI 198, UC Berkeley), not financial advice. Past performance does not predict future results.*

*Price data by [CoinGecko](https://www.coingecko.com). Charts by [TradingView Lightweight Charts](https://www.tradingview.com/lightweight-charts/).*
