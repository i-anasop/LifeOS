# LifeOS — API Design

```
POST   /api/entries              # create/update today's entry
GET    /api/entries/:date        # fetch specific day
GET    /api/entries?from&to      # range query for calendar/analytics

GET    /api/scoring/:date        # get score breakdown for a date
GET    /api/scoring/weekly       # weekly rollup
GET    /api/scoring/monthly      # monthly rollup

POST   /api/ai/daily-insight     # trigger/fetch today's insight
GET    /api/ai/weekly-review     # latest weekly review
GET    /api/ai/monthly-review    # latest monthly review
GET    /api/ai/correlations      # latest correlation findings
POST   /api/ai/chat              # conversational query (RAG-grounded)

GET    /api/export                # full data export (JSON)
DELETE /api/account                # full account + data deletion

GET/PUT /api/settings/scoring-weights
GET/PUT /api/settings/goals
```

## Notes
- All endpoints require authenticated session (passkey-based)
- All inputs validated with Zod at the route boundary
- Sensitive fields (notes, AI memory content) are encrypted before storage
  and decrypted only in-memory for the duration of the request
- AI endpoints (`/api/ai/*`) call Gemini API server-side; no AI provider
  keys exposed to client
