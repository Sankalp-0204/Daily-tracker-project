import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Profile, Routine, TodayRoutine, ApiResponse, Task, Habit, HabitCompletion, TodayHabit, JournalEntry, UserAchievement } from "@/types";
import type { GoalWithHabits } from "@/types/goals.types";

// ─── Type alias for the typed Supabase client ──────────────────────────────────
type TypedClient = SupabaseClient<Database>;

// ─── User / Profile ────────────────────────────────────────────────────────────

/**
 * Fetches the authenticated user's profile from the `profiles` table.
 */
export async function getUserProfile(
  supabase: TypedClient
): Promise<ApiResponse<Profile>> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { data: null, error: { message: "Not authenticated" } };
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error) return { data: null, error: { message: error.message, code: error.code } };
  return { data, error: null };
}

// ─── Goals ─────────────────────────────────────────────────────────────────────

export async function getUserGoals(
  supabase: TypedClient,
  userId: string
): Promise<ApiResponse<GoalWithHabits[]>> {
  const { data, error } = await supabase
    .from("goals")
    .select(`
      *,
      goal_habits (
        *,
        habit:habits (*)
      )
    `)
    .eq("user_id", userId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) return { data: null, error: { message: error.message, code: error.code } };
  return { data: data as unknown as GoalWithHabits[], error: null };
}

// ─── Achievements ──────────────────────────────────────────────────────────────

export async function getUserAchievements(
  supabase: TypedClient,
  userId: string
): Promise<ApiResponse<UserAchievement[]>> {
  const { data, error } = await supabase
    .from("user_achievements")
    .select("*")
    .eq("user_id", userId);

  if (error) return { data: null, error: { message: error.message, code: error.code } };
  return { data, error: null };
}

// ─── Routines ──────────────────────────────────────────────────────────────────

/**
 * Fetches all active routines for the authenticated user, ordered by sort_order.
 */
export async function getUserRoutines(
  supabase: TypedClient
): Promise<ApiResponse<Routine[]>> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { data: null, error: { message: "Not authenticated" } };

  const { data, error } = await supabase
    .from("routines")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) return { data: null, error: { message: error.message } };
  return { data: data ?? [], error: null };
}

// ─── Today's routines with task completion ─────────────────────────────────────

/**
 * Fetches today's active routines with their tasks and completion status.
 * Returns enriched TodayRoutine objects with per-task completed flags.
 */
export async function getTodayRoutines(
  supabase: TypedClient,
  userId?: string
): Promise<ApiResponse<TodayRoutine[]>> {
  let activeUserId = userId;

  if (!activeUserId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { data: null, error: { message: "Not authenticated" } };
    activeUserId = user.id;
  }

  const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

  // Fetch routines + tasks in one join
  const { data: routinesData, error: routinesError } = await supabase
    .from("routines")
    .select(`
      *,
      tasks (
        *,
        completions (id, date)
      )
    `)
    .eq("user_id", activeUserId)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (routinesError) {
    return { data: null, error: { message: routinesError.message } };
  }

  type RoutineJoin = Routine & {
    tasks: Array<Task & {
      completions: Array<{ id: string; date: string }>;
    }>;
  };

  // Shape into TodayRoutine enriched type
  const todayRoutines: TodayRoutine[] = ((routinesData as unknown as RoutineJoin[]) ?? []).map((routine) => {
    const tasks = (routine.tasks ?? []).map((task) => {
      const completions = task.completions ?? [];
      const completed = completions.some((c: { id: string; date: string }) => c.date === today);
      return { ...task, completed };
    });

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.completed).length;
    const completionRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const { tasks: _tasks, ...routineBase } = routine;
    void _tasks;

    return {
      ...routineBase,
      tasks,
      totalTasks,
      completedTasks,
      completionRate,
    } as TodayRoutine;
  });

  return { data: todayRoutines, error: null };
}

// ─── Dashboard stats ───────────────────────────────────────────────────────────

export interface DashboardStats {
  totalRoutines: number;
  totalTasks: number;
  todayCompletedTasks: number;
  todayTotalTasks: number;
  todayCompletionRate: number;
  currentStreak: number; // Placeholder — requires date-range query
}

/**
 * Derives high-level dashboard stats from the current day's routines.
 */
export function deriveDashboardStats(
  todayRoutines: TodayRoutine[]
): DashboardStats {
  const totalRoutines = todayRoutines.length;
  const todayTotalTasks = todayRoutines.reduce((sum, r) => sum + r.totalTasks, 0);
  const todayCompletedTasks = todayRoutines.reduce(
    (sum, r) => sum + r.completedTasks,
    0
  );
  const todayCompletionRate =
    todayTotalTasks > 0
      ? Math.round((todayCompletedTasks / todayTotalTasks) * 100)
      : 0;
  const totalTasks = todayRoutines.reduce((sum, r) => sum + r.tasks.length, 0);

  return {
    totalRoutines,
    totalTasks,
    todayCompletedTasks,
    todayTotalTasks,
    todayCompletionRate,
    currentStreak: 0, // Computed in Phase 3 analytics
  };
}

