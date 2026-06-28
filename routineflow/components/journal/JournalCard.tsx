import Link from "next/link";
import { format, parseISO } from "date-fns";
import { BookOpen, PenLine, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JOURNAL_MOOD_MAP } from "@/lib/constants";
import type { JournalEntry, JournalMood } from "@/types";

interface JournalCardProps {
  /** Today's journal entry, or null if not yet written */
  todayEntry: JournalEntry | null;
  /** Recent entries for the Recent Entries list */
  recentEntries: Pick<JournalEntry, "id" | "date" | "title" | "mood" | "created_at">[];
  journalStreak: number;
  todayDateStr: string; // YYYY-MM-DD
}

export function JournalCard({
  todayEntry,
  recentEntries,
  journalStreak,
  todayDateStr,
}: JournalCardProps) {
  const todayMoodMeta = todayEntry?.mood
    ? JOURNAL_MOOD_MAP[todayEntry.mood as JournalMood]
    : null;

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Today&apos;s Journal</h3>
        <div className="flex items-center gap-2">
          {journalStreak > 0 && (
            <span className="text-xs text-orange-500 font-medium" title="Journal streak">
              🔥 {journalStreak}d
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
            render={<Link href="/dashboard/journal" />}
          >
            View All
          </Button>
        </div>
      </div>

      {/* Today CTA or Quick View */}
      <Link
        href={`/dashboard/journal/${todayDateStr}`}
        className="group rounded-xl border bg-gradient-to-br from-card to-muted/30 p-4 flex flex-col gap-3 hover:shadow-md transition-shadow duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        aria-label={todayEntry ? "Edit today's journal entry" : "Write today's reflection"}
      >
        {todayEntry ? (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {todayMoodMeta && (
                  <span className="text-xl" aria-label={`Mood: ${todayMoodMeta.label}`}>
                    {todayMoodMeta.emoji}
                  </span>
                )}
                <div>
                  <p className="text-sm font-semibold text-foreground line-clamp-1">
                    {todayEntry.title || "Untitled entry"}
                  </p>
                  {todayMoodMeta && (
                    <p className="text-xs text-muted-foreground">{todayMoodMeta.label}</p>
                  )}
                </div>
              </div>
              <PenLine className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            {todayEntry.content && (
              <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                {todayEntry.content}
              </p>
            )}
          </>
        ) : (
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Write Today&apos;s Reflection</p>
                <p className="text-xs text-muted-foreground">Capture your thoughts and mood</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors group-hover:translate-x-0.5" />
          </div>
        )}
      </Link>

      {/* Recent Entries */}
      {recentEntries.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Recent Entries
          </p>
          {recentEntries.slice(0, 3).map((entry) => {
            const moodMeta = entry.mood ? JOURNAL_MOOD_MAP[entry.mood as JournalMood] : null;
            return (
              <Link
                key={entry.id}
                href={`/dashboard/journal/${entry.date}`}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted/50 transition-colors group"
              >
                <span className="text-sm w-6 text-center" aria-hidden="true">
                  {moodMeta?.emoji ?? "📓"}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">
                    {entry.title || format(parseISO(entry.date), "MMMM d")}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {format(parseISO(entry.date), "EEE, MMM d")}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
