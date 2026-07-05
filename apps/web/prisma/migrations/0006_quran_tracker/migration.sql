-- Add structured Quran tracking to daily entries.
ALTER TABLE daily_entries ADD COLUMN IF NOT EXISTS quran_surah TEXT;
ALTER TABLE daily_entries ADD COLUMN IF NOT EXISTS quran_start_ayah INTEGER;
ALTER TABLE daily_entries ADD COLUMN IF NOT EXISTS quran_end_ayah INTEGER;
ALTER TABLE daily_entries ADD COLUMN IF NOT EXISTS quran_juz INTEGER;
ALTER TABLE daily_entries ADD COLUMN IF NOT EXISTS quran_page INTEGER;