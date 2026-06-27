import {
  DashboardStatsGridSkeleton,
} from "@/components/dashboard/DashboardStats";
import { TodayRoutinesSkeleton } from "@/components/dashboard/TodayRoutines";

/**
 * Suspense fallback for the dashboard page.
 * Matches the exact layout of the real dashboard to prevent layout shift.
 */
export default function DashboardLoading() {
  return (
    <div className="space-y-8">
      {/* Page header skeleton */}
      <div className="space-y-2 animate-pulse">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-4 w-72 rounded bg-muted" />
      </div>

      {/* Stats grid skeleton */}
      <DashboardStatsGridSkeleton />

      {/* Routines skeleton */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <TodayRoutinesSkeleton />
        </div>
        <div className="hidden lg:block rounded-xl border bg-card p-5 shadow-sm animate-pulse">
          <div className="h-4 w-32 rounded bg-muted mb-4" />
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-3">
                <div className="h-4 w-4 rounded-full bg-muted" />
                <div className="h-4 flex-1 rounded bg-muted" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
