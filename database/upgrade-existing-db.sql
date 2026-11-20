-- PMD - CDD Document Manager: safe upgrade for an existing Railway database.
-- Run once in Railway's PostgreSQL SQL console, or run `npm run db:init`
-- from this project with your production DATABASE_URL configured.
-- These statements do not delete or overwrite any existing request records.
BEGIN;
ALTER TABLE requests ADD COLUMN IF NOT EXISTS course_link TEXT;
ALTER TABLE requests ADD COLUMN IF NOT EXISTS unit_number TEXT;
ALTER TABLE requests ADD COLUMN IF NOT EXISTS special_notes TEXT;
ALTER TABLE requests ADD COLUMN IF NOT EXISTS tracker_synced_at TIMESTAMPTZ;
ALTER TABLE requests ADD COLUMN IF NOT EXISTS slc_type TEXT CHECK (slc_type IN ('NEW_SLC', 'OLD_SLC', 'BOTH'));
COMMIT;
