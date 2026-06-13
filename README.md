# LifeOS

**Your life, operating at 100.** A private, AI-powered operating system for
the parts of life that actually compound — nutrition, prayers, gym, mood,
productivity, and daily reflection.

🔗 **Live:** [lifeos-diary.vercel.app](https://lifeos-diary.vercel.app)

---

## The idea

Most tracking apps give you charts. Charts don't change behavior — *understanding*
does. LifeOS is built around one loop:

> **Log once at the end of your day → it scores how you did → an AI that
> remembers your history tells you what it means → you make a better call
> tomorrow.**

Logging takes about 90 seconds. Behind that simple form, three things happen:

1. **One honest number.** Every day rolls up into a single 0–100 score from
   five life areas (nutrition, prayers, gym, productivity, mood), weighted
   the way *you* decide. No vanity metrics — just "how was today, really."

2. **A memory that grows.** An AI layer (Google Gemini) writes you a short,
   specific insight each day, a narrative review each week and month, and
   quietly maintains a long-term profile of your patterns — e.g. *"you skip
   Fajr on weekends,"* *"your protein intake tracks your gym consistency,"*
   *"mood dips usually follow two missed prayers."* Over time it stops being
   generic and starts sounding like a friend who actually knows you.

3. **Cross-domain truth.** It surfaces the correlations you'd never notice
   yourself — the link between your sleep-adjacent habits and your focus, your
   prayer streaks and your training, your nutrition and your mood — and lets
   you *ask it questions about your own life* in plain language.

### Why "privacy-first" isn't a tagline here

Your reflections are the most personal data you have, so they never leave your
device unencrypted. Notes are encrypted in your browser with a key derived
from your passphrase (Argon2id → AES-256-GCM) that the server never sees. AI
runs on ephemeral context that's never logged or retained, and you can export
**or permanently delete** everything you own, anytime — deletion is a
deliberate, walk-you-through-it flow, never a slip of a button. You can even
self-host the whole thing (app + Postgres + a fully-local LLM) so nothing
touches the cloud at all.

### Who it's for

One person: **you.** No feeds, no sharing, no engagement loops. It's a quiet,
premium tool for someone serious about building discipline across faith,
fitness, focus, and feeling — and curious about the patterns underneath.

Built per the blueprint in [CLAUDE.md](CLAUDE.md) and [docs/](docs/).

## Status — Phase 1 (MVP)

| Area | State |
|---|---|
| Next.js 14 + TypeScript + Tailwind + shadcn/ui scaffold | ✅ |
| Postgres schema (Prisma + pgvector) + migration | ✅ |
| Passkey (WebAuthn) auth + demo mode | ✅ |
| E2EE notes (Argon2id → AES-256-GCM, client-side) | ✅ |
| Design system (ScoreRing, CategoryCard, MoodSelector, InsightCard, StreakBadge, HeatmapCalendar, TrendChart) | ✅ |
| Daily Entry form (6 categories, quick/detailed) | ✅ |
| Scoring engine — 100% unit-test coverage | ✅ |
| Dashboard, Calendar heatmap, Insights feed | ✅ |
| Daily Insight Agent (Gemini 2.0 Flash) | ✅ |
| Settings (goals, weights, key management), export/delete | ✅ |
| PWA (installable, dark-mode default) | ✅ |

## Status — Phase 2 (V2)

| Area | State |
|---|---|
| Weekly Review Agent (+ encrypted memory summary & embedding) | ✅ |
| Monthly Review Agent (long-term memory chain) | ✅ |
| Pattern Correlation Agent (structured JSON, nightly) | ✅ |
| Correlation Matrix UI (local Pearson, 90-day) | ✅ |
| Analytics page (per-category tabs, 30/90/365 ranges) | ✅ |
| Memory Timeline (milestones + AI review memories) | ✅ |
| AI long-term profile (`ai_user_profile`, weekly maintenance) | ✅ |
| "Ask LifeOS" chat (RAG over pgvector memories) | ✅ |
| Background jobs (Vercel Cron → `/api/ai/cron`, `CRON_SECRET`) | ✅ |

## Status — Phase 3 (stretch)

| Area | State |
|---|---|
| Local LLM option — Ollama provider (`AI_PROVIDER=ollama`, fully offline AI) | ✅ |
| Self-host Docker package (Dockerfile + compose `app`/`ollama` profiles) | ✅ |
| Light mode (dark default · light · system, no-FOUC) | ✅ |
| Daily logging reminder (Web Notifications while app open/installed) | ✅ |
| Voice-to-text for daily notes (Web Speech API, on-device) | ✅ |
| Customizable dashboard widgets | ⏳ deferred |
| Urdu/English toggle | ⏳ deferred (needs full string extraction pass) |

### Self-hosting

```bash
# Postgres only (dev):        docker compose up -d db
# Full stack (app + db):      docker compose --profile app up -d
# + fully local AI:           docker compose --profile app --profile ollama up -d
#   then: docker compose exec ollama ollama pull llama3.2
#         docker compose exec ollama ollama pull nomic-embed-text
```

Set `AI_PROVIDER=ollama` to keep every AI call on your own machine —
`llama3.2` for generation, `nomic-embed-text` for 768-dim embeddings
(drop-in match for the `VECTOR(768)` schema). Reminder limitation: client
notifications fire while LifeOS is open or installed as a PWA; true push
with the app closed needs a push service (out of free-tier scope).

> **Model note:** Google retired the free tiers of `gemini-2.0-flash` and
> `text-embedding-004` named in the original docs. Per CLAUDE.md ("or latest
> available Flash model"), the defaults are now `gemini-2.5-flash` and
> `gemini-embedding-001` (768-dim) — both configurable via `GEMINI_MODEL` /
> `GEMINI_EMBEDDING_MODEL`.

## Quick start (no database needed)

```bash
npm install
npm run dev        # http://localhost:3000
```

Without `DATABASE_URL`, the app runs in **mock data mode**: an in-memory
repository seeded with 40 days of realistic demo data. Click **“Explore the
demo”** on the login page.

## Real setup

```bash
# 1. Postgres with pgvector
docker compose up -d db

# 2. Environment
cp apps/web/.env.example apps/web/.env
#    set DATABASE_URL, SESSION_SECRET, SERVER_ENCRYPTION_MASTER_KEY,
#    GEMINI_API_KEY (free: https://aistudio.google.com/apikey)

# 3. Migrate + run
npm run db:migrate
npm run dev
```

## Importing past data

Profile → **Your data → Import past data** backfills historical days from a
**JSON** or **CSV** file (Profile also has a one-click CSV template). Re-importing
a date overwrites it; once imported, the AI reviews those days like any other.

**CSV** — header row + one row per day. Only `date` (YYYY-MM-DD) is required;
blank cells mean "not logged":

```
date,calories,protein,carbs,fats,water,weight,mood,fajr,dhuhr,asr,maghrib,isha,gym,gymCategory,gymDuration,deepWork,study,focus,goalsCompleted,goalsTotal
2026-01-15,2400,130,250,80,2500,76.5,good,on_time,on_time,qaza,on_time,on_time,completed,chest,60,180,60,8,3,4
```

**JSON** — an array of day objects with the same keys (a LifeOS export file
also works directly):

```json
[{ "date": "2026-01-15", "protein": 130, "mood": "good", "fajr": "on_time", "gym": "completed", "focus": 8 }]
```

Values: `mood` = excellent · good · neutral · bad · very_bad · prayers
(`fajr`…`isha`) = on_time · qaza · missed · `gym` = completed · rest_day ·
missed. Private notes are **not** imported (they're end-to-end encrypted).

## Tests

```bash
npm test                # all unit tests
npm run test:coverage   # enforces 100% coverage on lib/scoring
```

## Privacy model (hybrid — docs/ARCHITECTURE.md)

- **Notes** are encrypted on-device (Argon2id key derivation → AES-256-GCM
  via Web Crypto). The key never leaves the device; the server stores only
  ciphertext.
- **AI-generated content** (insights, future memory summaries) is encrypted
  at rest with per-user keys derived from `SERVER_ENCRYPTION_MASTER_KEY`
  (HKDF), decrypted only in memory for the active request.
- **Gemini calls** receive ephemeral, minimum-necessary context — never
  logged, never retained.
- **Ownership**: one-click JSON export (`GET /api/export`) and hard-cascade
  account deletion (`DELETE /api/account`).

## Layout

```
apps/web/         Next.js 14 app (App Router)
  app/            pages + API routes
  components/     ui/ entry/ dashboard/ charts/ calendar/ ai/ nav/ settings/
  lib/            db/ encryption/ scoring/ ai/ auth/ services/ utils/
  prisma/         schema + migrations (pgvector)
packages/
  shared-types/   domain types shared across the app
docs/             product blueprint (PRD, architecture, schema, …)
```
