/**
 * Central type exports for the RoutineFlow application.
 * Import types from here rather than directly from individual files.
 *
 * @example
 *   import type { ApiResponse, Database, TodayHabit } from "@/types";
 */

export type {
  // Database
  Database,
  Json,
  Tables,
  TablesInsert,
  TablesUpdate,
  Enums,
  // Row aliases
  Profile,
  Routine,
  Task,
  Completion,
  Habit,
  HabitCompletion,
  // Enriched types
  RoutineWithTasks,
  TaskWithCompletions,
  TodayRoutine,
  TodayHabit,
  // Habit goal model
  HabitGoal,
  HabitGoalType,
} from "./database.types";

export type {
  // API
  ApiResponse,
  ApiSuccess,
  ApiError,
  PaginatedResponse,
  PaginationMeta,
  // History & Calendar
  HistoryDayStats,
  TimelineEvent,
  // Shared entities
  ID,
  Timestamp,
  BaseEntity,
  SortOrder,
  SortParams,
  FilterParams,
  // UI State
  LoadingState,
  Theme,
} from "./api.types";
