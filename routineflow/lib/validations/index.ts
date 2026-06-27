import { z } from "zod";
import { LIMITS } from "@/lib/constants";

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

// ─── Inferred Types ────────────────────────────────────────────────────────────

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
export type RoutineFormData = z.infer<typeof routineSchema>;
export type TaskFormData = z.infer<typeof taskSchema>;
