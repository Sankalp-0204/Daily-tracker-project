import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Profile, Routine, TodayRoutine, ApiResponse, Task } from "@/types";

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
