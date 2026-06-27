-- =============================================================================
-- RoutineFlow — Migration 004: Habit History Architecture
-- =============================================================================
-- Run this against your Supabase project:
--   supabase db push
--   OR paste into the Supabase SQL Editor
-- =============================================================================

-- Add historical lifecycle timestamps to habits table
ALTER TABLE public.habits 
ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

COMMENT ON COLUMN public.habits.archived_at IS 'When the habit was archived. Null if active. Used to calculate historical expectations.';
COMMENT ON COLUMN public.habits.deleted_at IS 'When the habit was soft-deleted. Null if active. For future support.';

-- Update existing archived habits to have a fallback archived_at timestamp
UPDATE public.habits 
SET archived_at = updated_at
WHERE is_archived = true AND archived_at IS NULL;
