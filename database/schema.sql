CREATE TABLE IF NOT EXISTS requests (
  id UUID PRIMARY KEY,
  qualification TEXT NOT NULL,
  course_link TEXT,
  unit_number TEXT,
  unit_title TEXT NOT NULL,
  source_link TEXT NOT NULL,
  expected_date DATE NOT NULL,
  priority TEXT NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('NORMAL', 'URGENT')),
  slc_type TEXT CHECK (slc_type IN ('NEW_SLC', 'OLD_SLC', 'BOTH')),
  pmd_owner TEXT NOT NULL,
  assigned_to TEXT,
  status TEXT NOT NULL DEFAULT 'RECEIVED' CHECK (status IN ('RECEIVED', 'FORMATTING', 'QA_REVIEW', 'COMPLETED')),
  issue_flag TEXT NOT NULL DEFAULT 'NONE' CHECK (issue_flag IN ('NONE', 'BLOCKED', 'RETURNED_TO_PMD')),
  formatted_link TEXT,
  internal_notes TEXT,
  special_notes TEXT,
  tracker_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Safe, repeatable upgrade for databases created with the original v2 schema.
-- Existing request records are preserved.
ALTER TABLE requests ADD COLUMN IF NOT EXISTS course_link TEXT;
ALTER TABLE requests ADD COLUMN IF NOT EXISTS unit_number TEXT;
ALTER TABLE requests ADD COLUMN IF NOT EXISTS special_notes TEXT;
ALTER TABLE requests ADD COLUMN IF NOT EXISTS tracker_synced_at TIMESTAMPTZ;
-- SLC version selected by PMD (New SLC Portal / Old SLC Portal / Both). NULL only for requests created before this field existed.
ALTER TABLE requests ADD COLUMN IF NOT EXISTS slc_type TEXT CHECK (slc_type IN ('NEW_SLC', 'OLD_SLC', 'BOTH'));

CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY,
  request_id UUID NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL CHECK (author_role IN ('PMD', 'CDD')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS activity_log (
  id UUID PRIMARY KEY,
  request_id UUID NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL CHECK (actor_role IN ('PMD', 'CDD')),
  action TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status);
CREATE INDEX IF NOT EXISTS idx_requests_expected_date ON requests(expected_date);
CREATE INDEX IF NOT EXISTS idx_requests_assigned_to ON requests(assigned_to);
CREATE INDEX IF NOT EXISTS idx_requests_pmd_owner ON requests(pmd_owner);
CREATE INDEX IF NOT EXISTS idx_requests_updated_at ON requests(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_request_id ON comments(request_id);
CREATE INDEX IF NOT EXISTS idx_activity_request_id ON activity_log(request_id);
