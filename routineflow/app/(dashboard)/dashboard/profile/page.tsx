import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";

export const metadata: Metadata = {
  title: "Profile",
  description: "Manage your user profile.",
};

export default function ProfilePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Profile"
        description="Manage your personal information and account details."
      />
      <div className="rounded-xl border bg-card p-10 text-center shadow-sm">
        <p className="text-muted-foreground">Profile management coming soon.</p>
      </div>
    </div>
  );
}
