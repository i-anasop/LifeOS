-- Profile fields: display name + emoji avatar (docs/UI_DESIGN_SYSTEM.md Profile)
ALTER TABLE users ADD COLUMN IF NOT EXISTS display_name TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar TEXT;
