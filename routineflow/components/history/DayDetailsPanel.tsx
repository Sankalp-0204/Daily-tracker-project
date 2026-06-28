"use client"

import * as React from "react"
import Link from "next/link"
import { format } from "date-fns"
import { CheckCircle2, CircleDashed, Clock, BookOpen, Smile, ArrowRight } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { JOURNAL_MOOD_MAP } from "@/lib/constants"
import type { HistoryDayStats, TimelineEvent } from "@/types"

interface DayDetailsPanelProps {
  selectedDate: Date
  stats: HistoryDayStats | undefined
  events: TimelineEvent[] // Pre-sorted chronologically
}

export function DayDetailsPanel({ selectedDate, stats, events }: DayDetailsPanelProps) {
  const completedEvents = events.filter((e) => e.isCompleted)
  const missedEvents = events.filter((e) => !e.isCompleted)

  return (
    <Card className="flex flex-col h-full border-0 sm:border">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl">
          {format(selectedDate, "EEEE, MMMM d, yyyy")}
        </CardTitle>
        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
          {stats && !stats.isFuture && stats.totalExpected > 0 ? (
            <>
              <div className="flex items-center">
                <CheckCircle2 className="mr-1.5 h-4 w-4 text-green-500" />
                <span className="font-medium text-foreground">{stats.completedCount}</span>
                <span className="ml-1">completed</span>
              </div>
              <div className="flex items-center">
                <CircleDashed className="mr-1.5 h-4 w-4 text-muted-foreground" />
                <span className="font-medium text-foreground">{stats.missedCount}</span>
                <span className="ml-1">missed</span>
              </div>
              <div className="flex items-center font-semibold text-primary ml-auto">
                {stats.completionRate}%
              </div>
            </>
          ) : stats?.isFuture ? (
            <span>Future date</span>
          ) : (
            <span>No habits tracked this day.</span>
          )}
        </div>
      </CardHeader>
      <Separator />
      
      <ScrollArea className="flex-1 p-4 sm:p-6">
        <div className="space-y-8">
          
          {/* Timeline Section */}
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
              Daily Timeline
            </h3>
            
            {events.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">No activities found.</p>
            ) : (
              <div className="space-y-0">
                {/* Completed */}
                {completedEvents.map((event, idx) => (
                  <div key={event.id} className="relative pl-6 pb-6 last:pb-0 group">
                    {/* Timeline line */}
                    {idx !== completedEvents.length - 1 && (
                      <div className="absolute left-[11px] top-6 bottom-0 w-px bg-border group-last:hidden" />
                    )}
                    {/* Timeline dot */}
                    <div className="absolute left-0 top-1.5 w-[22px] h-[22px] rounded-full border-2 border-background bg-green-500 flex items-center justify-center shadow-sm">
                      <CheckCircle2 className="w-3 h-3 text-white" />
                    </div>
                    
                    <div className="flex items-start justify-between bg-muted/30 p-3 rounded-lg border shadow-sm">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-lg shadow-inner"
                          style={{ backgroundColor: `${event.color}20`, color: event.color }}
                        >
                          {event.icon}
                        </div>
                        <div>
                          <p className="font-medium">{event.title}</p>
                          <p className="text-xs text-muted-foreground capitalize">{event.category}</p>
                        </div>
                      </div>
                      <div className="flex items-center text-xs text-muted-foreground bg-background px-2 py-1 rounded-full border shadow-sm">
                        <Clock className="w-3 h-3 mr-1" />
                        {event.time}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Missed */}
                {missedEvents.length > 0 && (
                  <div className="mt-8 pt-6 border-t relative">
                    <h4 className="text-sm font-medium text-muted-foreground mb-4 flex items-center">
                      <CircleDashed className="w-4 h-4 mr-2" />
                      Missed / Remaining
                    </h4>
                    <div className="space-y-3">
                      {missedEvents.map((event) => (
                        <div key={event.id} className="flex items-center gap-3 opacity-60">
                           <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-sm border"
                          >
                            {event.icon}
                          </div>
                          <div>
                            <p className="font-medium text-sm line-through decoration-muted-foreground/50">{event.title}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Placeholders */}
          <section className="space-y-4 pt-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Reflections
            </h3>
            
            {stats?.hasJournal ? (
              <Link 
                href={`/dashboard/journal/${stats.date}`}
                className="block group border rounded-lg p-4 bg-muted/10 hover:bg-muted/30 transition-colors shadow-sm"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    {stats.journalMood && JOURNAL_MOOD_MAP[stats.journalMood] ? (
                      <span className="text-2xl" aria-label={`Mood: ${JOURNAL_MOOD_MAP[stats.journalMood].label}`}>
                        {JOURNAL_MOOD_MAP[stats.journalMood].emoji}
                      </span>
                    ) : (
                      <BookOpen className="w-6 h-6 text-primary" />
                    )}
                    <div>
                      <p className="font-medium">{stats.journalTitle || "Journal Entry"}</p>
                      {stats.journalMood && (
                        <p className="text-xs text-muted-foreground">
                          {JOURNAL_MOOD_MAP[stats.journalMood]?.label || "Logged"}
                        </p>
                      )}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors group-hover:translate-x-0.5" />
                </div>
              </Link>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Link 
                  href={`/dashboard/journal/${format(selectedDate, "yyyy-MM-dd")}`}
                  className="border border-dashed rounded-lg p-4 flex flex-col items-center justify-center text-center gap-2 bg-muted/10 hover:bg-muted/30 transition-colors cursor-pointer group"
                >
                  <BookOpen className="w-6 h-6 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Journal Entry</p>
                    <p className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">Write reflection</p>
                  </div>
                </Link>
                <Link 
                  href={`/dashboard/journal/${format(selectedDate, "yyyy-MM-dd")}`}
                  className="border border-dashed rounded-lg p-4 flex flex-col items-center justify-center text-center gap-2 bg-muted/10 hover:bg-muted/30 transition-colors cursor-pointer group"
                >
                  <Smile className="w-6 h-6 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Daily Mood</p>
                    <p className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">Log your mood</p>
                  </div>
                </Link>
              </div>
            )}
          </section>

        </div>
      </ScrollArea>
    </Card>
  )
}
