import { z } from "zod";
import { LIMITS, HABIT_CATEGORIES } from "@/lib/constants";

// ─── Auth Schemas ──────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters"),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .min(1, "Full name is required")
      .min(2, "Name must be at least 2 characters")
      .max(60, "Name must be less than 60 characters"),
    email: z
      .string()
      .min(1, "Email is required")
      .email("Please enter a valid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

// ─── Routine Schemas ───────────────────────────────────────────────────────────

export const routineSchema = z.object({
  name: z
    .string()
    .min(1, "Routine name is required")
    .max(
      LIMITS.MAX_ROUTINE_NAME_LENGTH,
      `Name must be less than ${LIMITS.MAX_ROUTINE_NAME_LENGTH} characters`
    ),
  description: z.string().max(300, "Description must be less than 300 characters").optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color").optional(),
  icon: z.string().optional(),
  isActive: z.boolean().default(true),
});

// ─── Task Schemas ──────────────────────────────────────────────────────────────

export const taskSchema = z.object({
  title: z
    .string()
    .min(1, "Task title is required")
    .max(
      LIMITS.MAX_TASK_NAME_LENGTH,
      `Title must be less than ${LIMITS.MAX_TASK_NAME_LENGTH} characters`
    ),
  notes: z.string().max(500, "Notes must be less than 500 characters").optional(),
  durationMinutes: z
    .number()
    .int()
    .min(1, "Duration must be at least 1 minute")
    .max(480, "Duration cannot exceed 8 hours")
    .optional(),
  scheduledTime: z.string().optional(), // HH:mm format
  order: z.number().int().min(0).default(0),
});

// ─── Habit Goal Schema ─────────────────────────────────────────────────────────

/**
 * Validates the structured habit goal object.
 * - binary: target should be 1, but we don't enforce it — the DB default handles it.
 * - count / duration: target can be 1–10,000.
 */
export const habitGoalSchema = z.object({
  target: z.coerce
    .number()
    .int("Target must be a whole number")
    .min(1, "Target must be at least 1")
    .max(10000, "Target cannot exceed 10,000"),
  unit: z
    .string()
    .min(1, "Unit is required")
    .max(30, "Unit must be 30 characters or fewer")
    .trim(),
  type: z.enum(["binary", "count", "duration"]),
});

// ─── Habit Schema ──────────────────────────────────────────────────────────────

const [firstCategory, ...restCategories] = HABIT_CATEGORIES;

export const habitSchema = z.object({
  title: z
    .string()
    .min(1, "Habit name is required")
    .max(
      LIMITS.MAX_HABIT_TITLE_LENGTH,
      `Name must be less than ${LIMITS.MAX_HABIT_TITLE_LENGTH} characters`
    )
    .trim(),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .trim()
    .optional(),
  icon: z.string().min(1, "Please select an icon"),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color"),
  category: z.enum([firstCategory, ...restCategories]),
  priority: z.enum(["low", "medium", "high"]),
  goal: habitGoalSchema,
  /** HH:MM format; optional. Stored for display; notifications deferred. */
  reminder_time: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Must be a valid time (HH:MM)")
    .nullable()
    .optional(),
});

// ─── Habit Completion Schema ───────────────────────────────────────────────────

export const habitCompletionSchema = z.object({
  habit_id: z.string().uuid("Invalid habit ID"),
  /** New count value. Pass 0 to delete the completion record for that day. */
  count: z.coerce
    .number()
    .int()
    .min(0, "Count cannot be negative")
    .max(10000, "Count is unreasonably large"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  notes: z
    .string()
    .max(500, "Notes must be less than 500 characters")
    .optional(),
});

// ─── Inferred Types ────────────────────────────────────────────────────────────

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
export type RoutineFormData = z.infer<typeof routineSchema>;
export type TaskFormData = z.infer<typeof taskSchema>;
export type HabitGoalFormData = z.infer<typeof habitGoalSchema>;
export type HabitFormData = z.infer<typeof habitSchema>;
export type HabitCompletionPayload = z.infer<typeof habitCompletionSchema>;

// ─── Journal Schema ────────────────────────────────────────────────────────────────

const JOURNAL_MOODS = [
  "amazing", "happy", "calm", "neutral", "sad", "stressed", "exhausted",
] as const;

export const journalSchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  title: z
    .string()
    .max(200, "Title must be 200 characters or fewer")
    .optional()
    .or(z.literal("")),
  content: z
    .string()
    .max(10000, "Content must be 10,000 characters or fewer")
    .optional()
    .or(z.literal("")),
  mood: z.enum(JOURNAL_MOODS).nullable().optional(),
  energy_level: z
    .number()
    .int()
    .min(1)
    .max(5)
    .nullable()
    .optional(),
  productivity_score: z
    .number()
    .int()
    .min(1)
    .max(10)
    .nullable()
    .optional(),
  gratitude: z
    .string()
    .max(2000, "Gratitude must be 2,000 characters or fewer")
    .optional()
    .or(z.literal("")),
  wins: z
    .string()
    .max(2000, "Wins must be 2,000 characters or fewer")
    .optional()
    .or(z.literal("")),
  challenges: z
    .string()
    .max(2000, "Challenges must be 2,000 characters or fewer")
    .optional()
    .or(z.literal("")),
  tomorrow_focus: z
    .string()
    .max(2000, "Tomorrow's focus must be 2,000 characters or fewer")
    .optional()
    .or(z.literal("")),
});

export type JournalFormData = z.infer<typeof journalSchema>;
