import { eachDayOfInterval, format, isAfter, parseISO, startOfDay } from "date-fns";
import type { 
  Habit, 
  HabitCompletion, 
  JournalEntry,
  OverviewStats,
  HabitAnalytics,
  JournalAnalytics,
  TimeSeriesDataPoint,
  HabitPerformance
} from "@/types";

/**
 * Generates the complete Analytics data object from raw database rows.
 * This function calculates everything deterministically without mutating original arrays.
 */
export function generateAnalyticsData(
  habits: Habit[],
  completions: HabitCompletion[],
  journals: Pick<JournalEntry, "date" | "mood" | "energy_level" | "productivity_score">[],
  startDate: Date,
  endDate: Date
) {
  const today = startOfDay(new Date());
  
  // 1. Calculate TimeSeries Data first (needed for some habit/journal metrics)
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const timeSeries: TimeSeriesDataPoint[] = [];
  
  // Track globally for overview
  let totalCompletions = 0;
  let totalExpected = 0;
  
  // Track per-habit stats
  const habitStatsMap: Record<string, { expected: number; completed: number; title: string; category: string; icon: string; color: string }> = {};
  
  // Initialize habit stats map
  habits.forEach(h => {
    habitStatsMap[h.id] = { expected: 0, completed: 0, title: h.title, category: h.category, icon: h.icon, color: h.color };
  });

  days.forEach(day => {
    const dateStr = format(day, "yyyy-MM-dd");
    const isFuture = isAfter(day, today);
    
    let dayExpected = 0;
    let dayCompleted = 0;

    if (!isFuture) {
      habits.forEach(habit => {
        const habitCreated = parseISO(habit.created_at);
        const habitArchived = habit.archived_at ? parseISO(habit.archived_at) : null;
        
        const createdBeforeOrOnDay = habitCreated <= day || format(habitCreated, "yyyy-MM-dd") === dateStr;
        const notArchivedBeforeDay = !habitArchived || habitArchived >= day || format(habitArchived, "yyyy-MM-dd") === dateStr;

        if (createdBeforeOrOnDay && notArchivedBeforeDay) {
          dayExpected++;
          habitStatsMap[habit.id].expected++;
          totalExpected++;

          const comp = completions.find(c => c.habit_id === habit.id && c.date === dateStr);
          const target = (habit.goal as unknown as { target?: number })?.target || 1;
          const isCompleted = comp ? comp.count >= target : false;

          if (isCompleted) {
            dayCompleted++;
            habitStatsMap[habit.id].completed++;
            totalCompletions++;
          }
        }
      });
    }

    const journalForDay = journals.find(j => j.date === dateStr);
    
    timeSeries.push({
      date: dateStr,
      expected: dayExpected,
      completed: dayCompleted,
      completionRate: dayExpected > 0 ? Math.round((dayCompleted / dayExpected) * 100) : 0,
      mood: journalForDay?.mood || null,
      energy: journalForDay?.energy_level || null,
      productivity: journalForDay?.productivity_score || null,
    });
  });

  // 2. Calculate Habit Performances
  const performances: HabitPerformance[] = habits.map(h => {
    const stats = habitStatsMap[h.id];
    return {
      habitId: h.id,
      title: stats.title,
      category: stats.category,
      icon: stats.icon,
      color: stats.color,
      expected: stats.expected,
      completed: stats.completed,
      completionRate: stats.expected > 0 ? Math.round((stats.completed / stats.expected) * 100) : 0,
    };
  }).filter(h => h.expected > 0); // Only include habits that were expected in this range

  // 3. Find Most/Least Consistent
  let mostConsistentHabit = null;
  let leastConsistentHabit = null;
  let mostMissedHabit = null;


  if (performances.length > 0) {
    mostConsistentHabit = [...performances].sort((a, b) => b.completionRate - a.completionRate)[0];
    leastConsistentHabit = [...performances].sort((a, b) => a.completionRate - b.completionRate)[0];
    
    mostMissedHabit = [...performances].sort((a, b) => {
      const aMissed = a.expected - a.completed;
      const bMissed = b.expected - b.completed;
      return bMissed - aMissed;
    })[0];
  }

  const habitStats: HabitAnalytics = {
    overallCompletionRate: totalExpected > 0 ? Math.round((totalCompletions / totalExpected) * 100) : 0,
    weeklyCompletionRate: calculatePeriodRate(timeSeries, 7),
    monthlyCompletionRate: calculatePeriodRate(timeSeries, 30),
    yearlyCompletionRate: calculatePeriodRate(timeSeries, 365),
    performances,
    mostConsistentHabit,
    leastConsistentHabit,
    mostMissedHabit,
    bestDayOfWeek: calculateBestDayOfWeek(timeSeries),
  };

  // 4. Calculate Journal Stats
  const validJournals = journals.filter(j => 
    timeSeries.some(ts => ts.date === j.date)
  ); // Only journals in this time range
  
  const moodCounts: Record<string, number> = {};
  let totalEnergy = 0;
  let energyCount = 0;
  let totalProd = 0;
  let prodCount = 0;

  validJournals.forEach(j => {
    if (j.mood) {
      moodCounts[j.mood] = (moodCounts[j.mood] || 0) + 1;
    }
    if (j.energy_level != null) {
      totalEnergy += j.energy_level;
      energyCount++;
    }
    if (j.productivity_score != null) {
      totalProd += j.productivity_score;
      prodCount++;
    }
  });

  // Calculate Streak
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;

  for (let i = timeSeries.length - 1; i >= 0; i--) {
    const ts = timeSeries[i];
    const isFuture = isAfter(parseISO(ts.date), today);
    if (isFuture) continue;

    // A day is considered a "streak" day if they completed ALL expected habits, 
    // OR if they completed at least 1 habit. Let's define streak as completing at least 1 expected habit.
    if (ts.expected > 0 && ts.completed === ts.expected) {
      tempStreak++;
      if (tempStreak > longestStreak) longestStreak = tempStreak;
    } else {
      if (tempStreak > 0) {
        if (currentStreak === 0) currentStreak = tempStreak; // Set current streak if we just broke it
      }
      tempStreak = 0;
    }
  }
  // If the streak is still going at the end of the loop
  if (tempStreak > 0 && currentStreak === 0) currentStreak = tempStreak;

  // Journal Streak
  let journalStreak = 0;
  for (let i = timeSeries.length - 1; i >= 0; i--) {
    const ts = timeSeries[i];
    const isFuture = isAfter(parseISO(ts.date), today);
    if (isFuture) continue;
    
    if (ts.mood || ts.energy || ts.productivity) {
      journalStreak++;
    } else {
      break;
    }
  }

  const mostFrequentMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  const journalStats: JournalAnalytics = {
    journalStreak,
    totalEntries: validJournals.length,
    averageMood: mostFrequentMood,
    averageEnergy: energyCount > 0 ? Number((totalEnergy / energyCount).toFixed(1)) : 0,
    averageProductivity: prodCount > 0 ? Number((totalProd / prodCount).toFixed(1)) : 0,
    moodDistribution: moodCounts,
  };

  const overview: OverviewStats = {
    currentStreak,
    longestStreak,
    completionRate: habitStats.overallCompletionRate,
    daysTracked: timeSeries.filter(ts => ts.expected > 0).length,
    totalHabits: habits.filter(h => !h.archived_at).length, // Current active habits
    totalCompletions,
    journalEntries: validJournals.length,
    averageEnergy: journalStats.averageEnergy,
    averageProductivity: journalStats.averageProductivity,
  };

  return {
    overview,
    habitStats,
    timeSeries,
    journalStats,
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function calculatePeriodRate(timeSeries: TimeSeriesDataPoint[], days: number): number {
  if (timeSeries.length === 0) return 0;
  
  // Get the last N days (excluding future days)
  const pastDays = timeSeries.filter(ts => !isAfter(parseISO(ts.date), startOfDay(new Date())));
  const periodDays = pastDays.slice(-days);
  
  let expected = 0;
  let completed = 0;
  
  periodDays.forEach(d => {
    expected += d.expected;
    completed += d.completed;
  });
  
  return expected > 0 ? Math.round((completed / expected) * 100) : 0;
}

function calculateBestDayOfWeek(timeSeries: TimeSeriesDataPoint[]): number | null {
  const dayStats = Array(7).fill(0).map(() => ({ expected: 0, completed: 0 }));
  
  timeSeries.forEach(ts => {
    if (ts.expected > 0) {
      const date = parseISO(ts.date);
      const dayOfWeek = date.getDay();
      dayStats[dayOfWeek].expected += ts.expected;
      dayStats[dayOfWeek].completed += ts.completed;
    }
  });
  
  let bestDay = null;
  let highestRate = -1;
  
  dayStats.forEach((stats, index) => {
    if (stats.expected > 0) {
      const rate = stats.completed / stats.expected;
      if (rate > highestRate) {
        highestRate = rate;
        bestDay = index;
      }
    }
  });
  
  return bestDay;
}
