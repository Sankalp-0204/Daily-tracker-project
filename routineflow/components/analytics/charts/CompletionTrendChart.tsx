"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { format, parseISO } from "date-fns";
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

interface CompletionTrendChartProps {
  data: TimeSeriesDataPoint[];
}

const chartConfig = {
  completionRate: {
    label: "Completion Rate (%)",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export function CompletionTrendChart({ data }: CompletionTrendChartProps) {
  // Only show days where at least 1 habit was expected
  const filteredData = data.filter((d) => d.expected > 0);

  if (filteredData.length === 0) {
    return (
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>Completion Trend</CardTitle>
          <CardDescription>No data available for this period.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col h-[400px]">
      <CardHeader>
        <CardTitle>Completion Trend</CardTitle>
        <CardDescription>Your daily habit completion percentage</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <AreaChart
            data={filteredData}
            margin={{
              left: -20,
              right: 12,
              top: 12,
              bottom: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => format(parseISO(value), "MMM d")}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `${value}%`}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent />}
            />
            <defs>
              <linearGradient id="fillCompletion" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-completionRate)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-completionRate)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <Area
              dataKey="completionRate"
              type="monotone"
              fill="url(#fillCompletion)"
              fillOpacity={0.4}
              stroke="var(--color-completionRate)"
              strokeWidth={2}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
