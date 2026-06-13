# LifeOS — Scoring Engine

## Daily Score (0–100)

```
daily_score =
    (nutrition_score * 0.20) +
    (prayer_score * 0.30) +
    (gym_score * 0.20) +
    (productivity_score * 0.15) +
    (mood_score * 0.15)
```

All weights are user-configurable in Settings (`user_settings` table),
defaults shown above.

### Nutrition Score (0–100)
- Protein hits target (≥ user goal): +60
- Protein within 80–99% of target: +40
- Calories within ±10% of target: +40
- Calories outside ±20% of target: +10
- Sum, capped at 100

### Prayer Score (0–100)
- Each of 5 prayers: on_time = 20, qaza = 10, missed = 0
- Sum of all 5 = score (max 100)

### Gym Score (0–100)
- Completed = 100
- Rest day (scheduled per `gym_days_per_week`) = 100
- Missed = 0

### Productivity Score (0–100)
```
productivity_score =
    (goals_completed / goals_total) * 60 +
    (focus_score / 10) * 40
```

### Mood Score (0–100)
- excellent = 100
- good = 75
- neutral = 50
- bad = 25
- very_bad = 0

## Weekly / Monthly Score
- Simple average of daily scores in the period
- **Streak bonus**: +2 points per consecutive day of prayer streak,
  capped at +10, shown as a separate "consistency bonus" in the UI
  breakdown (not baked into the averaged score itself)

## Implementation Requirements
- All scoring logic lives in `lib/scoring/` — single source of truth
- 100% unit test coverage required on all formulas
- Scores computed server-side on entry save, stored in
  `daily_entries.daily_score`
- Weekly/monthly scores computed on-demand or cached via background job
