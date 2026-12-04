-- Safar — additive only.
-- Adds nullable columns and new tables. Does not UPDATE, DELETE, TRUNCATE,
-- DROP, or rewrite any existing row. Existing accounts, entries, passkeys,
-- and settings stay exactly as they are. Null diary_sections means "show
-- every section", so current diaries do not shrink.

ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "last_login_at" TIMESTAMPTZ;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "last_country" TEXT;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "last_city" TEXT;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "last_region" TEXT;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "signup_country" TEXT;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "signup_city" TEXT;

ALTER TABLE "user_settings" ADD COLUMN IF NOT EXISTS "carbs_target" INTEGER;
ALTER TABLE "user_settings" ADD COLUMN IF NOT EXISTS "fats_target" INTEGER;
ALTER TABLE "user_settings" ADD COLUMN IF NOT EXISTS "water_target_ml" INTEGER;
ALTER TABLE "user_settings" ADD COLUMN IF NOT EXISTS "diary_sections" JSONB;

CREATE TABLE IF NOT EXISTS "feedback" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "message" TEXT NOT NULL,
  "page" TEXT,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "feedback_created_at_idx" ON "feedback" ("created_at");

CREATE TABLE IF NOT EXISTS "announcements" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "title" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  "created_by" UUID REFERENCES "users"("id") ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS "announcements_created_at_idx" ON "announcements" ("created_at");

CREATE TABLE IF NOT EXISTS "announcement_audiences" (
  "announcement_id" UUID NOT NULL REFERENCES "announcements"("id") ON DELETE CASCADE,
  "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  PRIMARY KEY ("announcement_id", "user_id")
);

CREATE TABLE IF NOT EXISTS "announcement_dismissals" (
  "announcement_id" UUID NOT NULL REFERENCES "announcements"("id") ON DELETE CASCADE,
  "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "dismissed_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY ("announcement_id", "user_id")
);
