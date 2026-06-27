"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}

const sizeMap = {
  sm: "h-4 w-4",
  md: "h-8 w-8",
  lg: "h-12 w-12",
} as const;

/**
 * Animated loading spinner using Framer Motion.
 * Accessible: includes an aria-label and role="status".
 *
 * @example
 *   <LoadingSpinner size="md" label="Loading routines…" />
 */
export function LoadingSpinner({
  size = "md",
  className,
  label = "Loading…",
}: LoadingSpinnerProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      role="status"
      aria-label={label}
      className={cn("flex flex-col items-center justify-center gap-3", className)}
    >
      <motion.div
        className={cn(
          "rounded-full border-2 border-muted border-t-primary",
          sizeMap[size]
        )}
        animate={{ rotate: shouldReduceMotion ? 0 : 360 }}
        transition={{
          duration: 0.8,
          repeat: Infinity,
          ease: "linear",
        }}
      />
      {label && (
        <span className="sr-only">{label}</span>
      )}
    </div>
  );
}

// ─── Full-page variant ─────────────────────────────────────────────────────────

/**
 * Full-page centered loading state — useful for page-level Suspense fallbacks.
 */
export function PageLoadingSpinner({ label }: { label?: string }) {
  return (
    <div className="flex h-full min-h-[400px] items-center justify-center">
      <LoadingSpinner size="lg" label={label} />
    </div>
  );
}
