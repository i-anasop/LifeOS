-- Additive personalisation. Existing rows stay untouched.
ALTER TABLE "user_settings" ADD COLUMN IF NOT EXISTS "learning_topics" JSONB;
ALTER TABLE "user_settings" ADD COLUMN IF NOT EXISTS "main_goal" TEXT;
ALTER TABLE "user_settings" ADD COLUMN IF NOT EXISTS "custom_targets" JSONB;
ALTER TABLE "daily_entries" ADD COLUMN IF NOT EXISTS "learning_log" JSONB;
