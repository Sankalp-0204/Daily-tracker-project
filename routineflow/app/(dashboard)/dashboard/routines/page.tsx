import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Routines",
  description: "Manage your daily routines.",
};

export default function RoutinesPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Routines"
        description="Manage and organize your daily routines here."
      >
        <Button size="sm">+ New Routine</Button>
      </PageHeader>
      <div className="rounded-xl border bg-card p-10 text-center shadow-sm">
        <p className="text-muted-foreground">Routines list coming soon in Phase 2.</p>
      </div>
    </div>
  );
}
