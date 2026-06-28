import type { UserAchievement, Habit, HabitCompletion, JournalEntry, Goal } from "./supabase.extended";
import type { TimeSeriesDataPoint } from "./analytics.types";
import type { StreakData } from "./goals.types";

export type AchievementCategory = "streaks" | "habits" | "journal" | "goals" | "milestones";

export interface AchievementContext {
  userId: string;
  habits: Habit[];
  completions: HabitCompletion[];
  journals: Pick<JournalEntry, "date" | "mood" | "energy_level" | "productivity_score">[];
  goals: Goal[];
  timeSeries: TimeSeriesDataPoint[];
  streakData: StreakData;
  totalCompletions: number;
}

export interface AchievementDefinition {
  id: string; // e.g. "first-habit", "7-day-streak"
  title: string;
  description: string;
  icon: string; // Lucide icon name or emoji
  category: AchievementCategory;
  color: string; // Hex or Tailwind class
  /**
   * Pure function that returns true if the user meets the requirements for this achievement.
   */
  check: (context: AchievementContext) => boolean;
  /**
   * Returns a number between 0 and 100 indicating progress towards unlocking.
   */
  progress: (context: AchievementContext) => number;
}

export interface UnlockedAchievement extends AchievementDefinition {
  unlockedAt: string | null; // ISO Date string, null if locked
  isUnlocked: boolean;
}
