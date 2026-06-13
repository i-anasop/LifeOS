# LifeOS — Folder Structure

```
lifeos/
├── apps/
│   └── web/
│       ├── app/
│       │   ├── (auth)/
│       │   │   ├── login/
│       │   │   └── onboarding/
│       │   ├── (main)/
│       │   │   ├── dashboard/
│       │   │   ├── entry/
│       │   │   ├── calendar/
│       │   │   ├── analytics/
│       │   │   ├── insights/
│       │   │   ├── memory-timeline/
│       │   │   ├── settings/
│       │   │   └── profile/
│       │   ├── api/
│       │   │   ├── entries/
│       │   │   ├── scoring/
│       │   │   ├── ai/
│       │   │   │   ├── daily-insight/
│       │   │   │   ├── weekly-review/
│       │   │   │   ├── monthly-review/
│       │   │   │   ├── correlations/
│       │   │   │   └── chat/
│       │   │   └── export/
│       │   └── layout.tsx
│       ├── components/
│       │   ├── ui/              # shadcn primitives
│       │   ├── entry/
│       │   ├── dashboard/
│       │   ├── charts/
│       │   ├── calendar/
│       │   └── ai/
│       ├── lib/
│       │   ├── db/               # Prisma client + queries
│       │   ├── encryption/
│       │   ├── scoring/
│       │   ├── ai/
│       │   │   ├── agents/
│       │   │   ├── prompts/
│       │   │   ├── gemini-client.ts
│       │   │   └── memory/
│       │   └── utils/
│       ├── prisma/
│       │   ├── schema.prisma
│       │   └── migrations/
│       └── public/
├── packages/
│   └── shared-types/
├── docker-compose.yml
├── CLAUDE.md
└── docs/
    ├── PRD.md
    ├── ARCHITECTURE.md
    ├── DATABASE_SCHEMA.md
    ├── SCORING_ENGINE.md
    ├── UI_DESIGN_SYSTEM.md
    ├── AI_AGENTS.md
    ├── ROADMAP.md
    └── API_DESIGN.md
```
