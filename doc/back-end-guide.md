# BearCharts — Back-End Guide (Express)

How the code in `back-end/` should be organized, and how to add to it. Tasks and API shapes are in [developer-tasks.md](developer-tasks.md).

> This is the current structure.

---

## 1. Ports and URLs

| App | URL |
|---|---|
| Client | `http://localhost:5173` |
| Server | `http://localhost:3001/api` |
| Swagger *(stretch)* | `http://localhost:3001/api/docs` |

In development, Vite forwards `/api` from the client to the server. The browser sees one site, so login cookies work without extra setup.

---

## 2. Project Structure

```
back-end/
├── .env.example               # Every variable, with no real values
├── docker-compose.yml         # MongoDB (Redis optional)
├── .data/                     # Local database when MONGODB_URI=memory (not in Git)
├── package.json
├── src/
│   ├── server.js              # Connect to MongoDB, start jobs, listen
│   ├── app.js                 # Build the Express app (no listen, so tests can use it)
│   ├── config/                # env.js, db.js
│   ├── middleware/            # requireAuth.js, validate.js, errorHandler.js
│   ├── modules/
│   │   ├── auth/              # auth.routes.js, auth.service.js, auth.schema.js
│   │   ├── users/             # + user.model.js
│   │   ├── prices/            # + price.model.js, coingecko.js
│   │   ├── backtest/          # + engine.js, history.model.js
│   │   ├── leagues/           # + league.model.js
│   │   └── ai/                # Stretch
│   ├── jobs/updatePrices.js   # First load and daily update (`npm run seed` runs it alone)
│   └── utils/                 # dates.js, AppError.js
└── tests/                     # engine, dates, and API tests (`npm test`)
```

Each feature folder uses the same files:

| File | Job | Should not |
|---|---|---|
| `*.routes.js` | Map URLs to handlers, read the request, send the response | Contain business rules |
| `*.service.js` | Business rules and database calls | Use `req` or `res` |
| `*.schema.js` | Zod rules for input | Query the database |
| `*.model.js` | Mongoose schema and indexes | Know about HTTP |

---

## 3. Request Pipeline

| Order | Layer | Example | If it fails |
|---|---|---|---|
| 1 | Body and cookie parsing | `express.json()`, `cookieParser()` | 400 |
| 2 | Login check, on protected routes | `requireAuth` | 401 |
| 3 | Input validation | `validate(schema)` | 400 |
| 4 | Route handler → service | `runDca` | 4xx or 5xx |
| 5 | Error handler, registered last | `errorHandler` | Sends the JSON error |

Express runs middleware in the order it is registered. Express 5 also passes errors from `async` handlers to the error handler, so routes do not need `try/catch` just to forward them.

### Example route

```js
// modules/backtest/backtest.routes.js
const { Router } = require('express');
const validate = require('../../middleware/validate');
const { dcaSchema } = require('./backtest.schema');
const backtestService = require('./backtest.service');

const router = Router();

router.post('/dca', validate(dcaSchema), async (req, res) => {
  res.json(await backtestService.runDca(req.body));
});

module.exports = router;
```

```js
// middleware/validate.js
const AppError = require('../utils/AppError');

module.exports = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const fields = {};
    for (const issue of result.error.issues) {
      fields[issue.path.join('.')] ??= issue.message;
    }
    throw new AppError(400, 'VALIDATION_ERROR', 'Check the highlighted fields.', fields);
  }
  req.body = result.data; // unknown fields are removed
  next();
};
```

### Status codes

| Code | Use it when |
|---|---|
| 400 | The input is invalid |
| 401 | The user is not logged in |
| 404 | It does not exist, **or it belongs to someone else** |
| 409 | It conflicts with existing data, such as an email already in use |
| 429 | Too many requests |
| 502 | CoinGecko or another provider failed |
| 500 | Anything unexpected. Log the details; send a generic message |

---

## 4. Database Models

| Model | Fields | Index |
|---|---|---|
| **User** | `firstName`, `lastName`, `email`, `passwordHash`, `googleId?`, `deletedAt?` | Unique `email` |
| **Price** | `symbol`, `date`, `open`, `high`, `low`, `close` | Unique `symbol` + `date` |
| **BacktestHistory** | `userId`, `name`, `config`, `summary`, `createdAt` | `userId` + `createdAt` |
| **League** | `name`, `symbol`, `startDate`, `endDate`, `inviteCode`, `ownerId`, `memberIds`, `entries` | Unique `inviteCode` |

- Store price dates as `YYYY-MM-DD` strings. They sort correctly and cannot shift with time zones.
- Do not save full timelines. They can be recalculated from `config` and stored prices.
- Include the owner in every private query, such as `findOneAndDelete({ _id: id, userId: req.userId })`.

---

## 5. Price Data

Only the price job calls CoinGecko. Backtests read from MongoDB, so extra users do not use up our API limit.

**Why hourly prices?** A candlestick needs an open, high, low, and close for each day. We checked the free API on December 8, 2026:

| Endpoint | What it returns for BTC |
|---|---|
| `/coins/bitcoin/ohlc?days=365` | One candle every **4 days** |
| `/coins/bitcoin/market_chart/range`, up to 90 days | One price every **hour** |

**First load**

1. Split the past year into chunks of 90 days or less.
2. Request each chunk, with a short pause between requests.
3. Group the prices by UTC day: first = open, highest = high, lowest = low, last = close.
4. Drop today, because the day is not finished, and the first day if it is incomplete.
5. Save with an upsert on `symbol` + `date`, so the script is safe to run again.

