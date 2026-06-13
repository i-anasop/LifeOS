# LifeOS — System Architecture & Privacy

## Privacy Architecture Decision

### Options Evaluated

**Option A — Local-first (SQLite/IndexedDB, on-device, local LLM)**
✅ Maximum privacy, ✅ no recurring cost
❌ weaker AI quality, ❌ no cross-device sync without extra work

**Option B — Cloud architecture**
✅ Best AI quality, ✅ sync across devices
❌ privacy concerns, ❌ ongoing data-handling responsibility

**Option C — Hybrid (RECOMMENDED)**
- All raw personal data stored **encrypted at rest** in Postgres, encrypted
  client-side before transmission (E2EE) using a user-held key derived from
  their password (never stored server-side)
- AI insight generation calls the AI provider with **decrypted-in-memory,
  ephemeral context** — sent over TLS, never logged or retained
- User can self-host the entire backend (Docker Compose) for full local
  control, or use a managed instance
- AI "memory" = structured summaries stored encrypted, decrypted only at
  request time

### Privacy Stack
- **Encryption:** AES-256-GCM client-side via Web Crypto API; key derived
  from passphrase via Argon2id, never transmitted
- **Auth:** Passwordless (passkeys / WebAuthn) — avoids password DB entirely
- **Storage:** Postgres (self-hostable via Docker), encrypted blob columns
  for sensitive fields (notes, AI memory summaries); metadata (dates,
  scores) unencrypted for query performance
- **AI Memory:** Summarized vectors stored encrypted, decrypted server-side
  only during active session, zero persistence of decrypted data
- **Data Ownership:** one-click full export (JSON) and one-click full
  account deletion (hard delete, cascading)
- **Self-host option:** single `docker-compose.yml` spins up app + Postgres
  + optional local LLM (Ollama)

## Recommended Technology Stack

| Layer | Choice | Reasoning |
|---|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript | SSR + PWA support, mobile-friendly |
| Styling | Tailwind CSS + shadcn/ui + Framer Motion | Premium feel, fast iteration |
| Charts | Recharts + D3 (heatmaps) | Flexible, customizable visuals |
| State | Zustand + React Query | Simple, performant |
| Backend | Next.js API routes (or Fastify) | Single deploy unit for MVP |
| Database | PostgreSQL (Supabase free tier or self-hosted) | Relational integrity for scoring/analytics |
| ORM | Prisma | Type-safe schema, migrations |
| Auth | Lucia Auth or Supabase Auth (passkeys) | Privacy-friendly, no password storage |
| Encryption | Web Crypto API (client) + libsodium (server) | E2EE for sensitive fields |
| AI | Google Gemini API (free tier) — Gemini 2.0/1.5 Flash | Best free-tier reasoning for life-coaching narratives |
| Vector Store | pgvector (Postgres extension) | Co-located memory store, no extra service |
| Hosting | Vercel (frontend, free tier) + Supabase/Railway free tier (DB) | Free to run |
| PWA | next-pwa | Mobile installability without app stores |

## AI Stack Notes (Gemini)
- Use `gemini-2.0-flash` (or latest available Flash model) for daily insights,
  weekly/monthly reviews, correlations, and chat — generous free quota,
  good enough quality for this use case
- If higher quality narrative is needed for monthly reviews and free quota
  allows, use `gemini-1.5-pro` sparingly (lower free limits)
- Same AI orchestration layer/interface as originally designed — only the
  provider client and prompt-call wrapper differ (see CLAUDE.md AI Agent
  Rules)

## System Architecture Diagram

```
┌─────────────────────────────────────────────┐
│  Next.js Frontend (PWA)                      │
│  - Daily Entry, Dashboard, Calendar,         │
│    Analytics, AI Insights, Settings          │
└───────────────┬───────────────────────────────┘
                 │ HTTPS (TLS) + E2EE payloads
┌───────────────▼───────────────────────────────┐
│  Next.js API Routes / Fastify Backend         │
│  - Auth (passkeys)                            │
│  - CRUD for entries                           │
│  - Scoring engine (server-computed)           │
│  - AI orchestration layer                     │
└───────┬─────────────────────┬─────────────────┘
        │                      │
┌───────▼────────┐   ┌─────────▼──────────┐
│ PostgreSQL      │   │ Gemini API          │
│ + pgvector      │   │ (Flash / Pro)       │
│ - encrypted     │   │ - ephemeral context │
│   sensitive     │   │ - no retention      │
│   fields        │   └─────────────────────┘
└─────────────────┘
        │
┌───────▼────────────┐
│ Background Jobs     │
│ (cron / queue)       │
│ - Nightly correlation│
│ - Weekly/monthly      │
│   review generation   │
└───────────────────────┘
```

## AI Agent Design

### 1. Daily Insight Agent
- Trigger: after daily entry submission
- Input: today's entry + last 7 days summarized
- Output: 1–3 sentence personalized observation
- Model: Gemini Flash

### 2. Pattern Correlation Agent
- Trigger: nightly batch job
- Input: last 30 days of all category data
- Output: structured correlation findings (JSON)
- Model: Gemini Flash

### 3. Weekly Review Agent
- Trigger: Sunday night
- Input: 7-day data + prior weekly memory summaries
- Output: narrative review + score trends + 1–2 recommendations
- Model: Gemini Flash

### 4. Monthly Review Agent
- Trigger: 1st of month
- Input: 30-day data + prior monthly summaries (long-term memory chain)
- Output: deep narrative + life-pattern analysis
- Model: Gemini Flash (or Pro if quota allows)

### 5. Conversational Agent ("Ask LifeOS")
- Trigger: user-initiated chat
- Input: user query + relevant retrieved memory chunks (RAG via pgvector)
  + recent data
- Output: grounded conversational response
- Model: Gemini Flash

## Memory Architecture — Three-Tier

1. **Raw data** (Postgres tables) — source of truth, never summarized away
2. **Rolling summaries** — weekly/monthly AI-generated narrative summaries
   stored as text + embeddings (pgvector)
3. **Long-term profile** — a continuously-updated "user profile" document
   (AI-maintained), e.g. "User tends to skip Fajr on weekends; protein
   intake correlates strongly with gym consistency; mood dips are usually
   preceded by 2+ missed prayers"

The Conversational Agent and Monthly Review Agent retrieve from all three
tiers via RAG (semantic search on embeddings + direct SQL queries for stats).
