/**
 * Supabase Database types for RoutineFlow.
 *
 * Reflects the schema from:
 *   supabase/migrations/001_initial_schema.sql
 *   supabase/migrations/003_habits.sql
 *
 * To regenerate after connecting to Supabase:
 *   npx supabase gen types typescript --project-id <your-project-id> \
 *     --schema public > types/database.types.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

// ─── Habit Goal Model ──────────────────────────────────────────────────────────
// Stored as JSONB in habits.goal. The type discriminant enables type-safe
// rendering and future extensibility (recurring, weekly/monthly goals, etc.).

export type HabitGoalType = "binary" | "count" | "duration";

export interface HabitGoal {
  /** The numeric target to reach for the habit to be considered complete. */
  target: number;
  /** The unit label (e.g., "sessions", "glasses", "pages", "hours", "minutes"). */
  unit: string;
  /**
   * Controls the completion UX and display:
   *  - binary:   single checkbox (done / not done); target is always 1.
   *  - count:    increment counter toward target (e.g., 3/8 glasses).
   *  - duration: increment counter in time units (e.g., 1/2 hours).
   */
  type: HabitGoalType;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          timezone: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          timezone?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          timezone?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      routines: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          color: string;
          icon: string | null;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string | null;
          color?: string;
          icon?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          description?: string | null;
          color?: string;
          icon?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      tasks: {
        Row: {
          id: string;
          routine_id: string;
          user_id: string;
          title: string;
          notes: string | null;
          duration_minutes: number | null;
          scheduled_time: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          routine_id: string;
          user_id: string;
          title: string;
          notes?: string | null;
          duration_minutes?: number | null;
          scheduled_time?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          routine_id?: string;
          user_id?: string;
          title?: string;
          notes?: string | null;
          duration_minutes?: number | null;
          scheduled_time?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      completions: {
        Row: {
          id: string;
          task_id: string;
          user_id: string;
          date: string;
          completed_at: string;
        };
        Insert: {
          id?: string;
          task_id: string;
          user_id: string;
          date?: string;
          completed_at?: string;
        };
        Update: {
          id?: string;
          task_id?: string;
          user_id?: string;
          date?: string;
          completed_at?: string;
        };
      };
      habits: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          icon: string;
          color: string;
          category: string;
          priority: "low" | "medium" | "high";
          /** Structured goal stored as JSONB. See HabitGoal interface. */
          goal: HabitGoal;
          /** HH:MM local time (display only; notification delivery deferred). */
          reminder_time: string | null;
          is_active: boolean;
          is_archived: boolean;
          archived_at: string | null;
          deleted_at: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          icon?: string;
          color?: string;
          category?: string;
          priority?: "low" | "medium" | "high";
          goal?: HabitGoal;
          reminder_time?: string | null;
          is_active?: boolean;
          is_archived?: boolean;
          archived_at?: string | null;
          deleted_at?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          icon?: string;
          color?: string;
          category?: string;
          priority?: "low" | "medium" | "high";
          goal?: HabitGoal;
          reminder_time?: string | null;
          is_active?: boolean;
          is_archived?: boolean;
          archived_at?: string | null;
          deleted_at?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      habit_completions: {
        Row: {
          id: string;
          habit_id: string;
          user_id: string;
          /** YYYY-MM-DD string. */
          date: string;
          /** Current progress count toward habit.goal.target. */
          count: number;
          notes: string | null;
          completed_at: string;
        };
        Insert: {
          id?: string;
          habit_id: string;
          user_id: string;
          date?: string;
          count?: number;
          notes?: string | null;
          completed_at?: string;
        };
        Update: {
          id?: string;
          habit_id?: string;
          user_id?: string;
          date?: string;
          count?: number;
          notes?: string | null;
          completed_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

// ─── Convenience type helpers ──────────────────────────────────────────────────

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];

export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];

export type Enums<T extends keyof Database["public"]["Enums"]> =
  Database["public"]["Enums"][T];

// ─── Row type aliases ──────────────────────────────────────────────────────────

export type Profile = Tables<"profiles">;
export type Routine = Tables<"routines">;
export type Task = Tables<"tasks">;
export type Completion = Tables<"completions">;
export type Habit = Tables<"habits">;
export type HabitCompletion = Tables<"habit_completions">;

// ─── Enriched types (joined queries) ──────────────────────────────────────────

export type RoutineWithTasks = Routine & {
  tasks: Task[];
};

export type TaskWithCompletions = Task & {
  completions: Completion[];
};

export type TodayRoutine = Routine & {
  tasks: Array<Task & { completed: boolean }>;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
};

/**
 * A habit enriched with today's completion data for dashboard display.
 * Computed server-side in getTodayHabits().
 */
export type TodayHabit = Habit & {
  /** The completion record for today, or null if not yet started. */
  todayCompletion: HabitCompletion | null;
  /** Current count for today (0 if not started). */
  todayCount: number;
  /** Whether the daily goal has been met (todayCount >= goal.target). */
  isCompleted: boolean;
  /** Completion percentage clamped to 0–100. */
  completionRate: number;
};
