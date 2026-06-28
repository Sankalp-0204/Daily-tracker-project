/**
 * Central type exports for the RoutineFlow application.
 * Import types from here rather than directly from individual files.
 *
 * @example
 *   import type { ApiResponse, Database, TodayHabit } from "@/types";
 */

export type {
  // Database
  Json,
} from "./database.types";

export type {
  // Database
  Database,
  Tables,
  TablesInsert,
  TablesUpdate,
  goal_period,
  goal_track_type,
  Enums,
} from "./supabase.extended";

export type {
  // Row aliases
  Profile,
  Routine,
  Task,
  Completion,
  Habit,
  HabitCompletion,
  JournalEntry,
  Goal,
  GoalHabit,
  UserAchievement,
  // Enriched types
  RoutineWithTasks,
  TaskWithCompletions,
  TodayRoutine,
  TodayHabit,
  // Habit goal model
  JournalMood,
} from "./supabase.extended";

export type {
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

export type {
  OverviewStats,
  HabitPerformance,
  HabitAnalytics,
  TimeSeriesDataPoint,
  JournalAnalytics,
  AnalyticsData,
} from "./analytics.types";

export type {
  GoalWithHabits,
  GoalProgress,
  GoalWithProgress,
  StreakData,
} from "./goals.types";

export type {
  AchievementCategory,
  AchievementContext,
  AchievementDefinition,
  UnlockedAchievement,
} from "./achievements.types";
