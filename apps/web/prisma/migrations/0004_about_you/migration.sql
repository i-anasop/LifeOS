-- "About you" — a user-authored note the AI uses to know them. Encrypted at
-- rest. Additive and nullable; existing rows untouched.
ALTER TABLE users ADD COLUMN IF NOT EXISTS about_encrypted BYTEA;
