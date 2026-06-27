import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// ─── Class Name Merger ─────────────────────────────────────────────────────────

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ─── Date Utilities ────────────────────────────────────────────────────────────

/**
 * Formats a date string or Date object into a human-readable string.
 * @example formatDate(new Date()) → "June 27, 2025"
 */
export function formatDate(
  date: Date | string,
  options: Intl.DateTimeFormatOptions = {
    month: "long",
    day: "numeric",
    year: "numeric",
  }
): string {
  return new Intl.DateTimeFormat("en-US", options).format(new Date(date));
}

/**
 * Returns a relative time string.
 * @example formatRelativeDate(yesterday) → "1 day ago"
 */
export function formatRelativeDate(date: Date | string): string {
  const target = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - target.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return formatDate(date, { month: "short", day: "numeric" });
}

// ─── String Utilities ──────────────────────────────────────────────────────────

/**
 * Truncates a string to the given max length, appending "…" if needed.
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength - 1)}…`;
}

// ─── Async Utilities ───────────────────────────────────────────────────────────

/**
 * Returns a promise that resolves after the given number of milliseconds.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ─── Function Utilities ────────────────────────────────────────────────────────

/**
 * Debounces a function, delaying its execution until after `wait` ms have
 * passed since the last time it was invoked.
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), wait);
  };
}

// ─── ID Generation ─────────────────────────────────────────────────────────────

/**
 * Generates a random ID string suitable for use as a temporary client-side ID.
 * Not cryptographically secure — use Supabase UUIDs for real records.
 */
export function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}