// ─── Habits ────────────────────────────────────────────────────────────────────

/**
 * Fetches all active, unarchived habits for the user.
 */
export async function getUserHabits(
  supabase: TypedClient,
  userId?: string
): Promise<ApiResponse<Habit[]>> {
  let activeUserId = userId;

  if (!activeUserId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { data: null, error: { message: "Not authenticated" } };
    activeUserId = user.id;
  }

  const { data, error } = await supabase
    .from("habits")
    .select("*")
    .eq("user_id", activeUserId)
    .eq("is_active", true)
    .eq("is_archived", false)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) return { data: null, error: { message: error.message } };
  return { data: data ?? [], error: null };
}

/**
 * Fetches archived habits for the user.
 */
export async function getArchivedHabits(
  supabase: TypedClient,
  userId?: string
): Promise<ApiResponse<Habit[]>> {
  let activeUserId = userId;

  if (!activeUserId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { data: null, error: { message: "Not authenticated" } };
    activeUserId = user.id;
  }

  const { data, error } = await supabase
    .from("habits")
    .select("*")
    .eq("user_id", activeUserId)
    .eq("is_archived", true)
    .order("updated_at", { ascending: false });

  if (error) return { data: null, error: { message: error.message } };
  return { data: data ?? [], error: null };
}

// ─── Today's Habits with Completion ──────────────────────────────────────────

/**
 * Fetches today's active habits with their completion status for the day.
 * Returns enriched TodayHabit objects.
 */
export async function getTodayHabits(
  supabase: TypedClient,
  userId?: string
): Promise<ApiResponse<TodayHabit[]>> {
  let activeUserId = userId;

  if (!activeUserId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { data: null, error: { message: "Not authenticated" } };
    activeUserId = user.id;
  }

  const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

  // Fetch habits + today's completion in one join
  // Note: Since we only want today's completion, we filter the join.
  // Supabase/PostgREST syntax for filtering joined tables: habit_completions(id, count, date, notes) ...eq(date)
  const { data: habitsData, error: habitsError } = await supabase
    .from("habits")
    .select(`
      *,
      habit_completions (
        *
      )
    `)
    .eq("user_id", activeUserId)
    .eq("is_active", true)
    .eq("is_archived", false)
    .eq("habit_completions.date", today)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (habitsError) {
    return { data: null, error: { message: habitsError.message } };
  }
  
  // Need to cast to handle the joined table
  type HabitJoin = Habit & {
    habit_completions: HabitCompletion[];
  };

  const todayHabits: TodayHabit[] = ((habitsData as unknown as HabitJoin[]) ?? []).map((habit) => {
    // Because of the .eq("habit_completions.date", today) filter, 
    // habit_completions will either be empty or have 1 record.
    const todayCompletion = habit.habit_completions && habit.habit_completions.length > 0 
      ? habit.habit_completions[0] 
      : null;
      
    const todayCount = todayCompletion ? todayCompletion.count : 0;
    const target = (habit.goal as unknown as { target?: number }).target || 1;
    const isCompleted = todayCount >= target;
    const completionRate = Math.min(100, Math.round((todayCount / target) * 100));

    // Remove the raw joined array from the result
    const { habit_completions: _raw, ...habitBase } = habit;

    return {
      ...habitBase,
      todayCompletion,
      todayCount,
      isCompleted,
      completionRate,
    } as TodayHabit;
  });

  return { data: todayHabits, error: null };
}

// ─── Dashboard Habit Stats ───────────────────────────────────────────────────

export interface DashboardHabitStats {
  totalActiveHabits: number;
  habitsCompletedToday: number;
  todayHabitCompletionRate: number;
}

export function deriveDashboardHabitStats(
  todayHabits: TodayHabit[]
): DashboardHabitStats {
  const totalActiveHabits = todayHabits.length;
  const habitsCompletedToday = todayHabits.filter((h) => h.isCompleted).length;
  const todayHabitCompletionRate =
    totalActiveHabits > 0
      ? Math.round((habitsCompletedToday / totalActiveHabits) * 100)
      : 0;

  return {
    totalActiveHabits,
    habitsCompletedToday,
    todayHabitCompletionRate,
  };
}

// ─── History & Calendar ────────────────────────────────────────────────────────

/**
 * Fetches ALL habits for the user (both active and archived) for historical calculations.
 */
export async function getAllUserHabits(
  supabase: TypedClient,
  userId?: string
): Promise<ApiResponse<Habit[]>> {
  let activeUserId = userId;

  if (!activeUserId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { data: null, error: { message: "Not authenticated" } };
    activeUserId = user.id;
  }

  const { data, error } = await supabase
    .from("habits")
    .select("*")
    .eq("user_id", activeUserId)
    .order("created_at", { ascending: true });

  if (error) return { data: null, error: { message: error.message } };
  return { data: data ?? [], error: null };
}

