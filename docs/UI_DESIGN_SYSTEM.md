# LifeOS — UI Design System

## Design Principle
Apple-level polish combined with Linear, Notion, and Arc Browser. A
mediocre UI is a project failure. Premium, elegant, modern, minimal,
emotionally engaging.

## Color System

```css
/* Dark mode (default) */
--background: #0A0A0B;
--surface: #161618;
--surface-elevated: #1F1F22;
--border: #2A2A2E;
--text-primary: #F5F5F7;
--text-secondary: #A1A1A6;
--accent-primary: #6366F1;   /* indigo — primary actions, AI elements */
--accent-success: #34D399;   /* green — completed, on-time */
--accent-warning: #FBBF24;   /* amber — qaza/late */
--accent-danger: #F87171;    /* red — missed */
--accent-mood-gradient: linear-gradient(135deg, #6366F1, #EC4899);

/* Light mode */
--background: #FAFAFA;
--surface: #FFFFFF;
--text-primary: #1A1A1D;
/* other tokens mirror dark mode with adjusted contrast */
```

## Typography
- Display/Headings: **Geist** or **Inter Display** (variable weight)
- Body: **Inter**
- Numerals/Scores: **Geist Mono** (tabular figures for score consistency)
- Scale: 12 / 14 / 16 / 18 / 24 / 32 / 48 / 64px

## Spacing Scale
4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96px (Tailwind default, extended)

## Component System

- **ScoreRing** — circular animated progress ring, used for
  daily/weekly/monthly scores
- **CategoryCard** — collapsible card per tracking category in entry form
- **InsightCard** — glassmorphic card with AI icon, used for AI insights
- **StreakBadge** — pill showing streak count + flame icon
- **HeatmapCalendar** — GitHub-style contribution grid (prayer/gym
  consistency)
- **TrendChart** — line/area chart with gradient fill, smooth load animation
- **MoodSelector** — 5-emoji horizontal selector with press animation

## Page Designs

### Dashboard
- Top: greeting + today's date + large ScoreRing (today's score)
- 4 category mini-cards (nutrition, prayers, gym, productivity) with mini
  sparklines
- Latest AI Insight card (prominent, glassmorphic)
- Streak badges row
- "This Week" mini summary → links to Analytics

### Calendar
- Month grid, each day cell color-coded by `daily_score` (red→green
  gradient)
- Tap day → bottom sheet with full breakdown
- Toggle overlay: heatmap basis (overall / prayer / gym / mood)

### Mobile Requirements
- Bottom tab navigation: Dashboard, Entry (center, prominent), Calendar,
  Insights, Profile
- Daily Entry: single-column, accordion category sections, sticky Save
  button
- All charts horizontally scrollable, never cramped
- Minimum tap target: 44×44px
- Safe-area insets respected (notch/home indicator)

### Analytics
- Tabs: Overview / Nutrition / Prayers / Gym / Mood / Productivity
- Each tab: trend chart (30/90/365 day toggle) + correlation callouts + AI
  commentary
- Correlation matrix: visual grid showing relationship strength between
  categories

## Pages Overview

| Page | Purpose | Key Elements |
|---|---|---|
| Landing | Marketing/onboarding | Hero, privacy promise, feature highlights, CTA |
| Onboarding | First-run setup | Goals (protein/calorie targets, gym schedule), scoring weights, timezone, encryption key setup |
| Dashboard | Daily home | Today's score, category summaries, latest insight, streaks |
| Daily Entry | Logging | Accordion form for all 6 categories, quick-log toggle |
| Calendar | History | Month heatmap, day drill-down |
| Analytics | Deep exploration | Trend charts, correlations, per-category tabs |
| AI Insights | Insight feed | Chronological feed + "Ask LifeOS" chat |
| Memory Timeline | Highlights | Vertical timeline of significant moments/milestones |
| History | Raw log | Searchable/filterable list of past entries, edit access |
| Settings | Configuration | Scoring weights, goals, encryption key mgmt, AI provider, notifications |
| Profile | Account | Email, timezone, data export/delete, AI profile inspector |
