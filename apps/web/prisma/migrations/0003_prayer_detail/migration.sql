-- Prayer detail: jamaat (congregation) flag + optional missed/qaza reason.
-- Additive and nullable — existing prayer logs are untouched.
ALTER TABLE prayer_logs ADD COLUMN IF NOT EXISTS jamaat BOOLEAN;
ALTER TABLE prayer_logs ADD COLUMN IF NOT EXISTS reason TEXT;