/**
 * Fetches habit completions for a specific date range.
 * startDate and endDate should be strings in YYYY-MM-DD format.
 */
export async function getHabitCompletionsByDateRange(
  supabase: TypedClient,
  startDate: string,
  endDate: string,
  userId?: string
): Promise<ApiResponse<HabitCompletion[]>> {
  let activeUserId = userId;

  if (!activeUserId) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { data: null, error: { message: "Not authenticated" } };
    activeUserId = user.id;
  }

  const { data, error } = await supabase
    .from("habit_completions")
    .select("*")
    .eq("user_id", activeUserId)
    .gte("date", startDate)
    .lte("date", endDate)
    .order("completed_at", { ascending: true });

  if (error) return { data: null, error: { message: error.message } };
  return { data: data ?? [], error: null };
}

// ─── Journal ───────────────────────────────────────────────────────────────────

/**
 * Fetches the journal entry for a specific date.
 */
export async function getJournalEntry(
  supabase: TypedClient,
  date: string, // YYYY-MM-DD
  userId?: string
): Promise<ApiResponse<JournalEntry | null>> {
  let activeUserId = userId;

  if (!activeUserId) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: { message: "Not authenticated" } };
    activeUserId = user.id;
  }

  const { data, error } = await supabase
    .from("journal_entries")
    .select("*")
    .eq("user_id", activeUserId)
    .eq("date", date)
    .maybeSingle();

  if (error) return { data: null, error: { message: error.message } };
  return { data: data ?? null, error: null };
}

/**
 * Fetches all journal entries for a date range (for calendar/history view).
 * Returns lightweight records (date + mood only) for efficiency.
 */
export async function getJournalByDateRange(
  supabase: TypedClient,
  startDate: string,
  endDate: string,
  userId?: string
): Promise<ApiResponse<Pick<JournalEntry, "date" | "mood" | "title">[]>> {
  let activeUserId = userId;

  if (!activeUserId) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: { message: "Not authenticated" } };
    activeUserId = user.id;
  }

  const { data, error } = await supabase
    .from("journal_entries")
    .select("date, mood, title")
    .eq("user_id", activeUserId)
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date", { ascending: false });

  if (error) return { data: null, error: { message: error.message } };
  return { data: data ?? [], error: null };
}

/**
 * Fetches recent journal entries for dashboard display.
 */
export async function getRecentJournalEntries(
  supabase: TypedClient,
  limit: number = 3,
  userId?: string
): Promise<ApiResponse<Pick<JournalEntry, "id" | "date" | "title" | "mood" | "created_at">[]>> {
  let activeUserId = userId;

  if (!activeUserId) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: { message: "Not authenticated" } };
    activeUserId = user.id;
  }

  const { data, error } = await supabase
    .from("journal_entries")
    .select("id, date, title, mood, created_at")
    .eq("user_id", activeUserId)
    .order("date", { ascending: false })
    .limit(limit);

  if (error) return { data: null, error: { message: error.message } };
  return { data: data ?? [], error: null };
}

// ─── Analytics ─────────────────────────────────────────────────────────────────

/**
 * Fetches all necessary data for the analytics dashboard concurrently.
 */
export async function getAllUserAnalyticsData(
  supabase: TypedClient,
  startDate: string,
  endDate: string,
  userId?: string
): Promise<ApiResponse<{
  habits: Habit[];
  completions: HabitCompletion[];
  journals: Pick<JournalEntry, "date" | "mood" | "energy_level" | "productivity_score">[];
}>> {
  let activeUserId = userId;

  if (!activeUserId) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { data: null, error: { message: "Not authenticated" } };
    activeUserId = user.id;
  }

  const [habitsRes, completionsRes, journalsRes] = await Promise.all([
    supabase
      .from("habits")
      .select("*")
      .eq("user_id", activeUserId)
      .order("sort_order", { ascending: true }),
    supabase
      .from("habit_completions")
      .select("*")
      .eq("user_id", activeUserId)
      .gte("date", startDate)
      .lte("date", endDate),
    supabase
      .from("journal_entries")
      .select("date, mood, energy_level, productivity_score")
      .eq("user_id", activeUserId)
      .gte("date", startDate)
      .lte("date", endDate)
  ]);

  if (habitsRes.error) return { data: null, error: { message: habitsRes.error.message } };
  if (completionsRes.error) return { data: null, error: { message: completionsRes.error.message } };
  if (journalsRes.error) return { data: null, error: { message: journalsRes.error.message } };

  return {
    data: {
      habits: habitsRes.data as Habit[],
      completions: completionsRes.data as HabitCompletion[],
      journals: journalsRes.data,
    },
    error: null,
  };
}

