# LifeOS — Development Roadmap

## MVP Scope (Phase 1)
- Auth (passkeys)
- Daily Entry form (all 6 categories)
- Dashboard with ScoreRing + category cards
- Daily scoring engine (server-side, fully unit-tested)
- Calendar heatmap (overall score)
- Daily Insight Agent (Gemini Flash)
- Settings (goals + scoring weights)
- Data export/delete
- PWA installability
- Dark mode UI fully polished

## V2 Scope (Phase 2)
- Weekly Review Agent (Sunday auto-generation)
- Monthly Review Agent
- Correlation Agent + Correlation Matrix UI
- Analytics page (full, per-category tabs)
- Memory Timeline page
- AI long-term profile (`ai_user_profile` table + maintenance job)
- "Ask LifeOS" chat with RAG

## Stretch Features (Phase 3)
- Local LLM option (Ollama) for fully offline AI
- Self-host Docker package
- Light mode
- Customizable dashboard widgets
- Notification reminders (logging nudges, prayer time reminders)
- Voice-to-text for daily notes
- Multi-language support (Urdu/English toggle)

## Implementation Order
1. Project scaffold (Next.js + Prisma + Tailwind + shadcn) + CLAUDE.md
2. Database schema + migrations (incl. pgvector extension)
3. Auth flow (passkeys)
4. Encryption utilities (client + server)
5. Daily Entry form UI (all categories) — design system components first
6. Entry CRUD API + scoring engine (unit-tested)
7. Dashboard UI wired to real data
8. Calendar heatmap
9. Daily Insight Agent integration (Gemini)
10. Settings page (goals, weights, encryption key mgmt)
11. Export/delete endpoints
12. PWA config
13. → V2: Weekly/Monthly agents, Analytics, Memory Timeline, Chat

## Risk Analysis

| Risk | Impact | Mitigation |
|---|---|---|
| AI insights feel generic/repetitive | High | Strong prompt templates + long-term profile injection; periodic review |
| Encryption key loss → data inaccessible | High | Recovery key shown once at setup, user must save it |
| Scoring formula feels "wrong" to user | Medium | Fully configurable weights from day one |
| Mobile UI complexity (accordion form) | Medium | Prioritize entry-form UX, test on real devices early |
| Gemini free-tier rate limits | Medium | Use Flash for frequent calls, batch nightly correlation runs, cache results |
| Empty-state problem (no data = no insights) | Medium | Onboarding seeds 3-5 days of guided entries; insights disabled until 3+ days of data |
| Privacy promise vs. cloud AI calls | High (trust) | Clear in-app explanation of what's sent to Gemini and why; ephemeral-only |

## Future Expansion Plan
- Sleep tracking integration (manual → eventual wearable sync)
- Finance/spending tracker as 7th category
- Goal-setting module with AI-assisted SMART goal breakdown
- "Life Chapters" — AI segments history into named eras based on pattern
  shifts
- Shareable (anonymized) progress snapshots
- Multi-device E2EE sync protocol
- Companion mobile widget (iOS/Android home screen score widget)
