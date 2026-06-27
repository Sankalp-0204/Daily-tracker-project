-- =============================================================================
-- RoutineFlow — Migration 001: Initial Schema
-- =============================================================================
-- Run this against your Supabase project using:
--   supabase db push
--   OR paste into the Supabase SQL Editor
-- =============================================================================

-- Enable UUID extension (already enabled on Supabase by default)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- PROFILES
-- Extends auth.users — one row per user, created via trigger on signup.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT,
  avatar_url  TEXT,
  timezone    TEXT        NOT NULL DEFAULT 'UTC',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.profiles IS
  'Public user profile data extending auth.users.';

-- =============================================================================
-- ROUTINES
-- A routine is a named, repeatable collection of tasks.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.routines (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT        NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  description TEXT        CHECK (char_length(description) <= 300),
  color       TEXT        NOT NULL DEFAULT '#6d28d9'
                          CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
  icon        TEXT        DEFAULT 'calendar',
  is_active   BOOLEAN     NOT NULL DEFAULT TRUE,
  sort_order  INTEGER     NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.routines IS
  'User-defined routines, each containing an ordered list of tasks.';

CREATE INDEX IF NOT EXISTS routines_user_id_idx
  ON public.routines (user_id);
CREATE INDEX IF NOT EXISTS routines_user_active_idx
  ON public.routines (user_id, is_active);

-- =============================================================================
-- TASKS
-- An individual step within a routine.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.tasks (
  id                 UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  routine_id         UUID        NOT NULL REFERENCES public.routines(id) ON DELETE CASCADE,
  user_id            UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title              TEXT        NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  notes              TEXT        CHECK (char_length(notes) <= 500),
  duration_minutes   INTEGER     CHECK (duration_minutes BETWEEN 1 AND 480),
  scheduled_time     TIME,       -- HH:MM local time (display only)
  sort_order         INTEGER     NOT NULL DEFAULT 0,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.tasks IS
  'Individual tasks within a routine, ordered by sort_order.';

CREATE INDEX IF NOT EXISTS tasks_routine_id_idx
  ON public.tasks (routine_id);
CREATE INDEX IF NOT EXISTS tasks_user_id_idx
  ON public.tasks (user_id);

-- =============================================================================
-- COMPLETIONS
-- Records a single task completion for a specific calendar date.
-- Unique per (task, date) — prevents double-counting.
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.completions (
  id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id      UUID        NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  user_id      UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date         DATE        NOT NULL DEFAULT CURRENT_DATE,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT completions_task_date_unique UNIQUE (task_id, date)
);

COMMENT ON TABLE public.completions IS
  'Records each task completion keyed by date; unique per task per day.';

CREATE INDEX IF NOT EXISTS completions_user_date_idx
  ON public.completions (user_id, date);
CREATE INDEX IF NOT EXISTS completions_task_id_idx
  ON public.completions (task_id);

-- =============================================================================
-- TRIGGER: auto-create profile on new user signup
-- =============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================================================
-- TRIGGER: auto-update updated_at timestamps
-- =============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_routines_updated_at
  BEFORE UPDATE ON public.routines
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_tasks_updated_at
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
