"use client"

import { useState, useMemo } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, isAfter, startOfDay } from "date-fns"
import { HistoryCalendar } from "@/components/history/HistoryCalendar"
import { DayDetailsPanel } from "@/components/history/DayDetailsPanel"
import { HistoryStats } from "@/components/history/HistoryStats"
import { HistoryFilters, FilterState } from "@/components/history/HistoryFilters"
import type { Habit, HabitCompletion, HistoryDayStats, TimelineEvent, JournalEntry } from "@/types"

interface HistoryClientProps {
  habits: Habit[]
  completions: HabitCompletion[]
  journals: Pick<JournalEntry, "date" | "mood" | "title">[]
}

export function HistoryClient({ habits, completions, journals }: HistoryClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  // State
  const [currentMonth, setCurrentMonth] = useState<Date>(
    searchParams.get("month") ? parseISO(`${searchParams.get("month")}-01`) : new Date()
  )
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    category: "all",
    priority: "all",
    status: "all",
  })

  // Sync state with URL if needed
  const handleMonthChange = (date: Date) => {
    setCurrentMonth(date)
    const newMonthStr = format(date, "yyyy-MM")
    const params = new URLSearchParams(searchParams.toString())
    params.set("month", newMonthStr)
    router.push(`/dashboard/history?${params.toString()}`)
  }

  // Derived Data Calculation
  const { dayStats, topStats, selectedEvents } = useMemo(() => {
    // 1. Filter habits
    const activeHabits = habits.filter((h) => {
      if (filters.search && !h.title.toLowerCase().includes(filters.search.toLowerCase())) return false
      if (filters.category !== "all" && h.category !== filters.category) return false
      if (filters.priority !== "all" && h.priority !== filters.priority) return false
      return true
    })

    // 2. Generate stats per day in the month
    const start = startOfMonth(currentMonth)
    const end = endOfMonth(currentMonth)
    const days = eachDayOfInterval({ start, end })
    
    const dayStatsMap: Record<string, HistoryDayStats> = {}
    const eventsMap: Record<string, TimelineEvent[]> = {}
    
    let totalTrackedMonth = 0
    let totalCompletedMonth = 0
    let maxStreak = 0
    let currentStreak = 0

    const today = startOfDay(new Date())

    days.forEach((day) => {
      const dateStr = format(day, "yyyy-MM-dd")
      const isFuture = isAfter(day, today)
      const isDayToday = day.getTime() === today.getTime()

      const dayEvents: TimelineEvent[] = []
      let expectedCount = 0
      let completedCount = 0

      // Only calculate expectations for past/present days
      if (!isFuture) {
        activeHabits.forEach((habit) => {
          // Check if habit is expected on this day
          const habitCreated = parseISO(habit.created_at)
          const habitArchived = habit.archived_at ? parseISO(habit.archived_at) : null
          
          const createdBeforeOrOnDay = habitCreated <= day || format(habitCreated, "yyyy-MM-dd") === dateStr
          const notArchivedBeforeDay = !habitArchived || habitArchived >= day || format(habitArchived, "yyyy-MM-dd") === dateStr

          if (createdBeforeOrOnDay && notArchivedBeforeDay) {
            expectedCount++
            totalTrackedMonth++

            // Did they complete it?
            const comp = completions.find(c => c.habit_id === habit.id && c.date === dateStr)
            const target = (habit.goal as { target?: number })?.target || 1
            const isCompleted = comp ? comp.count >= target : false

            if (isCompleted) {
              completedCount++
              totalCompletedMonth++
            }

            // Create timeline event
            // Apply status filter here for the timeline
            const passesStatusFilter = 
              filters.status === "all" || 
              (filters.status === "completed" && isCompleted) ||
              (filters.status === "missed" && !isCompleted)

            if (passesStatusFilter) {
               dayEvents.push({
                id: habit.id + dateStr,
                habitId: habit.id,
                title: habit.title,
                icon: habit.icon,
                color: habit.color,
                category: habit.category,
                isCompleted,
                time: comp ? format(parseISO(comp.completed_at), "hh:mm a") : "Completed",
                timestamp: comp ? comp.completed_at : dateStr + "T00:00:00Z", // Sort fallback
              })
            }
          }
        })

        // Sort events chronologically (missed go to bottom)
        dayEvents.sort((a, b) => {
          if (a.isCompleted && !b.isCompleted) return -1
          if (!a.isCompleted && b.isCompleted) return 1
          return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        })
      }

      const completionRate = expectedCount > 0 ? Math.round((completedCount / expectedCount) * 100) : 0

      if (completionRate === 100 && expectedCount > 0) {
        currentStreak++
        maxStreak = Math.max(maxStreak, currentStreak)
      } else if (!isFuture) {
        currentStreak = 0
      }

      const journalEntry = journals.find((j) => j.date === dateStr)

      dayStatsMap[dateStr] = {
        date: dateStr,
        totalExpected: expectedCount,
        completedCount,
        missedCount: expectedCount - completedCount,
        completionRate,
        isFuture,
        isToday: isDayToday,
        hasJournal: !!journalEntry,
        journalMood: journalEntry?.mood ?? null,
        journalTitle: journalEntry?.title ?? null,
      }

      eventsMap[dateStr] = dayEvents
    })

    const monthCompletionRate = totalTrackedMonth > 0 ? Math.round((totalCompletedMonth / totalTrackedMonth) * 100) : 0

    return {
      dayStats: dayStatsMap,
      topStats: {
        totalTracked: totalTrackedMonth,
        completedHabits: totalCompletedMonth,
        remainingHabits: totalTrackedMonth - totalCompletedMonth,
        completionRate: monthCompletionRate,
        longestCompletionDay: maxStreak > 0 ? `${maxStreak} days` : null,
      },
      selectedEvents: eventsMap[format(selectedDate, "yyyy-MM-dd")] || [],
    }
  }, [currentMonth, habits, completions, journals, filters, selectedDate])

  return (
    <div className="space-y-6">
      <HistoryStats {...topStats} />
      <HistoryFilters filters={filters} onFilterChange={setFilters} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start h-full">
        <div className="lg:col-span-2 flex flex-col h-full">
          <HistoryCalendar
            currentMonth={currentMonth}
            selectedDate={selectedDate}
            dayStats={dayStats}
            onDateSelect={setSelectedDate}
            onMonthChange={handleMonthChange}
          />
        </div>
        <div className="h-[600px] lg:h-auto lg:self-stretch">
          <DayDetailsPanel
            selectedDate={selectedDate}
            stats={dayStats[format(selectedDate, "yyyy-MM-dd")]}
            events={selectedEvents}
          />
        </div>
      </div>
    </div>
  )
}
