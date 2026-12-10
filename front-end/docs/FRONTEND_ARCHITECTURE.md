# BearCharts — Frontend Architecture

How the code in `front-end/` should be organized. Tasks are in [developer-tasks.md](../../doc/developer-tasks.md).

> This is the current structure.

---

## 1. Tech Stack

| Job | Tool |
|---|---|
| UI | React 19, JavaScript (JSX) |
| Build | Vite 8 |
| Pages | React Router |
| Server data | TanStack Query |
| Forms | React Hook Form + Zod |
| Styling | Plain CSS in `src/index.css` (see below) |
| Price and equity charts | TradingView Lightweight Charts |
| Pie chart *(stretch)* | Chart.js |

---

## Design

The look is deliberately simple: a centered page, a large "BearCharts" title, one "Label [input]" row per field, white TradingView charts with blue buy arrows, and the stats as a centered list. It follows the system theme (dark or light). We chose plain CSS over Tailwind and shadcn/ui to keep this look and the small number of styles in one file, `src/index.css`.

## 2. Principles

1. **Pages put things together.** They use hooks and pass data to components.
2. **Components display data.** They receive props and do not call the API.
3. **Hooks load and change data,** using TanStack Query.
4. **One file talks to the server:** `lib/apiClient.js`.
5. **The server does the math.** The browser formats numbers but never calculates ROI.

---

## 3. Directory Structure

```
front-end/src/
├── main.jsx               # Providers and router
├── router.jsx             # URL → page
├── pages/                 # One per route
├── components/
│   ├── common/            # Layout, AuthProvider, ProtectedRoute, Field, ErrorMessage, EmptyState
│   ├── backtest/          # StrategyForm, PlanFields, TriggerFields, StatList, Results, TradeTable, SaveBacktest
│   ├── charts/            # PriceChart, EquityChart
│   ├── leagues/           # LeagueForm, JoinForm, Leaderboard
│   └── ai/                # ChatPanel (stretch)
├── hooks/                 # useAuth, useBacktest, useHistory, useLeagues, useSymbols, useProfile
├── schemas/               # Zod rules for forms
└── lib/                   # apiClient.js, format.js, dates.js, applyServerErrors.js
```

| Folder | Can use | Should not use |
|---|---|---|
| `pages/` | hooks, components | `fetch` |
| `components/` | props, other components | `apiClient` |
| `hooks/` | `apiClient`, TanStack Query | JSX |
| `lib/` | plain JavaScript | React |

---

## 4. Routes

| URL | Page | Login |
|---|---|---|
| `/` | Backtest | No |
| `/login`, `/signup` | Log in, sign up | No |
| `/history` | Saved backtests | Yes |
| `/leagues` | Your leagues | Yes |
| `/leagues/:id` | Leaderboard and your entry | Yes |
| `/settings` | Name and password | Yes |
| `/portfolio` | Portfolio backtest *(stretch)* | No |
| `*` | Not found | No |

---

## 5. Where State Lives

| State | Example | Where |
|---|---|---|
| Server data | Saved backtests, leaderboard | TanStack Query |
| Form values | Amount, dates | React Hook Form |
| Current user and access token | — | `AuthProvider`, in memory only |
| Small UI state | Open menu, selected tab | `useState` |

Do not copy server data into `useState`. The two copies will stop matching.

**Query keys:** `['history']`, `['leagues']`, `['leaderboard', leagueId]`. After saving a backtest, invalidate `['history']`. After submitting an entry, invalidate `['leaderboard', leagueId]`. On logout, clear the whole cache so the next user does not see old data.

---

## 6. Talking to the Server

Use relative URLs such as `/api/backtest/dca`. Vite forwards them in development, and a Vercel rewrite does the same in production.

```js
// vite.config.js, inside defineConfig({ ... })
server: {
  proxy: { '/api': 'http://localhost:3001' },
},
```

`apiClient.js` should:

1. Add `Authorization: Bearer <token>` when logged in.
2. After a 401, call `/api/auth/refresh` **once**, then repeat the request. If that fails, log out.
3. Share one refresh between requests that fail at the same time.
4. Turn error responses into an `Error` with `code`, `message`, and `fields`.

---

## 7. Charts in React

Lightweight Charts draws outside React, so each chart follows the same pattern, as in the prototype:

```jsx
function EquityChart({ timeline }) {
  const ref = useRef(null);

  useEffect(() => {
    const chart = createChart(ref.current, { autoSize: true });
    const series = chart.addLineSeries({ title: 'Portfolio value' });
    series.setData(timeline.map((p) => ({ time: p.date, value: p.value })));
    chart.timeScale().fitContent();
    return () => chart.remove();
  }, [timeline]);

  return <div ref={ref} style={{ height: 240 }} />;
}
```

- This is **version 4** code. Version 5 uses `chart.addSeries(LineSeries)` and `createSeriesMarkers()`.
- Sort data and markers by date.
- A year of daily purchases adds 365 markers. Use small markers, and put details in the table.
- Keep the TradingView credit on the page.

---

## 8. Every Screen Needs Four States

| State | Backtest example |
|---|---|
| **Empty** | "Choose a strategy and run your first backtest." |
| **Loading** | Button is disabled and says "Running…" |
| **Error** | What went wrong and what to do. Keep the user's input |
| **Success** | Stats, charts, and table |

**Accessibility:** give every input a label, and make everything work with a keyboard. Do not rely on color alone: show `+` or `−` with gains and losses. The stats and trade table also give screen reader users the information in the charts.

**Formatting:** keep it in `lib/format.js`, so `$1,234.50` and `+12.3%` look the same everywhere. Show dates as given, without converting them to local time, or they may move by a day.
