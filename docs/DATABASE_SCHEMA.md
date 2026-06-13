# LifeOS — Database Schema

```sql
-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  encryption_salt TEXT NOT NULL,
  timezone TEXT DEFAULT 'Asia/Karachi'
);

-- Daily Entries (core table)
CREATE TABLE daily_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entry_date DATE NOT NULL,

  -- nutrition
  calories INT,
  protein_g INT,
  carbs_g INT,
  fats_g INT,
  water_ml INT,
  weight_kg DECIMAL(5,2),

  -- mood
  mood TEXT CHECK (mood IN ('excellent','good','neutral','bad','very_bad')),

  -- notes (encrypted)
  notes_encrypted BYTEA,

  -- productivity
  deep_work_minutes INT,
  study_minutes INT,
  focus_score INT CHECK (focus_score BETWEEN 1 AND 10),
  goals_completed INT,
  goals_total INT,

  -- scoring
  daily_score INT,

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, entry_date)
);

-- Prayers (one row per prayer per day)
CREATE TABLE prayer_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_entry_id UUID NOT NULL REFERENCES daily_entries(id) ON DELETE CASCADE,
  prayer_name TEXT CHECK (prayer_name IN ('fajr','dhuhr','asr','maghrib','isha')),
  status TEXT CHECK (status IN ('on_time','qaza','missed'))
);

-- Gym
CREATE TABLE gym_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_entry_id UUID NOT NULL REFERENCES daily_entries(id) ON DELETE CASCADE,
  status TEXT CHECK (status IN ('completed','rest_day','missed')),
  category TEXT CHECK (category IN ('chest','back','legs','shoulders','arms','full_body','custom')),
  custom_label TEXT,
  duration_minutes INT
);

-- AI Memory: rolling summaries
CREATE TABLE ai_memory_summaries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  period_type TEXT CHECK (period_type IN ('weekly','monthly')),
  period_start DATE,
  period_end DATE,
  summary_text_encrypted BYTEA,
  embedding VECTOR(768), -- Gemini embedding dimension (text-embedding-004)
  created_at TIMESTAMPTZ DEFAULT now()
);

-- AI Memory: long-term profile (single evolving doc per user)
CREATE TABLE ai_user_profile (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  profile_text_encrypted BYTEA,
  last_updated TIMESTAMPTZ DEFAULT now()
);

-- AI Insights log (daily insight cards + audit trail)
CREATE TABLE ai_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  daily_entry_id UUID REFERENCES daily_entries(id) ON DELETE CASCADE,
  insight_type TEXT CHECK (insight_type IN ('daily','weekly','monthly','correlation')),
  content_encrypted BYTEA,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- User settings (scoring weights, goals)
CREATE TABLE user_settings (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  nutrition_weight DECIMAL(3,2) DEFAULT 0.20,
  prayer_weight DECIMAL(3,2) DEFAULT 0.30,
  gym_weight DECIMAL(3,2) DEFAULT 0.20,
  productivity_weight DECIMAL(3,2) DEFAULT 0.15,
  mood_weight DECIMAL(3,2) DEFAULT 0.15,
  calorie_target INT,
  protein_target INT,
  gym_days_per_week INT
);
```

## Notes
- `VECTOR(768)` matches Gemini's `text-embedding-004` output dimension —
  adjust if a different embedding model is used.
- `notes_encrypted`, `summary_text_encrypted`, `profile_text_encrypted`, and
  `content_encrypted` are AES-256-GCM ciphertext (BYTEA), encrypted
  client-side or server-side per the hybrid privacy model in
  ARCHITECTURE.md.
- Enable `pgvector` extension: `CREATE EXTENSION IF NOT EXISTS vector;`
