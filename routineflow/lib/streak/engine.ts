import { parseISO, isAfter, startOfDay, isSameWeek, isSameMonth, eachWeekOfInterval, eachMonthOfInterval, startOfWeek, endOfWeek, startOfMonth, endOfMonth, endOfDay } from "date-fns";
import type { TimeSeriesDataPoint } from "@/types/analytics.types";
import type { StreakData } from "@/types/goals.types";

/**
 * Calculates a complete StreakData object from the given time series.
 * Assumes the timeSeries is sorted chronologically.
 */
export function calculateStreakData(timeSeries: TimeSeriesDataPoint[]): StreakData {
  const today = startOfDay(new Date());
  
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let brokenStreaks = 0;

  // 1. Calculate Daily Streaks (same logic as analytics core)
  for (let i = timeSeries.length - 1; i >= 0; i--) {
    const ts = timeSeries[i];
    const isFuture = isAfter(parseISO(ts.date), today);
    if (isFuture) continue;

    // A day counts towards streak if all expected habits are completed (100% completion rate)
    // Or if there were no expected habits, it doesn't break the streak, but we won't count it as a "day" of streak? 
    // Usually a rest day doesn't break a streak. But let's follow the standard: expected > 0 && completed == expected
    if (ts.expected > 0 && ts.completed === ts.expected) {
      tempStreak++;
      if (tempStreak > longestStreak) longestStreak = tempStreak;
    } else if (ts.expected > 0 && ts.completed < ts.expected) {
      if (tempStreak > 0) {
        if (currentStreak === 0) currentStreak = tempStreak;
        brokenStreaks++;
      }
      tempStreak = 0;
    }
  }
  if (tempStreak > 0 && currentStreak === 0) currentStreak = tempStreak;

  // 2. Calculate Perfect Weeks and Weekly Streak
  let perfectWeeks = 0;
  let weeklyStreak = 0;
  
  if (timeSeries.length > 0) {
    const startDate = parseISO(timeSeries[0].date);
    const endDate = today;
    const weeks = eachWeekOfInterval({ start: startDate, end: endDate });
    
    let tempWeeklyStreak = 0;
    
    // Evaluate from most recent to oldest to find the current streak easily
    for (let i = weeks.length - 1; i >= 0; i--) {
      const wStart = startOfWeek(weeks[i]);
      const wEnd = endOfDay(endOfWeek(weeks[i]));
      
      const daysInWeek = timeSeries.filter(ts => {
        const d = parseISO(ts.date);
        return d >= wStart && d <= wEnd && ts.expected > 0;
      });

      // A week is perfect if all expected habits on all days were completed
      let isPerfect = false;
      if (daysInWeek.length > 0) {
        isPerfect = daysInWeek.every(ts => ts.completed === ts.expected);
        if (isPerfect) {
          perfectWeeks++;
          tempWeeklyStreak++;
        } else {
          if (tempWeeklyStreak > 0 && weeklyStreak === 0) weeklyStreak = tempWeeklyStreak;
          tempWeeklyStreak = 0;
        }
      }
    }
    if (tempWeeklyStreak > 0 && weeklyStreak === 0) weeklyStreak = tempWeeklyStreak;
  }

  // 3. Calculate Perfect Months and Monthly Streak
  let perfectMonths = 0;
  let monthlyStreak = 0;

  if (timeSeries.length > 0) {
    const startDate = parseISO(timeSeries[0].date);
    const endDate = today;
    const months = eachMonthOfInterval({ start: startDate, end: endDate });
    
    let tempMonthlyStreak = 0;

    for (let i = months.length - 1; i >= 0; i--) {
      const mStart = startOfMonth(months[i]);
      const mEnd = endOfDay(endOfMonth(months[i]));

      const daysInMonth = timeSeries.filter(ts => {
        const d = parseISO(ts.date);
        return d >= mStart && d <= mEnd && ts.expected > 0;
      });

      let isPerfect = false;
      if (daysInMonth.length > 0) {
        isPerfect = daysInMonth.every(ts => ts.completed === ts.expected);
        if (isPerfect) {
          perfectMonths++;
          tempMonthlyStreak++;
        } else {
          if (tempMonthlyStreak > 0 && monthlyStreak === 0) monthlyStreak = tempMonthlyStreak;
          tempMonthlyStreak = 0;
        }
      }
    }
    if (tempMonthlyStreak > 0 && monthlyStreak === 0) monthlyStreak = tempMonthlyStreak;
  }

  return {
    currentStreak,
    longestStreak,
    weeklyStreak,
    monthlyStreak,
    perfectWeeks,
    perfectMonths,
    brokenStreaks,
  };
}
