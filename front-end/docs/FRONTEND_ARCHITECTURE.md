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
| Styling | Tailwind CSS 4 + shadcn/ui (Radix UI, lucide icons), theme in `src/index.css` |
| Notifications | sonner toasts |
| Price and equity charts | TradingView Lightweight Charts |
| Pie chart *(stretch)* | Chart.js |

---

## Design

The design follows our earlier Trading Lab project: a landing page, card-style log-in and sign-up pages, and an app shell with a collapsible sidebar, a header with breadcrumbs, and a light/dark switch. Pages are built from shadcn/ui cards. The components in `components/ui/` were copied from Trading Lab and converted from TypeScript; change them only on purpose.

The price and equity charts stay as TradingView Lightweight Charts with their default white background, so candles and buy markers look the same in both themes.

The theme is light, dark, or the system setting, saved in `localStorage`. `components/theme-provider.jsx` manages it, and a small script in `index.html` applies it before the page draws.

Imports can use `@/` for `src/` (set in `vite.config.js` and `jsconfig.json`).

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
├── main.jsx               # Providers (theme, query, auth, tooltips, toasts) and router
├── router.jsx             # URL → page, with breadcrumb labels
├── index.css              # Tailwind, shadcn theme colors (light and dark)
├── layouts/               # MainLayout: sidebar + header + page
├── pages/                 # One per route (auth/ holds log-in and sign-up)
├── components/
│   ├── ui/                # shadcn/ui components from Trading Lab
│   ├── common/            # AuthProvider, ProtectedRoute, PageHeader, PasswordInput, ErrorMessage, EmptyState, ConfirmDialog
│   ├── backtest/          # StrategyConfigCard, PlanFields, TriggerConfigSection, SummaryStatsCards, StrategyStatsCard, ChartCards, TradeHistoryTable, SaveBacktestCard, AdvisorCard
│   ├── charts/            # PriceChart, EquityChart (TradingView)
│   └── app-sidebar.jsx, app-header.jsx, nav-main.jsx, nav-user.jsx, theme-switch.jsx, theme-provider.jsx
├── hooks/                 # useAuth, useBacktest, useHistory, useAdvisor, useSymbols, useProfile, use-mobile
├── schemas/               # Zod rules for forms
└── lib/                   # apiClient.js, aiStream.js, format.js, dates.js, applyServerErrors.js, utils.js (cn), themeContext.js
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
| `/` | Landing page | No |
| `/log-in`, `/sign-up` | Log in, sign up | No |
| `/home` | Dashboard | No |
| `/home/backtest` | DCA backtest, with the AI advisor under the results (`#advisor`) | No (the advisor needs a login) |
| `/home/history` | Saved backtests | Yes |
| `/home/settings` | Name and password | Yes |
| `/home/portfolio` | Portfolio backtest *(stretch)* | No |
| `/404`, `*` | Not found | No |

---

## 5. Where State Lives

| State | Example | Where |
|---|---|---|
| Server data | Saved backtests, advisor status | TanStack Query |
| Advisor chat | Messages of the current chat | `useState` in `AdvisorCard`, reset by each new backtest |
| Form values | Amount, dates | React Hook Form |
| Current user and access token | — | `AuthProvider`, in memory only |
| Small UI state | Open menu, selected tab | `useState` |

Do not copy server data into `useState`. The two copies will stop matching.

**Query keys:** `['history']`, `['ai-status']`, `['symbols']`. After saving a backtest, invalidate `['history']`. Advisor answers stream with `fetch()` in `lib/aiStream.js`, not TanStack Query. On logout, clear the whole cache so the next user does not see old data.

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
