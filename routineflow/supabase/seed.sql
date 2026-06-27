-- =============================================================================
-- RoutineFlow — seed.sql
-- Development seed data — run ONLY in a local or staging environment.
-- =============================================================================
-- Requires: a user to already exist in auth.users.
-- Replace <YOUR_USER_UUID> with your actual Supabase user UUID.
-- =============================================================================

DO $$
DECLARE
  v_user_id   UUID := '<YOUR_USER_UUID>';   -- ← replace this
  v_routine1  UUID := uuid_generate_v4();
  v_routine2  UUID := uuid_generate_v4();
  v_task1     UUID := uuid_generate_v4();
  v_task2     UUID := uuid_generate_v4();
  v_task3     UUID := uuid_generate_v4();
  v_task4     UUID := uuid_generate_v4();
BEGIN

  -- Upsert profile
  INSERT INTO public.profiles (id, full_name)
  VALUES (v_user_id, 'Dev User')
  ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name;

  -- Routine 1: Morning Routine
  INSERT INTO public.routines
    (id, user_id, name, description, color, icon, sort_order)
  VALUES
    (v_routine1, v_user_id, 'Morning Routine',
     'Start the day with intention.', '#7c3aed', 'sunrise', 0);

  -- Routine 2: Evening Wind Down
  INSERT INTO public.routines
    (id, user_id, name, description, color, icon, sort_order)
  VALUES
    (v_routine2, v_user_id, 'Evening Wind Down',
     'Prepare for restful sleep.', '#0891b2', 'moon', 1);

  -- Tasks for Morning Routine
  INSERT INTO public.tasks
    (id, routine_id, user_id, title, duration_minutes, scheduled_time, sort_order)
  VALUES
    (v_task1, v_routine1, v_user_id, 'Drink a glass of water', 2, '07:00', 0),
    (v_task2, v_routine1, v_user_id, 'Morning meditation', 10, '07:05', 1),
    (v_task3, v_routine1, v_user_id, 'Light stretching', 15, '07:15', 2);

  -- Tasks for Evening Routine
  INSERT INTO public.tasks
    (id, routine_id, user_id, title, duration_minutes, scheduled_time, sort_order)
  VALUES
    (v_task4, v_routine2, v_user_id, 'Journal — 3 things I''m grateful for', 10, '21:00', 0);

  -- Sample completions for today
  INSERT INTO public.completions (task_id, user_id, date)
  VALUES
    (v_task1, v_user_id, CURRENT_DATE),
    (v_task2, v_user_id, CURRENT_DATE)
  ON CONFLICT (task_id, date) DO NOTHING;

END $$;
