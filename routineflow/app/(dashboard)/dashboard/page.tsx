import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getTodayRoutines,
  deriveDashboardStats,
  getTodayHabits,
  getUserGoals,
  getAllUserAnalyticsData,
} from "@/lib/supabase/queries";
import { calculateGoalsProgress } from "@/lib/goals/engine";
import { calculateStreakData } from "@/lib/streak/engine";
import { generateAnalyticsData } from "@/lib/analytics/core";
import { subYears } from "date-fns";
import { PageHeader } from "@/components/common/PageHeader";
import { DashboardStatsGrid } from "@/components/dashboard/DashboardStats";
import { TodayRoutines } from "@/components/dashboard/TodayRoutines";
import { DashboardHabits } from "@/components/dashboard/DashboardHabits";
import { DashboardJournal } from "@/components/dashboard/DashboardJournal";
import { DashboardStreak } from "@/components/dashboard/DashboardStreak";
import { DashboardGoals } from "@/components/dashboard/DashboardGoals";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
  description: `Your daily routine overview — ${siteConfig.name}`,
};

/**
 * Main dashboard page — Server Component.
 * Fetches today's routines + stats on the server before rendering.
 * Redirects to /login if the user is not authenticated.
 */
export default async function DashboardPage() {
  const supabase = await createClient();

  // Auth guard — redirect if no session
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(ROUTES.LOGIN);
  }

  // Fetch today's data concurrently
  const [
    routinesRes, 
    habitsRes, 
    analyticsRes, 
    goalsRes
  ] = await Promise.all([
    getTodayRoutines(supabase, user.id),
    getTodayHabits(supabase, user.id),
    getAllUserAnalyticsData(
      supabase,
      subYears(new Date(), 1).toISOString().split('T')[0],
      new Date().toISOString().split('T')[0],
      user.id
    ),
    getUserGoals(supabase, user.id),
  ]);

  const routines = routinesRes.data ?? [];
  const habits = habitsRes.data ?? [];
  const allHabits = analyticsRes.data?.habits ?? [];
  const completions = analyticsRes.data?.completions ?? [];
  const goals = goalsRes.data ?? [];

  const stats = deriveDashboardStats(routines);
  
  // Calculate Streaks
  const today = new Date();
  const startDate = subYears(today, 1);
  const analyticsResult = generateAnalyticsData(allHabits, completions, [], startDate, today);
  const streakData = calculateStreakData(analyticsResult.timeSeries);

  // Calculate Goals progress
  const goalsWithProgress = calculateGoalsProgress(goals, completions);

  const firstName =
    (user.user_metadata?.full_name as string | undefined)
      ?.split(" ")[0] ?? "there";

  const todayLabel = formatDate(new Date(), {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-8">
      {/* Page header */}
      <PageHeader
        title={`Good day, ${firstName} 👋`}
        description={`${todayLabel} · Here's your routine overview.`}
      >
        <Button size="sm" render={<Link href={ROUTES.ROUTINES} />} id="dashboard-new-routine-btn">
          + New Routine
        </Button>
      </PageHeader>

      {/* Stat cards */}
      <DashboardStatsGrid stats={stats} />

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <DashboardStreak streakData={streakData} />
        </div>
        <div className="lg:col-span-3">
          <DashboardGoals goals={goalsWithProgress} />
        </div>
      </div>

      {/* Main content grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Today's routines */}
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          {routinesRes.error ? (
            <div className="text-sm text-destructive">
              Failed to load routines. Please refresh.
            </div>
          ) : (
            <TodayRoutines routines={routines} />
          )}
        </div>

        <div className="flex flex-col rounded-xl border bg-card p-5 shadow-sm">
          {habitsRes.error ? (
            <div className="text-sm text-destructive">
              Failed to load habits. Please refresh.
            </div>
          ) : (
            <DashboardHabits habits={habits} />
          )}
        </div>
        
        {/* Today's Journal */}
        <DashboardJournal />
      </div>
    </div>
  );
}
