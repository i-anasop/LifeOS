-- Add day-level learning tracking for Quran, Arabic, Tajweed, and AI study.
ALTER TABLE daily_entries ADD COLUMN IF NOT EXISTS quran_ayahs INTEGER;
ALTER TABLE daily_entries ADD COLUMN IF NOT EXISTS arabic_minutes INTEGER;
ALTER TABLE daily_entries ADD COLUMN IF NOT EXISTS tajweed_minutes INTEGER;
ALTER TABLE daily_entries ADD COLUMN IF NOT EXISTS ai_minutes INTEGER;