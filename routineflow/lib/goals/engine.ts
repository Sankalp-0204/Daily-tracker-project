import { parseISO, isAfter, isBefore, startOfDay, endOfDay, differenceInDays } from "date-fns";
import type { GoalWithHabits, GoalWithProgress } from "@/types/goals.types";
import type { HabitCompletion } from "@/types";

/**
 * Calculates live progress for a list of goals using existing habit completions.
 */
export function calculateGoalsProgress(
  goals: GoalWithHabits[],
  completions: HabitCompletion[]
): GoalWithProgress[] {
  const today = startOfDay(new Date());

  return goals.map((goal) => {
    let currentValue = 0;
    const linkedHabitIds = goal.goal_habits.map((gh) => gh.habit_id);
    
    // Filter completions that belong to this goal's linked habits
    // Also, we only count completions that occurred ON or AFTER the goal's created_at date
    const goalCreated = parseISO(goal.created_at);
    
    const relevantCompletions = completions.filter(c => {
      if (!linkedHabitIds.includes(c.habit_id)) return false;
      const compDate = startOfDay(parseISO(c.date));
      return !isBefore(compDate, goalCreated);
    });

    // Calculate currentValue based on the goal_type
    switch (goal.goal_type) {
      case "binary":
        // Count how many days ANY linked habit was completed
        // E.g. "Work out 3 times this week" -> count days where at least 1 gym habit is checked
        const completedDates = new Set(relevantCompletions.filter(c => c.count > 0).map(c => c.date));
        currentValue = completedDates.size;
        break;
      
      case "count":
      case "duration":
      case "custom":
        // Sum up the raw completion counts (e.g., total pages read, total minutes meditated)
        currentValue = relevantCompletions.reduce((acc, c) => acc + c.count, 0);
        break;
        
      case "percentage":
        // E.g. "Read 80% of days" -> Not directly summable by raw count.
        // We'll calculate the percentage of expected vs completed for linked habits
        // For simplicity right now, treat it as sum of counts unless we need to query expected.
        currentValue = relevantCompletions.reduce((acc, c) => acc + c.count, 0);
        break;
    }

    const percentage = Math.min(100, Math.max(0, (currentValue / goal.target_value) * 100));
    const isCompleted = currentValue >= goal.target_value || goal.status === "completed";
    const remainingValue = Math.max(0, goal.target_value - currentValue);

    // Calculate estimated completion date based on velocity
    let estimatedCompletionDate = null;
    if (!isCompleted && currentValue > 0) {
      const daysSinceStart = differenceInDays(today, goalCreated) || 1; // at least 1 day
      const velocityPerDay = currentValue / daysSinceStart;
      
      if (velocityPerDay > 0) {
        const remainingDays = remainingValue / velocityPerDay;
        const estDate = new Date(today);
        estDate.setDate(estDate.getDate() + Math.ceil(remainingDays));
        estimatedCompletionDate = estDate;
      }
    }

    return {
      ...goal,
      progress: {
        currentValue,
        percentage: Math.round(percentage),
        remainingValue,
        isCompleted,
        estimatedCompletionDate,
      }
    };
  });
}
