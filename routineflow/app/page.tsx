import { redirect } from "next/navigation";
import { ROUTES } from "@/lib/constants";

/**
 * Root page — redirects to the dashboard.
 * Unauthenticated users will be redirected to /login by middleware.
 */
export default function RootPage() {
  redirect(ROUTES.DASHBOARD);
}
