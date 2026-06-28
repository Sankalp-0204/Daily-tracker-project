import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserGoals, getUserHabits, getAllUserAnalyticsData } from "@/lib/supabase/queries";
import { calculateGoalsProgress } from "@/lib/goals/engine";
import { GoalsClient } from "./client";
import { subYears } from "date-fns";

export const metadata = {
  title: "Goals | RoutineFlow",
  description: "Track your long-term goals and progress.",
};

export default async function GoalsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const today = new Date();
  const startDate = subYears(today, 1);

  // 1. Fetch data
  const [
    { data: goals },
    { data: analyticsData },
    { data: habits }
  ] = await Promise.all([
    getUserGoals(supabase, user.id),
    getAllUserAnalyticsData(
      supabase,
      startDate.toISOString().split('T')[0],
      today.toISOString().split('T')[0],
      user.id
    ),
    getUserHabits(supabase, user.id),
  ]);

  const completions = analyticsData?.completions ?? [];

  // 2. Calculate progress on the server
  const goalsWithProgress = calculateGoalsProgress(goals || [], completions);

  return (
    <div className="container max-w-6xl py-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Goals</h1>
        <p className="text-muted-foreground text-lg">
          Set targets and track your progress across your habits.
        </p>
      </div>

      <GoalsClient 
        initialGoals={goalsWithProgress} 
        availableHabits={habits || []} 
      />
    </div>
  );
}
