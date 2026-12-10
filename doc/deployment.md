# Deploying BearCharts

BearCharts runs on three free services:

| Part | Service | What it runs |
|---|---|---|
| Database | MongoDB Atlas (free M0 cluster) | Users, prices, saved backtests |
| Back end | Render (free web service) | The Express API in `back-end/` |
| Front end | Vercel (free Hobby plan) | The Vite build of `front-end/` |

The browser only talks to Vercel. Vercel forwards every `/api/...` request to Render (see `front-end/vercel.json`), so the site and the API share one address. That keeps the refresh-token cookie working with no CORS setup.

Do the steps in this order: Atlas, then Render, then Vercel.

Both Render and Vercel deploy from a GitHub branch. Push your work first, and pick the branch you want to deploy (`main` or `develop`) in steps 2 and 3.

---

## 1. MongoDB Atlas

1. Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas/register) and create a **free M0** cluster. Pick the region closest to your Render region.
2. **Database Access** → **Add New Database User**. Choose a username and a password with only letters and numbers, so it needs no escaping in the URL. Give it **Read and write to any database**.
3. **Network Access** → **Add IP Address** → **Allow access from anywhere** (`0.0.0.0/0`). Render's free plan has no fixed IP address, so this is needed.
4. **Database** → **Connect** → **Drivers**. Copy the connection string and add the database name `bearcharts` after the host:

   ```
   mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/bearcharts?retryWrites=true&w=majority
   ```

Keep this string for step 2. Don't commit it.

---

## 2. Render (the API)

1. Sign up at [render.com](https://render.com).
2. **New** → **Web Service** → **Public Git Repository** → paste the repo URL → **Connect**.
3. Fill in the form:

   | Field | Value |
   |---|---|
   | Branch | `main` |
   | Region | Oregon (US West), the same region as the Atlas cluster |
   | Root Directory | `back-end` |
   | Build Command | `npm ci --omit=dev` |
   | Start Command | `npm start` |
   | Instance Type | Free |
   | Health Check Path (under **Advanced**) | `/api/health` |

   Then add these environment variables:

   | Variable | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `MONGODB_URI` | The Atlas string from step 1 |
   | `COINGECKO_API_KEY` | Your CoinGecko Demo key |
   | `JWT_SECRET`, `JWT_REFRESH_SECRET` | Two different random strings: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
   | `OPENAI_API_KEY` | Optional. Turns on the AI advisor. We use a free Google Gemini key from https://aistudio.google.com/apikey |
   | `OPENAI_BASE_URL` | With Gemini: `https://generativelanguage.googleapis.com/v1beta/openai` |
   | `OPENAI_MODEL` | With Gemini: `gemini-3.5-flash-lite` (answers in about 2 seconds) |
   | `CLIENT_URL` | Put `https://bearcharts.vercel.app` for now. Fix it in step 4 |

4. Click **Deploy Web Service**. The first deploy takes a few minutes. A service made from a public URL does not redeploy on push: use **Manual Deploy** → **Deploy latest commit**.
5. Copy the service URL, for example `https://bearcharts-api.onrender.com`, and open `/api/health` on it. You should see:

   ```json
   {"status":"ok","db":"up"}
   ```

On its first start the server loads a year of BTC and ETH prices from CoinGecko, which takes about a minute. Until then, backtests answer "Prices are still loading".

**If Render gave a different URL** than `bearcharts-api.onrender.com` (the name was taken), put your URL in `front-end/vercel.json` and push:

```json
{ "source": "/api/:path*", "destination": "https://YOUR-SERVICE.onrender.com/api/:path*" }
```

**The free plan sleeps** after 15 minutes without requests. The next request wakes it in about a minute. Open the site a few minutes before a demo.

---

## 3. Vercel (the front end)

1. Sign up at [vercel.com](https://vercel.com) with your GitHub account.
2. **Add New** → **Project** → import the `bearcharts` repo.
3. Set **Root Directory** to `front-end`. Vercel detects Vite, so the build command (`npm run build`) and output folder (`dist`) are filled in. No environment variables are needed.
4. Click **Deploy**.
5. If you deploy `develop` instead of `main`: **Settings** → **Git** → **Production Branch** → `develop`, then redeploy.

---

## 4. Connect them

1. Copy your Vercel address, for example `https://bearcharts-xyz.vercel.app`.
2. In Render, open the service → **Environment** → set `CLIENT_URL` to that address → **Save**. Render restarts the API.

---

## 5. Check that it works

On the Vercel site:

1. Run a backtest without logging in. The chart and stats appear.
2. Sign up, then refresh the page. You are still logged in, which shows the cookie works through the rewrite.
3. Save the backtest and open **Saved backtests**.
4. If you set `OPENAI_API_KEY`, ask the AI advisor a question under the results. The answer appears word by word.

## Troubleshooting

| Problem | Fix |
|---|---|
| Render log: `MONGODB_URI=memory is for development only` | Set `MONGODB_URI` to the Atlas string |
| Render log: `MongoServerError: bad auth` | Wrong user or password in the Atlas string |
| Render log: connection timeout | Atlas **Network Access** doesn't allow `0.0.0.0/0` |
| The site loads but every action fails | `front-end/vercel.json` points at the wrong Render URL, or the API is asleep: open `/api/health` on Render and wait |
| Logged out after every refresh | Open the site from the Vercel address, not from the Render address |
| AI advisor says it is not available | Set `OPENAI_API_KEY` on Render |
| AI advisor says it could not answer | The key is wrong, over its free limit, or the model in `OPENAI_MODEL` does not exist. The Render logs show the provider's reply |
| AI advisor takes close to a minute | The model "thinks" before answering. Use `gemini-3.5-flash-lite` |
| "Prices are still loading" for minutes | Check `COINGECKO_API_KEY` on Render, then look at the Render logs |