Highs and lows are approximate because they come from hourly prices.

**Daily update:** find the newest stored date and load every full day after it. Run this on server start as well as on a schedule, because free hosting can put the server to sleep.

**When a request fails:** set a 10-second limit with `AbortSignal.timeout(10_000)`. On a 429, wait and try again later. Never replace stored prices with an empty response.

---

## 6. The Backtest Engine

`engine.js` is a **pure function**: prices and a strategy in, a result out. It does not use the database, the network, or the current date, which makes it easy to test. The rules are in [requirements.md](requirements.md#6-simulation-rules).

For each day, in this order:

1. **Update the drawdown** using the portfolio's value before today's purchase.
2. **Buy**, if today is a purchase day.
3. **Check triggers**, if there are units to sell and no cooldown.
4. **Record** the value: units × price + cash.

### Max drawdown without deposits

Keep an index that starts at 1 on the first purchase day. Every day after that:

```
index       = index × (value before today's purchase / value at the end of yesterday)
drawdown    = 1 − index / highest index so far
maxDrawdown = the largest drawdown
```

### Precision

Use BigNumber.js for money and units inside the engine, and convert to numbers when returning the result. Round only for display.

### Worked example

Use this as the first unit test. $100 is invested every day for five days, with closing prices of **100, 80, 120, 150, 90**.

| | Plain DCA | Take-profit: sell 50% at +30% |
|---|---|---|
| Total invested | $500 | $500 |
| Units at the end | 4.8611 | 2.9861 |
| Cash | $0 | $281.25 |
| Final value | **$437.50** | **$550.00** |
| ROI | **−12.5%** | **+10%** |
| Average cost | $102.86 | $102.86 |
| Max drawdown | 40% | 20% |

The sale happens on day 4. The average cost is $106.67 and the price is $150, a gain of 40.6%. The engine sells 1.875 units for $281.25, a realized profit of $81.25.

Also test:

- A gain exactly at the threshold, which should sell
- Selling 100%, then buying again
- No second sale during the cooldown
- A trigger on a day with no purchase
- Monthly purchases that start on January 31
- An empty price list

```bash
cd back-end
npm test
```

The API tests start a throwaway MongoDB, so they need no setup.

---

## 7. Authentication

| Token | Lasts | Where it lives | Used for |
|---|---|---|---|
| **Access** | 15 minutes | Browser memory | `Authorization: Bearer <token>` on each request |
| **Refresh** | 7 days | HttpOnly cookie | Getting a new access token |

**Register or log in:** check the input → hash or compare the password with bcrypt → return `{ user, accessToken }` and set the refresh cookie.

**Page refresh:** the access token is gone from memory, so the client calls `POST /api/auth/refresh`. The browser sends the cookie automatically.

Rules:

- Cookie options: `httpOnly: true`, `sameSite: 'lax'`, `path: '/api/auth'`, and `secure: true` in production.
- Sign the two tokens with **different secrets**, so one cannot be used as the other.
- Use the same error for a wrong email and a wrong password, so nobody can check who has an account.
- Limit repeated login attempts before deploying.
- Never log passwords or tokens.

Logging out clears the cookie, but a copied refresh token would still work until it expires. Storing a hash of each refresh token in MongoDB fixes this and is a good improvement once the basics work.

### Google login *(stretch)*

1. `GET /api/auth/google` creates a random `state`, saves it in a short-lived cookie, and redirects to Google.
2. Google sends the user back to `/api/auth/google/callback` with a `code` and the `state`.
3. The server checks that `state` matches the cookie. This blocks forged logins.
4. It exchanges the `code` for tokens and gets the user's profile.
5. It finds the user by `googleId`, or creates one. Only link to an existing email if Google says the email is verified.
6. It sets the refresh cookie and redirects to the client, which calls `/api/auth/refresh`.

---

## 8. Environment Variables

| Variable | Needed for | Example |
|---|---|---|
| `PORT` | Optional | `3001` |
| `CLIENT_URL` | Google login redirects | `http://localhost:5173` |
| `MONGODB_URI` | Core | `mongodb://localhost:27017/bearcharts`, or `memory` for a local development database without Docker |
| `JWT_SECRET`, `JWT_REFRESH_SECRET` | Core | Two different long random strings |
| `COINGECKO_API_KEY` | Core | Free Demo key |
| `MASSIVE_API_KEY` | Stocks *(stretch)* | — |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google login *(stretch)* | — |
| `OPENAI_API_KEY` | AI advisor *(stretch)* | — |
| `REDIS_URL` | Optional | `redis://localhost:6379` |

Create a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Check core variables when the server starts, and stop with a clear message if one is missing.

---

## 9. Adding a Feature

Example: leagues.

1. Add the endpoints to the [API contract](developer-tasks.md#api-contract).
2. Create `modules/leagues/` with model, schema, service, and routes files.
3. Register it in `app.js`, above the error handler: `app.use('/api/leagues', requireAuth, leagueRoutes)`.
4. Try it in Postman: a normal request, invalid input, no login, and another user's data.
5. Update the task status.

### Testing a protected route in Postman

1. Send `POST /api/auth/login` and copy `accessToken` from the response.
2. In the next request, open **Authorization**, choose **Bearer Token**, and paste it.
3. If you get a 401, the token may have expired. Log in again.
