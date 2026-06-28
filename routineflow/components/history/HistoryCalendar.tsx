"use client"

import * as React from "react"
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  format,
} from "date-fns"
import { ChevronLeft, ChevronRight, BookOpen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { JOURNAL_MOOD_MAP } from "@/lib/constants"
import type { HistoryDayStats } from "@/types"

interface HistoryCalendarProps {
  currentMonth: Date
  selectedDate: Date
  dayStats: Record<string, HistoryDayStats>
  onDateSelect: (date: Date) => void
  onMonthChange: (date: Date) => void
}

export function HistoryCalendar({
  currentMonth,
  selectedDate,
  dayStats,
  onDateSelect,
  onMonthChange,
}: HistoryCalendarProps) {
  // Calendar Grid calculations
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(monthStart)
  const startDate = startOfWeek(monthStart)
  const endDate = endOfWeek(monthEnd)

  const dateRange = eachDayOfInterval({ start: startDate, end: endDate })

  const handlePrevMonth = () => {
    const prev = new Date(currentMonth)
    prev.setMonth(prev.getMonth() - 1)
    onMonthChange(prev)
  }

  const handleNextMonth = () => {
    const next = new Date(currentMonth)
    next.setMonth(next.getMonth() + 1)
    onMonthChange(next)
  }

  const handleToday = () => {
    onMonthChange(new Date())
    onDateSelect(new Date())
  }

  return (
    <div className="bg-card border rounded-xl shadow-sm overflow-hidden flex flex-col h-full">
      {/* Calendar Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-xl font-semibold tracking-tight">
          {format(currentMonth, "MMMM yyyy")}
        </h2>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={handleToday}>
            Today
          </Button>
          <div className="flex items-center space-x-1 border rounded-md">
            <Button variant="ghost" size="icon" onClick={handlePrevMonth} className="h-8 w-8">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleNextMonth} className="h-8 w-8">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Weekdays */}
      <div className="grid grid-cols-7 border-b bg-muted/30">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="py-2 text-center text-xs font-medium text-muted-foreground">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 flex-1 min-h-[400px]">
        {dateRange.map((day, idx) => {
          const dateKey = format(day, "yyyy-MM-dd")
          const stats = dayStats[dateKey]
          const isSelected = isSameDay(day, selectedDate)
          const isCurrentMonth = isSameMonth(day, currentMonth)
          const isCurrentToday = isToday(day)

          // Ring math
          const radius = 16
          const circumference = 2 * Math.PI * radius
          const rate = stats?.completionRate || 0
          const offset = circumference - (rate / 100) * circumference
          const isFull = rate === 100

          return (
            <button
              key={day.toString()}
              onClick={() => onDateSelect(day)}
              className={cn(
                "relative p-1 md:p-2 border-b border-r flex flex-col items-center justify-start transition-colors hover:bg-muted/50 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset",
                !isCurrentMonth && "bg-muted/10 opacity-50",
                isSelected && "bg-primary/5",
                // Every 7th cell doesn't need right border usually, but css grid gap is better. Here we rely on strict grid.
                idx % 7 === 6 && "border-r-0"
              )}
            >
              {isSelected && (
                <div className="absolute inset-0 border-2 border-primary pointer-events-none" />
              )}

              {/* Date & Ring */}
              <div className="relative w-10 h-10 flex items-center justify-center mt-1">
                {stats && !stats.isFuture && stats.totalExpected > 0 && (
                  <svg className="absolute inset-0 w-full h-full -rotate-90">
                    <circle
                      cx="20"
                      cy="20"
                      r={radius}
                      stroke="currentColor"
                      strokeWidth="3"
                      fill="transparent"
                      className="text-muted/30"
                    />
                    <circle
                      cx="20"
                      cy="20"
                      r={radius}
                      stroke="currentColor"
                      strokeWidth="3"
                      fill="transparent"
                      strokeDasharray={circumference}
                      strokeDashoffset={offset}
                      strokeLinecap="round"
                      className={cn(
                        isFull ? "text-green-500 drop-shadow-[0_0_2px_rgba(34,197,94,0.8)]" : "text-primary",
                        "transition-all duration-500 ease-out"
                      )}
                    />
                  </svg>
                )}
                <span
                  className={cn(
                    "text-sm font-medium z-10",
                    isCurrentToday && "bg-primary text-primary-foreground rounded-full w-7 h-7 flex items-center justify-center",
                    !isCurrentMonth && !isCurrentToday && "text-muted-foreground",
                    isCurrentMonth && !isCurrentToday && "text-foreground"
                  )}
                >
                  {format(day, "d")}
                </span>
              </div>

              {/* Dots / Indicators */}
              <div className="mt-auto flex flex-col items-center gap-1 w-full pb-1 h-[24px]">
                {stats && !stats.isFuture && stats.totalExpected > 0 ? (
                  <div className="flex flex-wrap items-center justify-center gap-[3px] px-1">
                    {/* Render up to 6 dots representing completed/missed habits */}
                    {Array.from({ length: Math.min(stats.completedCount, 6) }).map((_, i) => (
                      <div key={`c-${i}`} className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    ))}
                    {Array.from({ length: Math.min(stats.missedCount, 6 - Math.min(stats.completedCount, 6)) }).map((_, i) => (
                      <div key={`m-${i}`} className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                    ))}
                    {(stats.completedCount + stats.missedCount > 6) && (
                      <span className="text-[9px] text-muted-foreground leading-none ml-px">
                        +
                      </span>
                    )}
                  </div>
                ) : null}

                {/* Journal Indicator */}
                {stats?.hasJournal && (
                  stats.journalMood && JOURNAL_MOOD_MAP[stats.journalMood] ? (
                    <span className="text-[10px] leading-none" aria-label={`Mood: ${JOURNAL_MOOD_MAP[stats.journalMood].label}`}>
                      {JOURNAL_MOOD_MAP[stats.journalMood].emoji}
                    </span>
                  ) : (
                    <BookOpen className="h-3 w-3 text-blue-500/70" />
                  )
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
