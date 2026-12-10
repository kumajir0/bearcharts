# BearCharts — Knowledge and Tech Stack

A beginner's guide to the tools in this project: what each one is, why we chose it, and where to learn more.

**Where to start**

- **Backend:** Node.js → Express → MongoDB and Mongoose → JWT and bcrypt → Zod
- **Frontend:** React → Vite → React Router → TanStack Query → React Hook Form → Lightweight Charts
- **Everyone:** Git, and [Core Concepts](requirements.md#1-core-concepts) for DCA and backtesting

**Core** tools are needed for the demo. **Stretch** tools can wait until you start those features.

---

## 1. Language and Runtime

### JavaScript and Node.js — core

**What:** Node.js runs JavaScript outside the browser.

**Why:** one language for the frontend and backend, so everyone can work on both.

**Know this:** `async`/`await`, array methods (`map`, `filter`, `reduce`), and `npm`. The server uses `require()` (CommonJS) and the client uses `import` (ES modules), as in the prototype.

**Learn:** [Node.js](https://nodejs.org/en/learn) · [MDN JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Why not TypeScript?** It catches many mistakes early, but our proposal and prototype use JavaScript, and we have three weeks. Zod checks the data that enters the server.

---

## 2. Backend

### Express — core

**What:** a small framework for building web servers.

**Why:** it is in our proposal, the prototype uses it, and it is quick to learn.

**Know this:** a route maps a URL to a function. **Middleware** runs before it, in the order it is registered. Express does not choose a folder structure for you, so follow the [back-end guide](back-end-guide.md#2-project-structure).

**Learn:** [Routing](https://expressjs.com/en/guide/routing.html) · [Middleware](https://expressjs.com/en/guide/using-middleware.html)

### Zod — core

**What:** describes the shape of valid data and checks input against it.

**Why:** the same tool works for forms in the browser and requests on the server. Always check on the server too, because anyone can skip the browser and call the API directly.

**Know this:** `schema.safeParse(data)` returns a result instead of throwing an error.

**Learn:** [Zod](https://zod.dev/)

### BigNumber.js — core

**What:** decimal math without the usual rounding surprises. In JavaScript, `0.1 + 0.2` is `0.30000000000000004`.

**Why:** the engine compares gains with exact thresholds, where a tiny error can decide whether a sale happens.

**Know this:** division is still rounded (to 20 decimal places by default). Use `.plus()` and `.times()` instead of `+` and `*`.

**Learn:** [bignumber.js API](https://mikemcl.github.io/bignumber.js/)

---

## 3. Data

### MongoDB and Mongoose — core

**What:** MongoDB stores JSON-like **documents** in **collections**. Mongoose adds schemas and an easier way to query from Node.js.

**Why:** we need to store prices, users, saved backtests, and leagues, and documents match the objects we already use.

**Know this:** an **index** makes searches fast, and a **unique index** blocks duplicates. An **upsert** updates a document or creates it if it is missing.

**Learn:** [MongoDB introduction](https://www.mongodb.com/docs/manual/introduction/) · [Mongoose quick start](https://mongoosejs.com/docs/)

### CoinGecko API — core

**What:** cryptocurrency price data.

**Why:** free historical prices for Bitcoin, Ethereum, and Solana.

**Know this:** the free plan covers the past 365 days and limits requests per minute. We store prices ourselves, as explained in the [back-end guide](back-end-guide.md#5-price-data).

**Learn:** [CoinGecko API docs](https://docs.coingecko.com/)

### Redis — optional

**What:** a very fast key-value store that keeps data in memory.

**Why:** it can count AI requests per user across several servers. With one server, a JavaScript `Map` is enough, so nothing may depend on Redis being available.

**Learn:** [Redis docs](https://redis.io/docs/latest/)

### Massive (formerly Polygon.io) — stretch

**What:** stock market data, for Nasdaq-100 stocks such as Apple and Tesla.

**Know this:** check the free plan's history and request limits before building on it.

**Learn:** [Massive](https://massive.com/)

---

## 4. Accounts and Security

### bcrypt — core

**What:** turns a password into a hash that cannot practically be reversed.

**Why:** if the database leaks, the passwords do not. bcrypt is slow on purpose, which makes guessing expensive.

**Know this:** each hash includes a random **salt**, so the same password gives a different hash every time. Use `bcrypt.compare()`, not `===`.

**Learn:** [bcrypt on npm](https://www.npmjs.com/package/bcrypt)

### JSON Web Tokens (JWT) — core

**What:** a signed piece of data that proves who the user is.

**Why:** the server can check a token without a database lookup.

**Know this:** a JWT is signed, **not encrypted**. Anyone who has it can read it, so never put secrets inside. See [Authentication](back-end-guide.md#7-authentication) for our two tokens.

**Learn:** [JWT introduction](https://jwt.io/introduction)

### Google OAuth 2.0 — stretch

**What:** lets people log in with Google, without giving us a password.

**Learn:** [Google OAuth for web servers](https://developers.google.com/identity/protocols/oauth2/web-server)

---

## 5. Frontend

### React — core

**What:** a library for building interfaces from components.

**Why:** the page has to update when results arrive, and components keep the form, charts, and tables separate.

**Know this:** changing **state** redraws the component. `useEffect` connects React to things outside it, such as our charts, and should clean up after itself.

**Learn:** [React tutorial](https://react.dev/learn)

### Vite — core

**What:** the development server and build tool.

**Know this:** variables that start with `VITE_` are visible to everyone in the browser. Never put API keys there.

**Learn:** [Vite guide](https://vite.dev/guide/)

### TradingView Lightweight Charts — core

**What:** a fast library for financial charts.

**Why:** it has candlesticks and trade markers built in, and it is the look we promised in the proposal.

**Know this:** it is not a React library. Create the chart inside `useEffect` and call `chart.remove()` in the cleanup. The prototype uses version 4; version 5 changed how series and markers are created, so check which version an example is for. Its licence requires crediting TradingView.

**Learn:** [Lightweight Charts docs](https://tradingview.github.io/lightweight-charts/)

### React Router — core

**What:** shows a different page for each URL, such as `/login` or `/leagues/:id`.

**Learn:** [React Router](https://reactrouter.com/)

### TanStack Query — core

**What:** loads, caches, and refreshes data from the server.

**Why:** it handles loading and error states for us.

**Know this:** `useQuery` reads data and `useMutation` changes it. After a change, **invalidate** the related query so the page shows fresh data.

**Learn:** [TanStack Query quick start](https://tanstack.com/query/latest/docs/framework/react/quick-start)

### React Hook Form — core

**What:** manages form values, errors, and submitting. It works with Zod.

**Learn:** [React Hook Form](https://react-hook-form.com/get-started)

### Tailwind CSS and shadcn/ui — core

**What:** Tailwind styles elements with short classes such as `flex` and `p-4`. shadcn/ui gives you ready-made components that you copy into the project and can edit.

**Know this:** choose JavaScript instead of TypeScript when setting up shadcn/ui.

**Learn:** [Tailwind](https://tailwindcss.com/docs) · [shadcn/ui](https://ui.shadcn.com/docs)

### Chart.js — stretch

**What:** general-purpose charts. We use it for the allocation pie chart, which Lightweight Charts does not have.

**Learn:** [Chart.js](https://www.chartjs.org/docs/latest/)

---

## 6. AI *(stretch)*

| Tool | What it does here | Learn |
|---|---|---|
| **OpenAI API** | Writes the advisor's answers | [OpenAI docs](https://platform.openai.com/docs) |
| **Server-Sent Events** | Sends the answer piece by piece over one HTTP response | [MDN: SSE](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events) |
| **Model Context Protocol (MCP)** | A standard way for AI models to use tools | [MCP docs](https://modelcontextprotocol.io/) |

The [AI and MCP guide](level-4-ai-mcp-implementation-guide.md) explains how they fit together.

---

## 7. Tools

| Tool | What it does here | Learn |
|---|---|---|
| **Git and GitHub** | Version control and code review. See [Team Workflow](developer-tasks.md#team-workflow) | [Git book](https://git-scm.com/book/en/v2) |
| **Docker Compose** | Starts MongoDB with one command. A free Atlas database works too | [Docker Compose](https://docs.docker.com/compose/) |
| **Postman** | Tests the API without the frontend | [Postman docs](https://learning.postman.com/) |
| **ESLint** | Finds common mistakes: `npm run lint` in `front-end/` | [ESLint](https://eslint.org/docs/latest/) |
| **Node test runner** | Runs engine tests: `node --test` | [Node.js test runner](https://nodejs.org/api/test.html) |
| **Swagger** *(stretch)* | A web page that documents the API | [OpenAPI](https://swagger.io/docs/specification/v3_0/about/) |

---

## 8. Questions to Practice

Try to answer these in your own words, using the part you built.

1. What happens between clicking "Run backtest" and seeing the chart?
2. Why do we store prices instead of calling CoinGecko for every backtest?
3. Why is the engine a pure function, and how does that help testing?
4. Why do we need both an access token and a refresh token?
5. Why check input on the server if the form already checks it?
6. Why does a take-profit rule need a cooldown?
7. Why should max drawdown ignore deposits?
8. How do we stop someone from submitting a fake leaderboard score?
