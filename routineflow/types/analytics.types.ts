export interface OverviewStats {
  currentStreak: number;
  longestStreak: number;
  completionRate: number;
  daysTracked: number;
  totalHabits: number;
  totalCompletions: number;
  journalEntries: number;
  averageEnergy: number;
  averageProductivity: number;
}

export interface HabitPerformance {
  habitId: string;
  title: string;
  category: string;
  icon: string;
  color: string;
  expected: number;
  completed: number;
  completionRate: number;
}

export interface HabitAnalytics {
  overallCompletionRate: number;
  weeklyCompletionRate: number;
  monthlyCompletionRate: number;
  yearlyCompletionRate: number;
  performances: HabitPerformance[];
  mostConsistentHabit: HabitPerformance | null;
  leastConsistentHabit: HabitPerformance | null;
  mostMissedHabit: HabitPerformance | null;
  bestDayOfWeek: number | null; // 0-6 (Sun-Sat)
}

export interface TimeSeriesDataPoint {
  date: string;
  completionRate: number;
  completed: number;
  expected: number;
  mood: string | null;
  energy: number | null;
  productivity: number | null;
}

export interface JournalAnalytics {
  journalStreak: number;
  totalEntries: number;
  averageMood: string | null;
  averageEnergy: number;
  averageProductivity: number;
  moodDistribution: Record<string, number>;
}

export interface AnalyticsData {
  overview: OverviewStats;
  habitStats: HabitAnalytics;
  timeSeries: TimeSeriesDataPoint[];
  journalStats: JournalAnalytics;
}
