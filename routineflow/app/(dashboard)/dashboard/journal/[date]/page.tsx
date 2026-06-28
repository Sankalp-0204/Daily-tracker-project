import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { format, isValid, parseISO } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { getJournalEntry } from "@/lib/supabase/queries";
import { JournalEditor } from "@/components/journal/JournalEditor";
import { ROUTES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Journal Entry",
};

interface PageProps {
  params: Promise<{ date: string }>;
}

export default async function JournalDatePage({ params }: PageProps) {
  const { date } = await params;

  // Validate date format (YYYY-MM-DD)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    notFound();
  }

  // Ensure it's a real date
  const parsedDate = parseISO(date);
  if (!isValid(parsedDate)) {
    notFound();
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(ROUTES.LOGIN);
  }

  // Fetch existing entry if any
  const { data: entry } = await getJournalEntry(supabase, date, user.id);

  return (
    <div className="mx-auto max-w-4xl h-full flex flex-col pt-4">
      <div className="flex-1 bg-card border rounded-xl shadow-sm p-4 sm:p-8 overflow-hidden h-[calc(100vh-140px)]">
        <JournalEditor date={date} initialEntry={entry} />
      </div>
    </div>
  );
}
