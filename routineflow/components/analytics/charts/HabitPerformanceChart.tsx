"use client";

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
import type { HabitPerformance } from "@/types";

interface HabitPerformanceChartProps {
  data: HabitPerformance[];
}

const chartConfig = {
  completionRate: {
    label: "Completion %",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export function HabitPerformanceChart({ data }: HabitPerformanceChartProps) {
  if (data.length === 0) {
    return null;
  }

  // Sort by completion rate descending
  const sortedData = [...data].sort((a, b) => b.completionRate - a.completionRate);

  return (
    <Card className="flex flex-col h-[400px]">
      <CardHeader>
        <CardTitle>Habit Performance</CardTitle>
        <CardDescription>Completion rates for individual habits</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <BarChart
            data={sortedData}
            layout="vertical"
            margin={{
              left: 40,
              right: 20,
              top: 10,
              bottom: 10,
            }}
          >
            <CartesianGrid horizontal={false} />
            <XAxis 
              type="number" 
              hide 
              domain={[0, 100]} 
            />
            <YAxis
              dataKey="title"
              type="category"
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              tickFormatter={(value) => value.length > 12 ? value.substring(0, 10) + '...' : value}
              style={{ fontSize: "12px", fill: "hsl(var(--muted-foreground))" }}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Bar
              dataKey="completionRate"
              fill="var(--color-completionRate)"
              radius={[0, 4, 4, 0]}
              barSize={20}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
