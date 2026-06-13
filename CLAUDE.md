# LifeOS — Engineering Guide for Claude Fable 5

## Project Identity
LifeOS is a privacy-first, AI-powered personal life tracking system covering
nutrition, prayers, gym, mood, productivity, and daily reflection. The
product must feel premium (Apple/Linear/Arc-tier UI). UI/UX quality is a
primary success metric — never ship visually mediocre interfaces.

## Documentation Map (read in this order)
1. `docs/PRD.md` — product requirements, features, user stories
2. `docs/ARCHITECTURE.md` — privacy model, tech stack, system diagram, AI stack
3. `docs/DATABASE_SCHEMA.md` — full Postgres schema
4. `docs/SCORING_ENGINE.md` — scoring formulas
5. `docs/UI_DESIGN_SYSTEM.md` — colors, typography, components, pages
6. `docs/AI_AGENTS.md` — AI agent specs and prompts (Gemini)
7. `docs/API_DESIGN.md` — API endpoints
8. `docs/FOLDER_STRUCTURE.md` — project layout
9. `docs/ROADMAP.md` — phases, implementation order, risks

## AI Provider
Use **Google Gemini API (free tier)** for ALL AI features —
`gemini-2.0-flash` (or latest available Flash model) as default. Do NOT use
Claude API or OpenAI. Embeddings via `text-embedding-004` (768-dim, matches
`VECTOR(768)` in schema).

## Non-Negotiables
1. NEVER log, persist, or transmit decrypted sensitive fields (notes, AI
   memory) beyond the active request lifecycle.
2. ALL sensitive fields (`daily_entries.notes`, `ai_memory_summaries.summary_text`,
   `ai_user_profile.profile_text`, `ai_insights.content`) MUST be encrypted
   at rest using AES-256-GCM with client-derived keys.
3. Scoring calculations happen server-side in `lib/scoring/` — single
   source of truth, 100% unit-tested.
4. Every AI agent call must use the prompt templates in `lib/ai/prompts/` —
   do not inline prompts in route handlers.
5. Mobile-first: every component tested at 375px width before desktop.
6. No new UI library dependencies beyond shadcn/ui + Tailwind without
   explicit approval.
7. Everything must run on free tiers (Vercel, Supabase/Railway free Postgres,
   Gemini free tier) — avoid paid-only services.

## Tech Stack Reference
- Next.js 14 App Router, TypeScript strict mode
- Prisma + PostgreSQL + pgvector
- Tailwind + shadcn/ui + Framer Motion
- Gemini API (Flash for all agents; Pro only for monthly review if quota allows)

## Code Conventions
- Components: PascalCase, one component per file
- Server actions preferred over client-side fetches where possible
- Zod for all input validation (API boundaries)
- All dates stored as DATE (no time component) in user's timezone, computed
  server-side from `users.timezone`

## AI Agent Rules
- Agents receive ONLY the minimum data needed (summaries over full history
  where possible)
- All agent outputs validated against a Zod schema before storage
- Daily Insight Agent runs synchronously on entry submission (must respond
  within 3s or fallback to "Insight generating..." async state)
- Weekly/Monthly agents run via background jobs, never block UI

## Design System Reference
See `docs/UI_DESIGN_SYSTEM.md` — strictly follow color tokens, spacing
scale, and component patterns defined there. Do not introduce ad-hoc colors.

## Testing Requirements
- Scoring engine: 100% unit test coverage on formulas
- AI agent prompt outputs: snapshot tests with schema validation
- E2E: daily entry flow, score calculation, weekly review generation

## What NOT to Do
- Do not build a generic chatbot UI as the primary interface
- Do not skip empty/loading/error states for any screen
- Do not hardcode scoring weights — pull from `user_settings` with defaults
- Do not store unencrypted notes or AI memory under any circumstance
- Do not introduce paid services without flagging it first

## Implementation Order (start here)
1. Project scaffold + this CLAUDE.md
2. Database schema + migrations (incl. `CREATE EXTENSION vector`)
3. Auth flow (passkeys)
4. Encryption utilities (client + server)
5. Design system components first: ScoreRing, CategoryCard, MoodSelector,
   InsightCard, StreakBadge, HeatmapCalendar, TrendChart
6. Daily Entry form UI (all 6 categories)
7. Entry CRUD API + scoring engine (unit-tested)
8. Dashboard UI wired to real data
9. Calendar heatmap
10. Daily Insight Agent integration (Gemini)
11. Settings page (goals, weights, encryption key mgmt)
12. Export/delete endpoints
13. PWA config
14. → V2: Weekly/Monthly agents, Analytics, Memory Timeline, Chat

Do not begin AI agent integration until the scoring engine has 100% test
coverage and the Daily Entry → Dashboard loop works end-to-end with mock
data.
