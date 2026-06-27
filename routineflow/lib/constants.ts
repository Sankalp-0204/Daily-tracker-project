// ─── Route Constants ───────────────────────────────────────────────────────────

export const ROUTES = {
  // Public
  HOME: "/",
  // Auth
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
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

export const QUERY_KEYS = {
  user: ["user"] as const,
  routines: {
    all: ["routines"] as const,
    byId: (id: string) => ["routines", id] as const,
    byDate: (date: string) => ["routines", "date", date] as const,
  },
  tasks: {
    all: ["tasks"] as const,
    byRoutineId: (routineId: string) =>
      ["tasks", "routine", routineId] as const,
    byDate: (date: string) => ["tasks", "date", date] as const,
  },
  analytics: {
    all: ["analytics"] as const,
    weekly: ["analytics", "weekly"] as const,
    monthly: ["analytics", "monthly"] as const,
  },
} as const;

// ─── Pagination Defaults ──────────────────────────────────────────────────────

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
} as const;

// ─── Date / Time ──────────────────────────────────────────────────────────────

export const DATE_FORMAT = {
  DISPLAY: "MMMM d, yyyy",
  SHORT: "MMM d",
  ISO: "yyyy-MM-dd",
  TIME: "h:mm a",
} as const;

// ─── Limits ───────────────────────────────────────────────────────────────────

export const LIMITS = {
  MAX_ROUTINES_PER_USER: 50,
  MAX_TASKS_PER_ROUTINE: 30,
  MAX_ROUTINE_NAME_LENGTH: 80,
  MAX_TASK_NAME_LENGTH: 120,
} as const;
