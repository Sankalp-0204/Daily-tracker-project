-- =============================================================================
-- RoutineFlow — Migration 002: Row Level Security Policies
-- =============================================================================
-- IMPORTANT: Run this AFTER 001_initial_schema.sql
-- =============================================================================

-- =============================================================================
-- Enable RLS on all tables
-- =============================================================================
ALTER TABLE public.profiles    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routines    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.completions ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- PROFILES policies
-- Users can read and update their own profile.
-- Profile is created automatically by the trigger — no INSERT policy needed.
-- =============================================================================
CREATE POLICY "profiles: select own"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "profiles: update own"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- =============================================================================
-- ROUTINES policies
-- Users can fully manage their own routines.
-- =============================================================================
CREATE POLICY "routines: select own"
  ON public.routines
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "routines: insert own"
  ON public.routines
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "routines: update own"
  ON public.routines
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "routines: delete own"
  ON public.routines
  FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================================================
-- TASKS policies
-- Users can manage tasks that belong to their own routines.
-- Note: user_id is denormalized on tasks for fast RLS evaluation.
-- =============================================================================
CREATE POLICY "tasks: select own"
  ON public.tasks
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "tasks: insert own"
  ON public.tasks
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.routines r
      WHERE r.id = routine_id
        AND r.user_id = auth.uid()
    )
  );

CREATE POLICY "tasks: update own"
  ON public.tasks
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "tasks: delete own"
  ON public.tasks
  FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================================================
-- COMPLETIONS policies
-- Users can manage their own completion records.
-- =============================================================================
CREATE POLICY "completions: select own"
  ON public.completions
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "completions: insert own"
  ON public.completions
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.tasks t
      WHERE t.id = task_id
        AND t.user_id = auth.uid()
    )
  );

CREATE POLICY "completions: delete own"
  ON public.completions
  FOR DELETE
  USING (auth.uid() = user_id);

-- =============================================================================
-- Grant usage on schema to authenticated & anon roles (Supabase defaults)
-- =============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
  ON public.profiles, public.routines, public.tasks, public.completions
  TO authenticated;

GRANT SELECT
  ON public.profiles
  TO anon;
