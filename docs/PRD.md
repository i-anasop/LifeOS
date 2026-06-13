# LifeOS — Product Requirements Document

## Vision
A private, AI-powered personal life operating system that tracks nutrition,
prayers, gym, mood, productivity, and daily reflections, and generates
increasingly personalized intelligence about the user's life patterns over
time.

## Core Principle
Log once at end of day → AI builds long-term memory → AI surfaces
cross-domain insights → user makes better decisions.

## Success Criteria
- Daily logging takes under 90 seconds
- UI feels premium (Apple/Linear/Arc-tier polish)
- AI insights feel personal, not generic
- Data never leaves user's control without explicit consent
- Works flawlessly on mobile

## Non-Goals (MVP)
- Social features, multi-user sharing
- Wearable integrations
- Native mobile apps (PWA instead)
- Voice input

## Complete Feature List

### Core Logging
- Daily entry form (nutrition, prayers, gym, mood, notes, productivity)
- Quick-log mode (under 30s) vs. detailed mode
- Edit/backfill past entries
- Streak tracking per category

### Scoring Engine
- Daily composite score (0–100)
- Weekly/monthly rollups
- Category sub-scores (nutrition, prayer, gym, productivity, mood)

### AI Intelligence Layer
- Daily insight generation
- Weekly review (narrative + stats)
- Monthly review (deep pattern analysis)
- Cross-domain correlation detection
- Long-term memory (vector store of summarized history)
- "Ask LifeOS" conversational interface grounded in user's own data

### Analytics
- Trend charts per category (line, bar, heatmap calendar)
- Correlation matrix view
- Streak visualizations
- Prayer consistency heatmap (GitHub-style)

### Calendar/Timeline
- Month view with color-coded daily scores
- Memory Timeline (AI-curated "moments")

### Settings/Profile
- Data export (JSON/CSV)
- Data deletion (full wipe)
- AI memory inspection/editing
- Notification preferences
- Theme (dark/light)

### Privacy Controls
- Local-first toggle
- Encryption key management
- AI provider selection (local vs cloud LLM)

## Tracking Categories

### 1. Nutrition
Required: Calories, Protein
Optional: Carbs, Fats, Water Intake, Weight
AI analyzes: calorie consistency, protein consistency, fitness support,
weekly/monthly averages, trends

### 2. Prayers
Track: Fajr, Dhuhr, Asr, Maghrib, Isha
Each prayer status: On Time / Qaza (Late) / Missed
AI analyzes: prayer consistency, daily/weekly/monthly score, streaks, trends

### 3. Gym
Status: Gym Completed / Rest Day / Missed Workout
Categories: Chest, Back, Legs, Shoulders, Arms, Full Body, Custom
AI analyzes: training consistency, missed sessions, streaks, recovery patterns

### 4. Mood
Levels: Excellent, Good, Neutral, Bad, Very Bad + optional notes
AI identifies: mood patterns, triggers, correlations with sleep, nutrition,
prayers, gym

### 5. Daily Notes
Free-text reflection.
AI extracts: sentiment, concerns, wins, problems, behavioral patterns

### 6. Productivity
- Deep work hours / minutes
- Study hours / minutes
- Project work
- Focus score (1-10)
- Daily goals completed / total

## User Stories

| ID | As a user, I want to... | So that... |
|---|---|---|
| US-01 | Log my day in under 90 seconds | I don't skip logging |
| US-02 | See a single daily score | I get instant feedback on how I did |
| US-03 | See why my score dropped | I understand causality, not just numbers |
| US-04 | Get a weekly AI review every Sunday | I can reflect and plan ahead |
| US-05 | Get a monthly review | I see long-term progress |
| US-06 | View prayer consistency over months | I can build religious discipline |
| US-07 | See correlations (e.g. sleep vs mood) | I can make informed lifestyle changes |
| US-08 | Ask the AI questions about my history | I get a "Jarvis" experience |
| US-09 | Export or delete all my data | I retain full ownership |
| US-10 | Use the app fully on mobile | Logging fits into my daily routine |
| US-11 | Backfill a missed day | My streaks stay accurate |
| US-12 | See a Memory Timeline of significant moments | The app feels alive and personal |
