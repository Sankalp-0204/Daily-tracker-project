import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { 
  getUserAchievements, 
  getUserGoals,
  getAllUserAnalyticsData
} from "@/lib/supabase/queries";
import { calculateStreakData } from "@/lib/streak/engine";
import { getAchievementsState } from "@/lib/achievements/engine";
import { generateAnalyticsData } from "@/lib/analytics/core";
import { AchievementGrid } from "@/components/achievements/AchievementGrid";
import type { AchievementContext } from "@/types";
import { subYears } from "date-fns";

export const metadata = {
  title: "Achievements | RoutineFlow",
  description: "Track your milestones and unlock achievements.",
};

export default async function AchievementsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const today = new Date();
  const startDate = subYears(today, 1);

  // 1. Fetch all data needed for context
  const [
    { data: unlockedRecords },
    { data: analyticsData },
    { data: goals }
  ] = await Promise.all([
    getUserAchievements(supabase, user.id),
    getAllUserAnalyticsData(
      supabase,
      startDate.toISOString().split('T')[0],
      today.toISOString().split('T')[0],
      user.id
    ),
    getUserGoals(supabase, user.id),
  ]);

  const habits = analyticsData?.habits ?? [];
  const completions = analyticsData?.completions ?? [];
  const journals = analyticsData?.journals ?? [];

  // 2. Build time series and streaks
  const analyticsResult = generateAnalyticsData(habits, completions, journals, startDate, today);
  const streakData = calculateStreakData(analyticsResult.timeSeries);

  // 3. Build context
  const context: AchievementContext = {
    userId: user.id,
    habits,
    completions,
    journals,
    goals: goals ?? [],
    timeSeries: analyticsResult.timeSeries,
    streakData,
    totalCompletions: completions.reduce((acc, c) => acc + c.count, 0),
  };

  // 4. Get full achievements state
  const achievements = getAchievementsState(context, unlockedRecords || []);

  return (
    <div className="container max-w-6xl py-8 space-y-8">
      <AchievementGrid achievements={achievements} context={context} />
    </div>
  );
}
