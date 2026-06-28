"use client";

import { useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnalyticsOverview } from "@/components/analytics/AnalyticsOverview";
import { HeatmapCalendar } from "@/components/analytics/HeatmapCalendar";
import { CompletionTrendChart } from "@/components/analytics/charts/CompletionTrendChart";
import { HabitPerformanceChart } from "@/components/analytics/charts/HabitPerformanceChart";
import { CategoryDistributionChart } from "@/components/analytics/charts/CategoryDistributionChart";
import { MoodProductivityChart } from "@/components/analytics/charts/MoodProductivityChart";
import type { AnalyticsData, TimeSeriesDataPoint } from "@/types";

interface AnalyticsClientProps {
  data: AnalyticsData;
  fullTimeSeries: TimeSeriesDataPoint[];
  range: string;
}

export function AnalyticsClient({ data, fullTimeSeries, range }: AnalyticsClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const handleRangeChange = (value: string) => {
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("range", value);
      router.push(`/dashboard/analytics?${params.toString()}`);
    });
  };

  return (
    <div className="space-y-8">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">Gain insights into your habits and well-being.</p>
        </div>
        <Tabs value={range} onValueChange={handleRangeChange} className="w-full md:w-auto">
          <TabsList className="grid w-full grid-cols-4 md:flex">
            <TabsTrigger value="7d">7D</TabsTrigger>
            <TabsTrigger value="30d">30D</TabsTrigger>
            <TabsTrigger value="90d">90D</TabsTrigger>
            <TabsTrigger value="365d">1Y</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className={isPending ? "opacity-50 pointer-events-none transition-opacity" : "transition-opacity"}>
        {/* Overview */}
        <AnalyticsOverview stats={data.overview} />

        {/* Heatmap */}
        <HeatmapCalendar timeSeries={fullTimeSeries} />

        {/* Charts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <CompletionTrendChart data={data.timeSeries} />
          <HabitPerformanceChart data={data.habitStats.performances} />
          <MoodProductivityChart data={data.timeSeries} />
          <CategoryDistributionChart data={data.habitStats.performances} />
        </div>
      </div>
    </div>
  );
}
