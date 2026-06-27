import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your app preferences and settings.",
};

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Settings"
        description="Manage your application preferences and settings."
      />
      <div className="rounded-xl border bg-card p-10 text-center shadow-sm">
        <p className="text-muted-foreground">Settings options coming soon.</p>
      </div>
    </div>
  );
}
