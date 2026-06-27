import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  getTodayRoutines,
  deriveDashboardStats,
} from "@/lib/supabase/queries";
import { PageHeader } from "@/components/common/PageHeader";
import { DashboardStatsGrid } from "@/components/dashboard/DashboardStats";
import { TodayRoutines } from "@/components/dashboard/TodayRoutines";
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

  // Fetch today's data
  const { data: todayRoutines, error } = await getTodayRoutines(supabase, user.id);
  const routines = todayRoutines ?? [];
  const stats = deriveDashboardStats(routines);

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

      {/* Main content grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's routines */}
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          {error ? (
            <div className="text-sm text-destructive">
              Failed to load routines. Please refresh.
            </div>
          ) : (
            <TodayRoutines routines={routines} />
          )}
        </div>

        {/* Placeholder for Phase 3 analytics widget */}
        <div className="hidden lg:flex rounded-xl border bg-card p-5 shadow-sm flex-col gap-3">
          <p className="text-sm font-semibold text-foreground">
            Weekly Progress
          </p>
          <div className="flex-1 flex items-center justify-center rounded-lg bg-muted/40">
            <p className="text-xs text-muted-foreground">
              Analytics chart — Phase 3
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
