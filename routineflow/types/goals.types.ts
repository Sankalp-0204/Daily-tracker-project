import type { Goal, GoalHabit, Habit } from "./supabase.extended";

export interface GoalWithHabits extends Goal {
  goal_habits: (GoalHabit & { habit: Habit })[];
}

export interface GoalProgress {
  currentValue: number;
  percentage: number; // 0 to 100
  remainingValue: number;
  isCompleted: boolean;
  estimatedCompletionDate: Date | null;
}

export interface GoalWithProgress extends GoalWithHabits {
  progress: GoalProgress;
}

export type StreakData = {
  currentStreak: number;
  longestStreak: number;
  weeklyStreak: number;
  monthlyStreak: number;
  perfectWeeks: number;
  perfectMonths: number;
  brokenStreaks: number;
};
