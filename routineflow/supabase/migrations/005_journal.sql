-- =============================================================================
-- RoutineFlow — Migration 005: Journal & Daily Reflection
-- =============================================================================
-- Run this against your Supabase project:
--   supabase db push
--   OR paste into the Supabase SQL Editor
--
-- Design notes:
--   • One entry per user per date (unique constraint on user_id + date).
--   • mood, energy_level, productivity_score are nullable — partial entries OK.
--   • metadata JSONB reserved for future: photos, voice_notes, ai_summary, tags.
--   • All text fields are length-constrained to prevent abuse.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.journal_entries (
  id                 UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id            UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- One entry per calendar day (stored as DATE, user-local intent)
  date               DATE        NOT NULL DEFAULT CURRENT_DATE,

  -- Primary content
  title              TEXT        CHECK (char_length(title) <= 200),
  content            TEXT        CHECK (char_length(content) <= 10000),

  -- Mood: stored as a short string key e.g. "amazing", "happy", "calm", etc.
  mood               TEXT        CHECK (mood IN (
                                   'amazing', 'happy', 'calm', 'neutral',
                                   'sad', 'stressed', 'exhausted'
                                 )),

  -- Numeric wellness scores
  energy_level       SMALLINT    CHECK (energy_level BETWEEN 1 AND 5),
  productivity_score SMALLINT    CHECK (productivity_score BETWEEN 1 AND 10),

  -- Reflection prompts (short text fields)
  gratitude          TEXT        CHECK (char_length(gratitude) <= 2000),
  wins               TEXT        CHECK (char_length(wins) <= 2000),
  challenges         TEXT        CHECK (char_length(challenges) <= 2000),
  tomorrow_focus     TEXT        CHECK (char_length(tomorrow_focus) <= 2000),

  -- Future-proof JSONB: photos, attachments, ai_summary, voice_notes, tags
  metadata           JSONB       NOT NULL DEFAULT '{}',

  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Enforce one entry per user per date
  CONSTRAINT journal_entries_user_date_unique UNIQUE (user_id, date)
);

COMMENT ON TABLE public.journal_entries IS
  'Daily journal/reflection entries. One per user per date. metadata JSONB supports future expansion (photos, ai_summary, tags, voice_notes).';

COMMENT ON COLUMN public.journal_entries.mood IS
  'Predefined mood key: amazing | happy | calm | neutral | sad | stressed | exhausted';

COMMENT ON COLUMN public.journal_entries.metadata IS
  'Reserved for future features: { photos: [], tags: [], ai_summary: "", voice_note_url: "" }';

-- Indexes
CREATE INDEX IF NOT EXISTS journal_entries_user_id_idx
  ON public.journal_entries (user_id);

CREATE INDEX IF NOT EXISTS journal_entries_user_date_idx
  ON public.journal_entries (user_id, date DESC);

-- GIN index on metadata for future tag/full-text queries
CREATE INDEX IF NOT EXISTS journal_entries_metadata_gin_idx
  ON public.journal_entries USING GIN (metadata);

-- Auto-update updated_at (reuses the trigger function from migration 001)
CREATE TRIGGER set_journal_entries_updated_at
  BEFORE UPDATE ON public.journal_entries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- RLS POLICIES
-- =============================================================================
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "journal_entries: users can read own rows"
  ON public.journal_entries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "journal_entries: users can insert own rows"
  ON public.journal_entries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "journal_entries: users can update own rows"
  ON public.journal_entries FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "journal_entries: users can delete own rows"
  ON public.journal_entries FOR DELETE
  USING (auth.uid() = user_id);
