# BearCharts front end

React 19 + Vite. Pages, data loading, and conventions are described in [docs/FRONTEND_ARCHITECTURE.md](docs/FRONTEND_ARCHITECTURE.md).

```bash
npm install
npm run dev      # http://localhost:5173, with /api forwarded to the server on port 3001
npm run lint
npm run build
```

Start the back end first (see the main [README](../README.md#getting-started)).

In production, `vercel.json` forwards `/api` to the server. Replace `YOUR-RENDER-SERVICE` in it with the Render service name before deploying.
