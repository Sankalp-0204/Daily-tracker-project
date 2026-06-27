// ─── Route Constants ───────────────────────────────────────────────────────────

export const ROUTES = {
  // Public
  HOME: "/",
  // Auth
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
  // Dashboard
  DASHBOARD: "/dashboard",
  ROUTINES: "/dashboard/routines",
  TASKS: "/dashboard/tasks",
  ANALYTICS: "/dashboard/analytics",
  SETTINGS: "/dashboard/settings",
} as const;

export type Route = (typeof ROUTES)[keyof typeof ROUTES];

// ─── Query Key Factory ────────────────────────────────────────────────────────
// Used for cache invalidation with React Query / SWR if added later.
// Removed QUERY_KEYS as it is unused currently

// ─── Pagination Defaults ──────────────────────────────────────────────────────
// Removed PAGINATION as it is unused currently

// ─── Date / Time ──────────────────────────────────────────────────────────────
// Removed DATE_FORMAT as it is unused currently

// ─── Limits ───────────────────────────────────────────────────────────────────

export const LIMITS = {
  MAX_ROUTINES_PER_USER: 50,
  MAX_TASKS_PER_ROUTINE: 30,
  MAX_ROUTINE_NAME_LENGTH: 80,
  MAX_TASK_NAME_LENGTH: 120,
} as const;
