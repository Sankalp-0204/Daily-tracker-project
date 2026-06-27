import { CalendarDays, CheckSquare, Flame, TrendingUp } from "lucide-react";
import { StatCard, StatCardSkeleton } from "./StatCard";
import type { DashboardStats } from "@/lib/supabase/queries";

interface DashboardStatsProps {
  stats: DashboardStats;
}

/**
 * Grid of 4 stat cards shown at the top of the dashboard.
 * Server Component — receives pre-fetched stats as props.
 */
export function DashboardStatsGrid({ stats }: DashboardStatsProps) {
  const cards = [
    {
      label: "Active Routines",
      value: stats.totalRoutines,
      icon: CalendarDays,
      color: "primary" as const,
      description: stats.totalRoutines === 0
        ? "Create your first routine"
        : `${stats.totalRoutines} routine${stats.totalRoutines !== 1 ? "s" : ""} scheduled today`,
      index: 0,
    },
    {
      label: "Tasks Today",
      value: stats.todayTotalTasks,
      icon: CheckSquare,
      color: "emerald" as const,
      description: stats.todayCompletedTasks > 0
        ? `${stats.todayCompletedTasks} completed`
        : "No tasks completed yet",
      index: 1,
    },
    {
      label: "Completion Rate",
      value: `${stats.todayCompletionRate}%`,
      icon: TrendingUp,
      color: "amber" as const,
      description: "Today's progress",
      trend:
        stats.todayCompletionRate > 0
          ? { value: stats.todayCompletionRate, label: "of tasks done today" }
          : undefined,
      index: 2,
    },
    {
      label: "Current Streak",
      value: `${stats.currentStreak}d`,
      icon: Flame,
      color: "rose" as const,
      description:
        stats.currentStreak === 0
          ? "Complete today's tasks to start a streak"
          : `${stats.currentStreak} day${stats.currentStreak !== 1 ? "s" : ""} in a row`,
      index: 3,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <StatCard key={card.label} {...card} />
      ))}
    </div>
  );
}

export function DashboardStatsGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <StatCardSkeleton key={i} />
      ))}
    </div>
  );
}
