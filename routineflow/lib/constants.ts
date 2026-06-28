import type { HabitGoal } from "@/types";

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
  HABITS: "/dashboard/habits",
  HISTORY: "/dashboard/history",
  JOURNAL: "/dashboard/journal",
  ANALYTICS: "/dashboard/analytics",
  SETTINGS: "/dashboard/settings",
} as const;

export type Route = (typeof ROUTES)[keyof typeof ROUTES];

// ─── Limits ───────────────────────────────────────────────────────────────────

export const LIMITS = {
  MAX_ROUTINES_PER_USER: 50,
  MAX_TASKS_PER_ROUTINE: 30,
  MAX_ROUTINE_NAME_LENGTH: 80,
  MAX_TASK_NAME_LENGTH: 120,
  MAX_HABITS_PER_USER: 100,
  MAX_HABIT_TITLE_LENGTH: 100,
} as const;

// ─── Habit Categories ─────────────────────────────────────────────────────────

export const HABIT_CATEGORIES = [
  "gym",
  "nutrition",
  "reading",
  "coding",
  "meditation",
  "water",
  "sleep",
  "work",
  "personal",
  "custom",
] as const;

export type HabitCategory = (typeof HABIT_CATEGORIES)[number];

export const HABIT_CATEGORY_LABELS: Record<HabitCategory, string> = {
  gym: "Gym",
  nutrition: "Nutrition",
  reading: "Reading",
  coding: "Coding",
  meditation: "Meditation",
  water: "Water Intake",
  sleep: "Sleep",
  work: "Work",
  personal: "Personal",
  custom: "Custom",
};

// ─── Default goal, icon, and color per category ───────────────────────────────
// Used to auto-fill the form when a category is selected.

interface CategoryDefaults {
  icon: string;
  color: string;
  goal: HabitGoal;
}

export const HABIT_CATEGORY_DEFAULTS: Record<HabitCategory, CategoryDefaults> = {
  gym: {
    icon: "dumbbell",
    color: "#ef4444",
    goal: { target: 1, unit: "session", type: "binary" },
  },
  nutrition: {
    icon: "apple",
    color: "#22c55e",
    goal: { target: 3, unit: "meals", type: "count" },
  },
  reading: {
    icon: "book-open",
    color: "#f59e0b",
    goal: { target: 30, unit: "pages", type: "count" },
  },
  coding: {
    icon: "code-2",
    color: "#6366f1",
    goal: { target: 2, unit: "hours", type: "duration" },
  },
  meditation: {
    icon: "brain",
    color: "#8b5cf6",
    goal: { target: 20, unit: "minutes", type: "duration" },
  },
  water: {
    icon: "droplets",
    color: "#0ea5e9",
    goal: { target: 8, unit: "glasses", type: "count" },
  },
  sleep: {
    icon: "moon",
    color: "#3b82f6",
    goal: { target: 8, unit: "hours", type: "duration" },
  },
  work: {
    icon: "briefcase",
    color: "#64748b",
    goal: { target: 8, unit: "hours", type: "duration" },
  },
  personal: {
    icon: "heart",
    color: "#ec4899",
    goal: { target: 1, unit: "session", type: "binary" },
  },
  custom: {
    icon: "star",
    color: "#6d28d9",
    goal: { target: 1, unit: "session", type: "binary" },
  },
};

// ─── Habit Goal Types ─────────────────────────────────────────────────────────

export const HABIT_GOAL_TYPE_LABELS = {
  binary: "Binary (done / not done)",
  count: "Count (track units)",
  duration: "Duration (track time)",
} as const;

export const HABIT_GOAL_TYPE_DESCRIPTIONS = {
  binary: "Mark the habit as done once per day",
  count: "Track how many units you complete (e.g., glasses, pages, reps)",
  duration: "Track how long you spend (e.g., hours, minutes)",
} as const;

// ─── Habit Priorities ─────────────────────────────────────────────────────────

export const HABIT_PRIORITY_LABELS = {
  low: "Low",
  medium: "Medium",
  high: "High",
} as const;

export const HABIT_PRIORITY_COLORS = {
  low: "emerald",
  medium: "amber",
  high: "rose",
} as const;

// ─── Habit Color Palette ──────────────────────────────────────────────────────

export const HABIT_COLORS = [
  "#ef4444", // Red
  "#f97316", // Orange
  "#f59e0b", // Amber
  "#84cc16", // Lime
  "#22c55e", // Green
  "#0ea5e9", // Sky
  "#3b82f6", // Blue
  "#6366f1", // Indigo
  "#8b5cf6", // Violet
  "#a855f7", // Purple
  "#ec4899", // Pink
  "#6d28d9", // Dark violet (brand)
  "#64748b", // Slate
  "#0f172a", // Near-black
] as const;

// ─── Habit Icon Set ───────────────────────────────────────────────────────────
// Lucide icon names available in the icon picker.

export const HABIT_ICON_NAMES = [
  "star",
  "heart",
  "dumbbell",
  "apple",
  "book-open",
  "code-2",
  "brain",
  "droplets",
  "moon",
  "briefcase",
  "user",
  "zap",
  "target",
  "trophy",
  "flame",
  "sun",
  "coffee",
  "music",
  "bike",
  "pencil",
  "check-circle",
  "activity",
  "wind",
  "leaf",
  "shield",
  "smile",
  "camera",
  "headphones",
] as const;

export type HabitIconName = (typeof HABIT_ICON_NAMES)[number];

// ─── Common unit suggestions by goal type ─────────────────────────────────────

export const GOAL_UNIT_SUGGESTIONS = {
  binary: ["session", "time"],
  count: ["glasses", "pages", "reps", "sets", "cups", "meals", "servings", "items", "steps", "km"],
  duration: ["minutes", "hours"],
} as const;

// ─── Journal Moods ────────────────────────────────────────────────────────────────

import type { JournalMood } from "@/types";

export interface JournalMoodMeta {
  key: JournalMood;
  emoji: string;
  label: string;
  color: string; // Tailwind color class for bg
}

export const JOURNAL_MOODS: JournalMoodMeta[] = [
  { key: "amazing",   emoji: "😁", label: "Amazing",   color: "bg-emerald-500" },
  { key: "happy",     emoji: "😊", label: "Happy",     color: "bg-green-500" },
  { key: "calm",      emoji: "😌", label: "Calm",      color: "bg-sky-500" },
  { key: "neutral",   emoji: "😐", label: "Neutral",   color: "bg-slate-500" },
  { key: "sad",       emoji: "😔", label: "Sad",       color: "bg-blue-500" },
  { key: "stressed",  emoji: "😫", label: "Stressed",  color: "bg-orange-500" },
  { key: "exhausted", emoji: "😴", label: "Exhausted", color: "bg-rose-500" },
];

export const JOURNAL_MOOD_MAP = Object.fromEntries(
  JOURNAL_MOODS.map((m) => [m.key, m])
) as Record<JournalMood, JournalMoodMeta>;
