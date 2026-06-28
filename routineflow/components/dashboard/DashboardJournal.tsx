import { JournalCard } from "@/components/journal/JournalCard";
import { createClient } from "@/lib/supabase/server";
import { getJournalEntry, getRecentJournalEntries } from "@/lib/supabase/queries";
import { format } from "date-fns";
import type { JournalEntry } from "@/types";

export async function DashboardJournal() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const todayStr = format(new Date(), "yyyy-MM-dd");

  const [todayRes, recentRes] = await Promise.all([
    getJournalEntry(supabase, todayStr, user.id),
    getRecentJournalEntries(supabase, 4, user.id),
  ]);

  const todayEntry = todayRes.data ?? null;
  const recentEntries = recentRes.data ?? [];

  // Calculate streak: count consecutive days backwards from today with entries
  const entryDates = new Set(recentEntries.map((e) => e.date));
  let streak = 0;
  const now = new Date();
  for (let i = 0; i < 30; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dStr = format(d, "yyyy-MM-dd");
    if (entryDates.has(dStr)) {
      streak++;
    } else {
      break;
    }
  }

  // Filter recent entries to exclude today (shown separately above)
  const filteredRecent = recentEntries
    .filter((e) => e.date !== todayStr)
    .slice(0, 3);

  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <JournalCard
        todayEntry={todayEntry as JournalEntry | null}
        recentEntries={filteredRecent}
        journalStreak={streak}
        todayDateStr={todayStr}
      />
    </div>
  );
}
