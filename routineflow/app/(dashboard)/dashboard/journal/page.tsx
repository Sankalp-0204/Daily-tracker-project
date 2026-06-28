import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Journal",
  description: "Your daily journal and reflections",
};

/**
 * /dashboard/journal — redirects to today's journal entry page.
 */
export default function JournalPage() {
  const today = format(new Date(), "yyyy-MM-dd");
  redirect(`${ROUTES.JOURNAL}/${today}`);
}
