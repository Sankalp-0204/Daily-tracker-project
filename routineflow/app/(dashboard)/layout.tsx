import type { Metadata } from "next";
import { Suspense } from "react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import { PageLoadingSpinner } from "@/components/common/LoadingSpinner";

export const metadata: Metadata = {
  title: {
    default: "Dashboard",
    template: "%s | Dashboard",
  },
};

/**
 * Dashboard layout — wraps all /(dashboard)/* pages.
 * Responsive:
 *   - lg+: fixed sidebar (w-64) + scrollable main column
 *   - <lg: header with Sheet drawer for navigation
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Main column */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top header */}
        <Header />

        {/* Page content with Suspense boundary */}
        <main
          id="dashboard-main"
          className="flex-1 overflow-y-auto"
        >
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <Suspense fallback={<PageLoadingSpinner />}>
              {children}
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
