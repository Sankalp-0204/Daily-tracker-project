"use client";

import { useMemo } from "react";
import { format, subDays, eachDayOfInterval, startOfWeek, getDay, isSameDay, parseISO, isAfter, startOfDay } from "date-fns";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { TimeSeriesDataPoint } from "@/types";

interface HeatmapCalendarProps {
  timeSeries: TimeSeriesDataPoint[];
}

export function HeatmapCalendar({ timeSeries }: HeatmapCalendarProps) {
  const { weeks, monthLabels } = useMemo(() => {
    const today = startOfDay(new Date());
    const startDate = startOfWeek(subDays(today, 364)); // Roughly 52 weeks ago
    const days = eachDayOfInterval({ start: startDate, end: today });
    
    const weeksList: TimeSeriesDataPoint[][] = [];
    let currentWeek: TimeSeriesDataPoint[] = [];
    
    const monthLabelsList: { month: string; index: number }[] = [];
    let lastMonth = -1;

    days.forEach((day, i) => {
      // Find matching timeseries data if it exists
      const dateStr = format(day, "yyyy-MM-dd");
      const tsMatch = timeSeries.find(ts => ts.date === dateStr);
      
      const dayData = tsMatch || {
        date: dateStr,
        expected: 0,
        completed: 0,
        completionRate: 0,
        mood: null,
        energy: null,
        productivity: null,
      };

      currentWeek.push(dayData);
      
      // Track month labels (only add label if it's the first week of the month)
      const month = day.getMonth();
      if (month !== lastMonth && currentWeek.length === 1) {
        monthLabelsList.push({ month: format(day, "MMM"), index: weeksList.length });
        lastMonth = month;
      }

      if (currentWeek.length === 7) {
        weeksList.push(currentWeek);
        currentWeek = [];
      }
    });

    if (currentWeek.length > 0) {
      weeksList.push(currentWeek);
    }

    return { weeks: weeksList, monthLabels: monthLabelsList };
  }, [timeSeries]);

  const getColorClass = (ts: TimeSeriesDataPoint) => {
    const isFuture = isAfter(parseISO(ts.date), startOfDay(new Date()));
    if (isFuture) return "bg-transparent"; // Should not happen with current logic, but safe
    if (ts.expected === 0) return "bg-muted/30 dark:bg-muted/10";
    
    if (ts.completionRate === 0) return "bg-muted/80 dark:bg-muted/30";
    if (ts.completionRate < 40) return "bg-primary/30";
    if (ts.completionRate < 70) return "bg-primary/60";
    if (ts.completionRate < 100) return "bg-primary/80";
    return "bg-primary";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Activity Heatmap (Last 365 Days)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex overflow-x-auto pb-4 scrollbar-thin">
          <div className="min-w-max pr-4">
            {/* Months Row */}
            <div className="flex text-xs text-muted-foreground mb-2 h-4 relative">
              {monthLabels.map((label, i) => (
                <div 
                  key={i} 
                  className="absolute"
                  style={{ left: `${label.index * 14}px` }}
                >
                  {label.month}
                </div>
              ))}
            </div>

            {/* Grid */}
            <div className="flex gap-1">
              <TooltipProvider delay={100}>
                {weeks.map((week, wIndex) => (
                  <div key={wIndex} className="flex flex-col gap-1">
                    {week.map((day, dIndex) => (
                      <Tooltip key={dIndex}>
                        <TooltipTrigger 
                          render={
                            <div 
                              className={cn(
                                "w-2.5 h-2.5 rounded-sm transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary",
                                getColorClass(day)
                              )}
                            />
                          } 
                        />
                        <TooltipContent side="top" className="text-xs">
                          <p className="font-bold">{format(parseISO(day.date), "MMM d, yyyy")}</p>
                          <p>{day.completed} / {day.expected} habits ({day.completionRate}%)</p>
                          {day.mood && <p className="mt-1 text-muted-foreground capitalize">Mood: {day.mood}</p>}
                        </TooltipContent>
                      </Tooltip>
                    ))}
                  </div>
                ))}
              </TooltipProvider>
            </div>
            
            {/* Legend */}
            <div className="flex items-center justify-end gap-2 mt-4 text-xs text-muted-foreground">
              <span>Less</span>
              <div className="flex gap-1">
                <div className="w-2.5 h-2.5 rounded-sm bg-muted/30 dark:bg-muted/10" />
                <div className="w-2.5 h-2.5 rounded-sm bg-primary/30" />
                <div className="w-2.5 h-2.5 rounded-sm bg-primary/60" />
                <div className="w-2.5 h-2.5 rounded-sm bg-primary/80" />
                <div className="w-2.5 h-2.5 rounded-sm bg-primary" />
              </div>
              <span>More</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
