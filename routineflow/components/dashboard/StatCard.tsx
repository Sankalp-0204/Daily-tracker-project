"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: number; // positive = up, negative = down
    label: string;
  };
  color?: "primary" | "emerald" | "amber" | "rose";
  index?: number; // stagger animation index
}

const colorMap = {
  primary: {
    icon: "bg-primary/10 text-primary",
    trend: "text-primary",
  },
  emerald: {
    icon: "bg-emerald-500/10 text-emerald-500",
    trend: "text-emerald-500",
  },
  amber: {
    icon: "bg-amber-500/10 text-amber-500",
    trend: "text-amber-500",
  },
  rose: {
    icon: "bg-rose-500/10 text-rose-500",
    trend: "text-rose-500",
  },
} as const;

/**
 * Animated stat card with icon, value, label, and optional trend indicator.
 * Used in the dashboard overview grid.
 */
export function StatCard({
  label,
  value,
  icon: Icon,
  description,
  trend,
  color = "primary",
  index = 0,
}: StatCardProps) {
  const colors = colorMap[color];
  const trendPositive = trend ? trend.value >= 0 : null;
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: "easeOut" }}
      className="group rounded-xl border bg-card p-5 shadow-sm hover:shadow-md transition-shadow duration-200"
    >
      <div className="flex items-start justify-between">
        {/* Icon */}
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-lg",
            colors.icon
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>

        {/* Trend badge */}
        {trend && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium",
              trendPositive
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
            )}
          >
            {trendPositive ? "↑" : "↓"} {Math.abs(trend.value)}%
          </span>
        )}
      </div>

      {/* Value */}
      <div className="mt-4">
        <p className="text-2xl font-bold tabular-nums text-foreground">
          {value}
        </p>
        <p className="mt-0.5 text-sm font-medium text-muted-foreground">
          {label}
        </p>
      </div>

      {/* Description / trend label */}
      {(description ?? trend?.label) && (
        <p className="mt-2 text-xs text-muted-foreground/70">
          {description ?? trend?.label}
        </p>
      )}
    </motion.div>
  );
}

// ─── Skeleton variant ──────────────────────────────────────────────────────────

export function StatCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm space-y-4 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="h-10 w-10 rounded-lg bg-muted" />
        <div className="h-5 w-12 rounded-full bg-muted" />
      </div>
      <div className="space-y-2">
        <div className="h-7 w-16 rounded bg-muted" />
        <div className="h-4 w-28 rounded bg-muted" />
      </div>
    </div>
  );
}
