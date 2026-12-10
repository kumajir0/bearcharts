# BearCharts — Production Review

A checklist for reviewing the project before demo day, and a guide to talking about it afterward.

**Last review:** not done yet · **Reviewed by:** — · **Commit:** —

---

## 1. How to Use This

1. Review when the core levels are finished, at the start of week 3.
2. Have someone check the parts they **did not** build.
3. Tick an item only after seeing it work. "It should work" is not a pass.
4. Fill in the scores, and turn each problem into a task.

**Scores:** 9–10 = checked and tested · 7–8 = works, with small gaps · 5–6 = works, with known problems · below 5 = not ready

---

## 2. Score Summary

| Module | Target | Score | Notes |
|---|---|---|---|
| Backend: Accounts | 9 | — | |
| Backend: Backtest engine | 9 | — | |
| Backend: Price data | 9 | — | |
| Backend: AI advisor | 8 | — | |
| Backend: Tests | 7 | — | |
| Frontend: Structure and state | 8 | — | |
| Frontend: Charts | 9 | — | |
| Frontend: Errors and accessibility | 8 | — | |
| Setup and deployment | 8 | — | |
| AI advisor *(stretch)* | 8 | — | |

---

## 3. Known Issues

Found in the prototype on December 8, 2026. Rechecked on December 10, 2026.

| Issue | Why it matters | Task | Status |
|---|---|---|---|
| `back-end/.env` with a CoinGecko key is in Git | Anyone with repo access can use the key | INFRA-1 | Open: no longer tracked, but still in Git history. Replace the key |
| `back-end/node_modules` is in Git | Hundreds of extra files in the repo | INFRA-1 | Fixed |
| No automated tests | A wrong result could go unnoticed | L1-BE-3, L3-BE-2 | Fixed |
| Candles are built from one price per day | Highs and lows are missing | L1-BE-1 | Fixed |
| Max drawdown includes deposits | Losses look smaller than they are | L1-BE-3 | Fixed |
| "Monthly" means every 30 days | Dates drift from the real plan | L1-BE-3 | Fixed |
| The client calls `http://localhost:3001` directly | It will not work once deployed | INFRA-4 | Fixed |
| If the server is down, the page shows no error | The user does not know what happened | L1-FE-1 | Fixed |

---

## 4. Checklist

### Backtest engine

- [ ] The [worked example](../doc/back-end-guide.md#worked-example) passes
- [ ] All the extra test cases in the back-end guide pass
- [ ] One real backtest was checked in a spreadsheet
- [ ] With no triggers, the result matches plain DCA

### Price data

- [ ] There is one candle per day, with no gaps or duplicates
- [ ] Loading prices twice changes nothing
- [ ] Backtests still work when CoinGecko is down
- [ ] Missed days are filled in after the server restarts

### Accounts and security

- [ ] No secrets in Git, and any exposed key has been replaced
- [ ] Passwords are hashed and never returned by the API
- [ ] The refresh cookie is HttpOnly, and Secure in production
- [ ] User A cannot read or delete User B's backtests
- [ ] Invalid input sent from Postman is rejected
- [ ] `npm audit` was run in `front-end/` and `back-end/`, and serious issues were handled

### AI advisor

- [ ] The server runs the backtest itself; the browser sends only the settings
- [ ] Answers quote the same numbers as the results page
- [ ] The app still works with no `OPENAI_API_KEY`
- [ ] Model output is never rendered as HTML

### Frontend

- [ ] Every screen has empty, loading, error, and success states
- [ ] Refreshing the page keeps the user logged in
- [ ] Logging out clears the previous user's data
- [ ] It works on a phone-sized screen and with only a keyboard
- [ ] `npm run lint` and `npm run build` pass, with no console errors

### Demo day

- [ ] A new laptop can run the app from the README alone
- [ ] The deployed site was opened a few minutes before the demo, so the server is awake
- [ ] The demo takes under 1.5 minutes
- [ ] There is a screen recording as a backup

---

## 5. What Each Part Teaches

| Part | What you learn | Question it helps you answer |
|---|---|---|
| **Engine** | Pure functions, precise math, date handling, testing | "How do you know your results are correct?" |
| **Price data** | Working with rate limits, safe repeat runs, unreliable services | "What happens if an API you depend on goes down?" |
| **Accounts** | Hashing, tokens, cookies, checking who owns what | "Walk me through your login flow." |
| **Frontend** | Server state vs. UI state, using a non-React library | "How do you manage state in React?" |
| **AI advisor** | Context, streaming, never trusting data from the browser | "How do you keep an AI answer tied to real data?" |

### Telling the story

Cover four things in about a minute:

1. **Problem:** new investors cannot see how a plan would have played out.
2. **Your part:** what you built yourself. Say "we" for the rest.
3. **A hard decision:** for example, why take-profit needs a cooldown.
4. **Next step:** what you would improve, and why.

Claim only what you built and can explain. Interviewers ask follow-up questions.
