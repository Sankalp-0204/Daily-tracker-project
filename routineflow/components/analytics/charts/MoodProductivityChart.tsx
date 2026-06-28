"use client";

import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { TimeSeriesDataPoint } from "@/types";

interface MoodProductivityChartProps {
  data: TimeSeriesDataPoint[];
}

const chartConfig = {
  completionRate: {
    label: "Avg Completion %",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export function MoodProductivityChart({ data }: MoodProductivityChartProps) {
  const chartData = useMemo(() => {
    // Group by mood
    const moodGroups: Record<string, { totalRate: number; count: number }> = {};
    
    data.forEach((ts) => {
      if (ts.mood) {
        if (!moodGroups[ts.mood]) {
          moodGroups[ts.mood] = { totalRate: 0, count: 0 };
        }
        moodGroups[ts.mood].totalRate += ts.completionRate;
        moodGroups[ts.mood].count += 1;
      }
    });

    return Object.entries(moodGroups).map(([mood, stats]) => ({
      mood: mood.charAt(0).toUpperCase() + mood.slice(1), // Capitalize
      completionRate: Math.round(stats.totalRate / stats.count),
    })).sort((a, b) => b.completionRate - a.completionRate);
  }, [data]);

  if (chartData.length === 0) {
    return (
      <Card className="flex flex-col h-[400px]">
        <CardHeader>
          <CardTitle>Mood & Habit Consistency</CardTitle>
          <CardDescription>Not enough journal data to show correlations.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col h-[400px]">
      <CardHeader>
        <CardTitle>Mood & Habit Consistency</CardTitle>
        <CardDescription>Average habit completion % across different moods</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <BarChart
            data={chartData}
            margin={{
              left: -20,
              right: 12,
              top: 12,
              bottom: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="mood"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `${value}%`}
              domain={[0, 100]}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent />}
            />
            <Bar
              dataKey="completionRate"
              fill="var(--color-completionRate)"
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
