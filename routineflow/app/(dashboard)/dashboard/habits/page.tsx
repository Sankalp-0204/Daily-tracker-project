import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ROUTES } from "@/lib/constants";
import {
  getTodayHabits,
  getArchivedHabits,
  deriveDashboardHabitStats,
} from "@/lib/supabase/queries";
import HabitsClient from "./client";
import Loading from "./loading";

export const metadata = {
  title: "Habits | RoutineFlow",
  description: "Track your daily habits and build better routines.",
};

export default async function HabitsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(ROUTES.LOGIN);
  }

  // Fetch both concurrently
  const [todayHabitsRes, archivedHabitsRes] = await Promise.all([
    getTodayHabits(supabase, user.id),
    getArchivedHabits(supabase, user.id),
  ]);

  if (todayHabitsRes.error || archivedHabitsRes.error) {
    // Basic error handling for server components
    console.error("Failed to load habits:", todayHabitsRes.error, archivedHabitsRes.error);
    throw new Error("Failed to load habits data");
  }

  const todayHabits = todayHabitsRes.data || [];
  const archivedHabits = archivedHabitsRes.data || [];
  
  // Compute stats on the server
  const stats = deriveDashboardHabitStats(todayHabits);

  return (
    <Suspense fallback={<Loading />}>
      <HabitsClient
        todayHabits={todayHabits}
        archivedHabits={archivedHabits}
        stats={stats}
      />
    </Suspense>
  );
}
