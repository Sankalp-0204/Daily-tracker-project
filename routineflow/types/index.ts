/**
 * Central type exports for the RoutineFlow application.
 * Import types from here rather than directly from individual files.
 *
 * @example
 *   import type { ApiResponse, Database } from "@/types";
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
  // Enriched types
  RoutineWithTasks,
  TaskWithCompletions,
  TodayRoutine,
} from "./database.types";

export type {
  // API
  ApiResponse,
  ApiSuccess,
  ApiError,
  PaginatedResponse,
  PaginationMeta,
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
