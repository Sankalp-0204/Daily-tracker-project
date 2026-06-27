import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Tasks",
  description: "Manage your individual tasks.",
};

export default function TasksPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Tasks"
        description="View and organize your individual tasks across all routines."
      >
        <Button size="sm">+ New Task</Button>
      </PageHeader>
      <div className="rounded-xl border bg-card p-10 text-center shadow-sm">
        <p className="text-muted-foreground">Tasks list coming soon in Phase 2.</p>
      </div>
    </div>
  );
}
