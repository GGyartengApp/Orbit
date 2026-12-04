# Backend

```bash
npm install
npm run dev        # http://localhost:4000 (PORT, CORS_ORIGIN env vars optional)
npm test
npm run typecheck
```

API contract: [../docs/API.md](../docs/API.md)

## Layout
- `src/app.ts`: HTTP routes (Fastify + zod validation)
- `src/repo/`: **storage boundary**. `Repository` interface plus an in-memory implementation. The database isn't chosen yet. Adding one means writing one new class that implements `Repository` and swapping it in `src/server.ts`.
- `src/ml/`
  - `trending.ts`: time-decayed engagement (2-day half-life) plus 24h velocity. Each user's weight is sqrt-damped so one user can't fake a trend.
  - `profile.ts`: learns each user's taste (tags/category/brand/price band, 14-day half-life) from their events.
  - `recommend.ts`: blends affinity, trending and a little exploration. Cold-start users get trending. Also has content-based "similar items".
- `src/ai/`
  - `needParser.ts`: free text → needs with urgency and quantity. Rule-based now, behind a `NeedParser` interface so an LLM can replace it.
  - `budgetCart.ts`: exact multiple-choice-knapsack DP. Picks the best product per need, weighted by urgency, and never exceeds the budget.
- `src/data/seed.ts`: 28 placeholder products.
