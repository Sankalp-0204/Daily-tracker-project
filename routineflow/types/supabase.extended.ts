import type { Database as GeneratedDatabase, Json, HabitGoal, HabitGoalType } from "./database.types";

export type goal_period = "daily" | "weekly" | "monthly" | "yearly";
export type goal_track_type = "binary" | "count" | "duration" | "percentage" | "custom";
export type JournalMood =
  | "amazing"
  | "happy"
  | "calm"
  | "neutral"
  | "sad"
  | "stressed"
  | "exhausted";

export type CustomTables = {
  journal_entries: {
    Row: {
      id: string;
      user_id: string;
      date: string;
      title: string | null;
      content: string | null;
      mood: JournalMood | null;
      energy_level: number | null;
      productivity_score: number | null;
      gratitude: string | null;
      wins: string | null;
      challenges: string | null;
      tomorrow_focus: string | null;
      metadata: Json;
      created_at: string;
      updated_at: string;
    };
    Insert: {
      id?: string;
      user_id: string;
      date?: string;
      title?: string | null;
      content?: string | null;
      mood?: JournalMood | null;
      energy_level?: number | null;
      productivity_score?: number | null;
      gratitude?: string | null;
      wins?: string | null;
      challenges?: string | null;
      tomorrow_focus?: string | null;
      metadata?: Json;
      created_at?: string;
      updated_at?: string;
    };
    Update: {
      id?: string;
      user_id?: string;
      date?: string;
      title?: string | null;
      content?: string | null;
      mood?: JournalMood | null;
      energy_level?: number | null;
      productivity_score?: number | null;
      gratitude?: string | null;
      wins?: string | null;
      challenges?: string | null;
      tomorrow_focus?: string | null;
      metadata?: Json;
      created_at?: string;
      updated_at?: string;
    };
  };
  goals: {
    Row: {
      id: string;
      user_id: string;
      title: string;
      description: string | null;
      period: goal_period;
      goal_type: goal_track_type;
      target_value: number;
      due_date: string | null;
      status: string;
      priority: string;
      color: string;
      icon: string;
      metadata: Json;
      created_at: string;
      updated_at: string;
      archived_at: string | null;
      deleted_at: string | null;
    };
    Insert: {
      id?: string;
      user_id: string;
      title: string;
      description?: string | null;
      period?: goal_period;
      goal_type?: goal_track_type;
      target_value: number;
      due_date?: string | null;
      status?: string;
      priority?: string;
      color?: string;
      icon?: string;
      metadata?: Json;
      created_at?: string;
      updated_at?: string;
      archived_at?: string | null;
      deleted_at?: string | null;
    };
    Update: {
      id?: string;
      user_id?: string;
      title?: string;
      description?: string | null;
      period?: goal_period;
      goal_type?: goal_track_type;
      target_value?: number;
      due_date?: string | null;
      status?: string;
      priority?: string;
      color?: string;
      icon?: string;
      metadata?: Json;
      created_at?: string;
      updated_at?: string;
      archived_at?: string | null;
      deleted_at?: string | null;
    };
  };
  goal_habits: {
    Row: {
      goal_id: string;
      habit_id: string;
      created_at: string;
    };
    Insert: {
      goal_id: string;
      habit_id: string;
      created_at?: string;
    };
    Update: {
      goal_id?: string;
      habit_id?: string;
      created_at?: string;
    };
  };
  user_achievements: {
    Row: {
      id: string;
      user_id: string;
      achievement_id: string;
      unlocked_at: string;
      metadata: Json;
    };
    Insert: {
      id?: string;
      user_id: string;
      achievement_id: string;
      unlocked_at?: string;
      metadata?: Json;
    };
    Update: {
      id?: string;
      user_id?: string;
      achievement_id?: string;
      unlocked_at?: string;
      metadata?: Json;
    };
  };
};

type Relationship = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

type FixRelationships<T> = {
  [K in keyof T]: T[K] & { Relationships: Relationship[] };
};

export interface Database {
  public: {
    Tables: FixRelationships<GeneratedDatabase["public"]["Tables"] & CustomTables>;
    Views: GeneratedDatabase["public"]["Views"];
    Functions: GeneratedDatabase["public"]["Functions"];
    Enums: GeneratedDatabase["public"]["Enums"];
    CompositeTypes: GeneratedDatabase["public"]["CompositeTypes"];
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
export type JournalEntry = Tables<"journal_entries">;
export type Goal = Tables<"goals">;
export type GoalHabit = Tables<"goal_habits">;
export type UserAchievement = Tables<"user_achievements">;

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
