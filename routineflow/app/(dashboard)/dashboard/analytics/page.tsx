import { redirect } from "next/navigation";
import { format, subDays } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { getAllUserAnalyticsData } from "@/lib/supabase/queries";
import { generateAnalyticsData } from "@/lib/analytics";
import { AnalyticsClient } from "./client";

export const metadata = {
  title: "Analytics - RoutineFlow",
  description: "Gain insights into your habits and well-being.",
};

interface AnalyticsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function AnalyticsPage(props: AnalyticsPageProps) {
  const searchParams = await props.searchParams;
  const supabase = await createClient();

  // 1. Get Session
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  // 2. Parse Date Range
  let rangeParam = "30d";
  if (typeof searchParams.range === "string") {
    rangeParam = searchParams.range;
  }

  let days = 30;
  if (rangeParam === "7d") days = 7;
  else if (rangeParam === "90d") days = 90;
  else if (rangeParam === "365d") days = 365;

  const endDate = new Date(); // Today
  const startDate = subDays(endDate, days - 1); // e.g. last 7 days includes today

  const endDateStr = format(endDate, "yyyy-MM-dd");
  
  // For the heatmap (which always shows 1Y), we need to fetch up to a year of data 
  // regardless of the currently selected "trend" date range filter.
  // Wait, if the filter is 7D, we only show 7 days of charts, but the Heatmap always needs 365 days.
  // Let's fetch 365 days of data for the heatmap, and calculate stats based on the selected range.
  const fetchStartDate = subDays(endDate, 364);
  const fetchStartDateStr = format(fetchStartDate, "yyyy-MM-dd");

  const { data: rawData, error } = await getAllUserAnalyticsData(
    supabase,
    fetchStartDateStr,
    endDateStr,
    user.id
  );

  if (error || !rawData) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-center">
        <h2 className="text-2xl font-bold tracking-tight">Failed to load analytics</h2>
        <p className="text-muted-foreground mt-2">{error?.message || "Unknown error occurred."}</p>
      </div>
    );
  }

  // 3. Generate calculations
  // We pass the full 365 days of data to generateAnalyticsData,
  // but wait, `generateAnalyticsData` calculates overview based on the provided start/end dates.
  // If we pass 365 days, all stats will be for 365 days.
  // Let's use `startDate` for the analytics stats, but pass full 365 days?
  // We should probably just pass `startDate` to generateAnalyticsData so charts & overview are bounded.
  // For the heatmap, we will just use the full 365 days.
  
  // Actually, generateAnalyticsData calculates timeSeries between `startDate` and `endDate`.
  const fullAnalytics = generateAnalyticsData(
    rawData.habits,
    rawData.completions,
    rawData.journals,
    fetchStartDate, // 1 Year
    endDate
  );

  const rangedAnalytics = generateAnalyticsData(
    rawData.habits,
    rawData.completions,
    rawData.journals,
    startDate, // Selected Range
    endDate
  );

  // We merge them: Use rangedAnalytics for Overview and Charts, but use fullAnalytics.timeSeries for the Heatmap.
  const finalData = {
    ...rangedAnalytics,
    timeSeries: fullAnalytics.timeSeries // Pass full 365 days, the charts will just use what they are given?
    // Wait, the charts use timeSeries. If we pass 365 days to charts, they will show 365 days!
  };

  // We need to keep a separate fullTimeSeries for the Heatmap.
  // Let's inject it into finalData.
  const assembledData = {
    ...rangedAnalytics,
    // Swap timeSeries back to ranged for charts, we'll pass full to heatmap specially, 
    // or just let heatmap slice the 365 days from a separate prop?
    // Let's modify AnalyticsData type or just pass it as `fullTimeSeries` in `client.tsx`?
  };

  // Wait, let's just use `fullAnalytics.timeSeries` ONLY in the heatmap.
  // So we pass BOTH. Let's update `client.tsx` to accept `fullTimeSeries`.

  return (
    <AnalyticsClient 
      data={rangedAnalytics} 
      fullTimeSeries={fullAnalytics.timeSeries}
      range={rangeParam} 
    />
  );
}
