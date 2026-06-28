import type { JournalMood } from "./supabase.extended";

// ─── Generic API Response Wrappers ────────────────────────────────────────────

export interface ApiSuccess<T> {
  data: T;
  error: null;
}

export interface ApiError {
  data: null;
  error: {
    message: string;
    code?: string;
    status?: number;
  };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ─── Pagination ────────────────────────────────────────────────────────────────

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

// ─── Common Shared Types ───────────────────────────────────────────────────────

export type ID = string;

export type Timestamp = string; // ISO 8601

export interface BaseEntity {
  id: ID;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type SortOrder = "asc" | "desc";

export interface SortParams {
  sortBy: string;
  sortOrder: SortOrder;
}

export interface FilterParams {
  search?: string;
  page?: number;
  pageSize?: number;
}

// ─── UI State Types ────────────────────────────────────────────────────────────

export type LoadingState = "idle" | "loading" | "success" | "error";

export type Theme = "light" | "dark" | "system";

// ─── History & Calendar Types ──────────────────────────────────────────────────

export interface HistoryDayStats {
  date: string; // YYYY-MM-DD
  totalExpected: number;
  completedCount: number;
  missedCount: number;
  completionRate: number; // 0-100
  isFuture: boolean;
  isToday: boolean;
  hasJournal: boolean;
  journalMood?: JournalMood | null;
  journalTitle?: string | null;
}

export interface TimelineEvent {
  id: string;
  time: string; // HH:mm AM/PM or "Completed"
  timestamp: string; // ISO string for sorting
  habitId: string;
  title: string;
  icon: string;
  color: string;
  category: string;
  isCompleted: boolean;
}
