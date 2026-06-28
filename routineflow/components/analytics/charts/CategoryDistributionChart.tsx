"use client";

import { useMemo } from "react";
import { Cell, Pie, PieChart } from "recharts";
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
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import type { HabitPerformance } from "@/types";

interface CategoryDistributionChartProps {
  data: HabitPerformance[];
}

export function CategoryDistributionChart({ data }: CategoryDistributionChartProps) {
  const chartData = useMemo(() => {
    const categoryMap: Record<string, number> = {};
    data.forEach((habit) => {
      categoryMap[habit.category] = (categoryMap[habit.category] || 0) + 1;
    });

    return Object.entries(categoryMap).map(([name, value]) => ({
      name,
      value,
    }));
  }, [data]);

  const chartConfig = useMemo(() => {
    const config: ChartConfig = {};
    const colors = [
      "hsl(var(--primary))",
      "hsl(var(--chart-1))",
      "hsl(var(--chart-2))",
      "hsl(var(--chart-3))",
      "hsl(var(--chart-4))",
      "hsl(var(--chart-5))",
    ];
    
    chartData.forEach((item, index) => {
      config[item.name.toLowerCase()] = {
        label: item.name,
        color: colors[index % colors.length],
      };
    });
    return config;
  }, [chartData]);

  if (chartData.length === 0) {
    return null;
  }

  return (
    <Card className="flex flex-col h-[400px]">
      <CardHeader className="pb-0">
        <CardTitle>Category Distribution</CardTitle>
        <CardDescription>Breakdown of active habits by category</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[300px] pb-0 [&_.recharts-pie-label-text]:fill-foreground"
        >
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent hideLabel />} />
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              innerRadius={60}
              strokeWidth={5}
              stroke="var(--background)"
            >
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={chartConfig[entry.name.toLowerCase()]?.color} 
                />
              ))}
            </Pie>
            <ChartLegend
              content={<ChartLegendContent />}
              className="mt-4 flex-wrap gap-2"
            />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
