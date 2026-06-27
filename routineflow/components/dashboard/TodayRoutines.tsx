import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { TodayRoutine } from "@/types";
import { TodayRoutineCard, TodayRoutineCardSkeleton } from "./TodayRoutineCard";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

interface TodayRoutinesProps {
  routines: TodayRoutine[];
}

/**
 * "Today's Routines" section on the dashboard.
 * Shows a list of active routines with completion progress.
 * Renders an empty state if the user has no routines yet.
 */
export function TodayRoutines({ routines }: TodayRoutinesProps) {
  const shouldReduceMotion = useReducedMotion();
  const today = formatDate(new Date(), {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <section aria-labelledby="today-routines-heading" className="space-y-4">
      {/* Section header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <h2
            id="today-routines-heading"
            className="text-sm font-semibold text-foreground"
          >
            Today&apos;s Routines
          </h2>
          <span className="text-xs text-muted-foreground">{today}</span>
        </div>

        <Link
          href={ROUTES.ROUTINES}
          className="text-xs text-primary hover:underline font-medium"
        >
          Manage routines →
        </Link>
      </div>

      {/* Routines list / empty state */}
      {routines.length === 0 ? (
        <EmptyRoutinesState />
      ) : (
        <motion.div
          className="space-y-3"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.06 } },
          }}
        >
          {routines.map((routine) => (
            <motion.div
              key={routine.id}
              variants={{
                hidden: { opacity: 0, x: shouldReduceMotion ? 0 : -8 },
                visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
              }}
            >
              <TodayRoutineCard routine={routine} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </section>
  );
}

function EmptyRoutinesState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed bg-muted/30 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
        <CalendarDays className="h-6 w-6 text-primary" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground">
          No routines yet
        </p>
        <p className="text-xs text-muted-foreground max-w-xs">
          Create your first routine to start tracking your daily habits and building consistency.
        </p>
      </div>
      <Button size="sm" render={<Link href={ROUTES.ROUTINES} />} id="create-first-routine-btn">
        Create your first routine
      </Button>
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

export function TodayRoutinesSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="h-4 w-40 rounded bg-muted animate-pulse" />
        <div className="h-4 w-24 rounded bg-muted animate-pulse" />
      </div>
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <TodayRoutineCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
