/**
 * Supabase Database types for RoutineFlow.
 *
 * These types reflect the schema defined in:
 *   supabase/migrations/001_initial_schema.sql
 *
 * To regenerate after connecting your Supabase project, run:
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
