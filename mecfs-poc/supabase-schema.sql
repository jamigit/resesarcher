-- Run this in Supabase: Dashboard → SQL Editor → New query

-- Papers table
-- Stores the raw paper metadata from PubMed
CREATE TABLE papers (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pubmed_id        TEXT UNIQUE NOT NULL,
  title            TEXT NOT NULL,
  abstract         TEXT,
  authors          TEXT[],
  journal          TEXT,
  publication_date DATE,
  url              TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- Summaries table
-- Stores the AI-generated summaries, linked to papers
-- llm_provider + llm_model let us track which AI generated each summary
-- (useful when we add provider fallback in Phase 2)
CREATE TABLE summaries (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paper_id     UUID NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
  summary      TEXT NOT NULL,
  key_findings TEXT[],
  llm_provider TEXT,
  llm_model    TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (paper_id)  -- One summary per paper
);

-- Verify tables exist
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';

-- Quick validation query (run after processing papers)
SELECT
  p.title,
  p.publication_date,
  s.summary,
  s.key_findings,
  s.llm_model
FROM papers p
LEFT JOIN summaries s ON s.paper_id = p.id
ORDER BY p.created_at DESC
LIMIT 10;
