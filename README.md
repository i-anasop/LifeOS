<div align="center">

# Safar

### A quieter record of the days that shape you.

**Safar** means *journey*. It is a private diary for the parts of a day that compound — nutrition, salah, mood, focus, and a short memory of what they meant.

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org)
[![Postgres](https://img.shields.io/badge/Postgres-pgvector-336791?style=for-the-badge&logo=postgresql)](https://www.postgresql.org)
[![PWA](https://img.shields.io/badge/Installable-PWA-18B566?style=for-the-badge)](#local-development)

[![Repository](https://img.shields.io/badge/GitHub-Safar-181717?style=for-the-badge&logo=github)](https://github.com/i-anasop/LifeOS)

</div>

<p align="center">
  <img src="docs/screenshots/landing-desktop.png" alt="Safar landing page" width="860" />
</p>

<p align="center">
  Light by default. A floating dock instead of a sidebar. One honest number for the day.
</p>

---

## What it is

Most trackers hand you a chart and leave. Safar is a short loop:

1. **Log the day** in about a minute. You choose which sections belong: nutrition, mood, Quran, productivity, learning, notes — and prayers and gym, if you want them.
2. **See one score.** Five areas roll into a single 0–100, weighted the way you decide.
3. **Keep a memory.** Notes are encrypted on the device. Insights, weekly and monthly reviews, and a long-term profile are encrypted at rest. Nothing here is a feed.

<p align="center">
  <img src="docs/screenshots/dashboard-desktop.png" alt="Safar dashboard" width="420" />
  <img src="docs/screenshots/dashboard-phone.png" alt="Safar dashboard on a phone" width="220" />
</p>

## The day

| | |
|---|---|
| **Today's focus** | One gentle next step, taken from the day you just lived. Nothing extra is stored. |
| **Quick log** | The plus sits in the middle of the dock. A progress line shows how many sections you've touched. |
| **Targets** | Calories and protein to start. A plus adds carbs, fat, or water. |
| **Planner** | A reusable day, as cards on a timeline — kept on this device, not in your account. |
| **Calendar** | The same month grid, a little quieter. Tap a day to open it. |
| **Insights** | Ask Safar, weekly and monthly reviews, and the memory timeline one tap away. |
| **Analytics** | Trends over 30, 90, and 365 days. The correlation matrix is gone; the pattern notes stay. |

<p align="center">
  <img src="docs/screenshots/entry-phone.png" alt="Daily log on a phone" width="220" />
  <img src="docs/screenshots/planner-desktop.png" alt="Planner" width="420" />
  <img src="docs/screenshots/calendar-desktop.png" alt="Calendar" width="420" />
</p>

<p align="center">
  <img src="docs/screenshots/onboarding-desktop.png" alt="Onboarding" width="420" />
  <img src="docs/screenshots/insights-desktop.png" alt="Insights" width="420" />
</p>

<p align="center">
  <img src="docs/screenshots/analytics-phone.png" alt="Analytics on a phone" width="220" />
  <img src="docs/screenshots/profile-phone.png" alt="Profile on a phone" width="220" />
  <img src="docs/screenshots/admin-desktop.png" alt="Owner studio" width="420" />
</p>

## Privacy

- **Notes** are encrypted in the browser (Argon2id → AES-256-GCM). The key never leaves the device. The server stores ciphertext.
- **Insights and memory** are encrypted at rest with a per-user key derived from `SERVER_ENCRYPTION_MASTER_KEY`, and decrypted only for the active request.
- **Passkeys** sign you in. Adding another passkey attaches a credential to the account you already have. It does not create a second user, rotate your salt, or touch entries.
- **Export or delete** everything you own, anytime, from Profile.

## Studio

The owner studio (`/admin`) is not in the dock. It opens from Profile only when the signed-in email is the owner, or is listed in `SAFAR_ADMIN_EMAILS`. Everyone else is sent back to the dashboard. The API returns 403.

It shows each account's name, registration date, last sign-in, how long they've been using Safar, and a city and country estimated from the platform's IP headers (`x-vercel-ip-country`, `x-vercel-ip-city`). The browser is never asked for location. Announcements can go to everyone or to specific people. Feedback from the dashboard lands here too.

## Stack

Next.js 14 App Router · TypeScript strict · Prisma · Postgres + pgvector · Tailwind · passkeys (`@simplewebauthn`) · Gemini Flash for insights.

## Local development

```bash
npm install
npm run dev        # http://localhost:3000
```

With no database URL the app runs on an in-memory demo. **Explore the demo** on the sign-in page.

```bash
# Postgres with pgvector
docker compose up -d db

cp apps/web/.env.example apps/web/.env
# DATABASE / POSTGRES urls, SESSION_SECRET, SERVER_ENCRYPTION_MASTER_KEY,
# GEMINI_API_KEY (free: https://aistudio.google.com/apikey)

npm run db:migrate   # prisma migrate deploy — pending migrations only
npm run dev
```

`npm run build` typechecks and builds. On Vercel the build command is `prisma generate && prisma migrate deploy && next build`. Deploy applies only migrations that have not run yet. It does not reset the database.

## Data safety

Migration `0008_safar_presence` is additive:

- nullable columns on `users` (last sign-in, country, city) and `user_settings` (optional targets, diary sections)
- new tables for feedback, announcements, and dismissals

It does not `UPDATE`, `DELETE`, `TRUNCATE`, or `DROP` existing rows. A null `diary_sections` means every section stays visible, so current diaries do not shrink. Session cookies, encryption keys, and plan storage keys are unchanged, so existing sign-ins and notes keep working.

## Importing past data

Profile → **Your data → Import past data** reads JSON or CSV. Re-importing a date overwrites that date. A Safar export still imports, including a file saved before the rename.

CSV, one row per day. Only `date` (`YYYY-MM-DD`) is required:

```
date,calories,protein,carbs,fats,water,weight,mood,fajr,dhuhr,asr,maghrib,isha,gym,gymCategory,gymDuration,deepWork,study,focus,goalsCompleted,goalsTotal
2026-01-15,2400,130,250,80,2500,76.5,good,on_time,on_time,qaza,on_time,on_time,completed,chest,60,180,60,8,3,4
```

`mood` is excellent · good · neutral · bad · very_bad. Prayers are on_time · qaza · missed. Gym is completed · rest_day · missed. Private notes are not imported.

## Tests

```bash
npm test
npm run test:coverage   # 100% on lib/scoring
npm run lint
npm run build
```

## Layout

```
apps/web/          Next.js app
  app/             pages, studio, API
  components/      dashboard, entry, planner, insights, settings, nav
  lib/             scoring, encryption, auth, diary sections
  prisma/          schema and additive migrations
docs/              product notes and screenshots
```
