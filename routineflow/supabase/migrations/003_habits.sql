-- =============================================================================
-- RoutineFlow — Migration 003: Habits & Habit Completions
-- =============================================================================
-- Run this against your Supabase project:
--   supabase db push
--   OR paste into the Supabase SQL Editor
--
-- Design notes:
--   • goal is stored as JSONB to support future extensibility (recurring habits,
--     weekly/monthly goals, custom units, achievements, analytics).
--   • habit_completions.count tracks progress against goal.target.
--   • Reminder time is stored but notification delivery is deferred to a future phase.
-- =============================================================================

-- =============================================================================
-- HABITS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.habits (
  id             UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id        UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title          TEXT        NOT NULL CHECK (char_length(title) BETWEEN 1 AND 100),
  description    TEXT        CHECK (char_length(description) <= 500),
  icon           TEXT        NOT NULL DEFAULT 'star',
  color          TEXT        NOT NULL DEFAULT '#6d28d9'
                             CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
  category       TEXT        NOT NULL DEFAULT 'personal',
  priority       TEXT        NOT NULL DEFAULT 'medium'
                             CHECK (priority IN ('low', 'medium', 'high')),

  -- Structured goal object (JSONB for extensibility).
  -- Required shape: { target: int, unit: string, type: "binary"|"count"|"duration" }
  -- Future extensions: { frequency?, days?, streak_target?, … }
  goal           JSONB       NOT NULL
                             DEFAULT '{"target":1,"unit":"session","type":"binary"}'
                             CHECK (
                               (goal->>'target')::numeric > 0 AND
                               char_length(goal->>'unit') BETWEEN 1 AND 30 AND
                               (goal->>'type') IN ('binary', 'count', 'duration')
                             ),

  -- Display-only reminder; notification delivery is a future phase.
  reminder_time  TIME,

  is_active      BOOLEAN     NOT NULL DEFAULT TRUE,
  is_archived    BOOLEAN     NOT NULL DEFAULT FALSE,
  sort_order     INTEGER     NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.habits IS
  'User-defined habits with structured goals and optional reminders. Intentionally separate from the routines/tasks system.';

COMMENT ON COLUMN public.habits.goal IS
  'Structured goal: { target: number, unit: string, type: "binary"|"count"|"duration" }. Stored as JSONB for future extensibility.';

COMMENT ON COLUMN public.habits.reminder_time IS
  'Local display time for the reminder. No push notification logic yet — reserved for a future phase.';

CREATE INDEX IF NOT EXISTS habits_user_id_idx
  ON public.habits (user_id);
CREATE INDEX IF NOT EXISTS habits_user_active_idx
  ON public.habits (user_id, is_active, is_archived);

-- =============================================================================
-- HABIT COMPLETIONS
-- Records daily progress toward the habit goal.
-- count tracks progress (e.g., 6 glasses logged toward a target of 8).
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.habit_completions (
  id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  habit_id     UUID        NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  user_id      UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date         DATE        NOT NULL DEFAULT CURRENT_DATE,
  count        INTEGER     NOT NULL DEFAULT 1 CHECK (count >= 1),
  notes        TEXT        CHECK (char_length(notes) <= 500),
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- One record per habit per day; count tracks cumulative progress.
  CONSTRAINT habit_completions_habit_date_unique UNIQUE (habit_id, date)
);

COMMENT ON TABLE public.habit_completions IS
  'Daily habit completion records. count reflects progress toward habit.goal.target.';

CREATE INDEX IF NOT EXISTS habit_completions_user_date_idx
  ON public.habit_completions (user_id, date);
CREATE INDEX IF NOT EXISTS habit_completions_habit_id_idx
  ON public.habit_completions (habit_id);

-- =============================================================================
-- TRIGGER: auto-update updated_at for habits
-- Reuses the set_updated_at() function created in migration 001.
-- =============================================================================
CREATE TRIGGER set_habits_updated_at
  BEFORE UPDATE ON public.habits
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- RLS POLICIES — habits
-- =============================================================================
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "habits: users can read own rows"
  ON public.habits FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "habits: users can insert own rows"
  ON public.habits FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "habits: users can update own rows"
  ON public.habits FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "habits: users can delete own rows"
  ON public.habits FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================================================
-- RLS POLICIES — habit_completions
-- =============================================================================
ALTER TABLE public.habit_completions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "habit_completions: users can read own rows"
  ON public.habit_completions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "habit_completions: users can insert own rows"
  ON public.habit_completions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "habit_completions: users can update own rows"
  ON public.habit_completions FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "habit_completions: users can delete own rows"
  ON public.habit_completions FOR DELETE
  USING (auth.uid() = user_id);
