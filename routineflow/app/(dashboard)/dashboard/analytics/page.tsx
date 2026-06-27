import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";

export const metadata: Metadata = {
  title: "Analytics",
  description: "View your routine analytics and progress.",
};

export default function AnalyticsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Analytics"
        description="Track your progress and completion rates over time."
      />
      <div className="rounded-xl border bg-card p-10 text-center shadow-sm">
        <p className="text-muted-foreground">Detailed analytics coming soon in Phase 3.</p>
      </div>
    </div>
  );
}
