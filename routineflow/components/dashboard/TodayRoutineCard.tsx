import { cn } from "@/lib/utils";
import type { TodayRoutine } from "@/types";

interface TodayRoutineCardProps {
  routine: TodayRoutine;
}

/**
 * Individual routine card for the "Today's Routines" list.
 * Shows color accent, name, task count, and a segmented completion bar.
 */
export function TodayRoutineCard({ routine }: TodayRoutineCardProps) {
  const { name, color, totalTasks, completedTasks, completionRate, tasks } =
    routine;

  return (
    <div className="group flex items-start gap-4 rounded-lg border bg-card p-4 hover:bg-accent/30 transition-colors duration-150">
      {/* Color accent dot */}
      <div
        className="mt-0.5 h-3 w-3 shrink-0 rounded-full ring-2 ring-offset-2 ring-offset-card"
        style={{ backgroundColor: color, "--tw-ring-color": color } as React.CSSProperties}
        aria-hidden="true"
      />

      {/* Content */}
      <div className="flex-1 min-w-0 space-y-2.5">
        {/* Name + ratio */}
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate font-medium text-foreground text-sm">{name}</p>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
            {completedTasks}/{totalTasks}
          </span>
        </div>

        {/* Segmented progress bar */}
        {totalTasks > 0 && (
          <div
            className="flex gap-0.5"
            role="progressbar"
            aria-valuenow={completionRate}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${completionRate}% complete`}
          >
            {tasks.map((task, i) => (
              <div
                key={task.id}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors duration-300",
                  task.completed
                    ? "bg-primary"
                    : "bg-muted"
                )}
                title={task.title}
              />
            ))}
          </div>
        )}

        {/* Completion label */}
        <p className="text-xs text-muted-foreground">
          {completionRate === 100
            ? "✓ All done!"
            : completedTasks === 0
            ? "Not started yet"
            : `${completionRate}% complete`}
        </p>
      </div>
    </div>
  );
}

export function TodayRoutineCardSkeleton() {
  return (
    <div className="flex items-start gap-4 rounded-lg border bg-card p-4 animate-pulse">
      <div className="mt-0.5 h-3 w-3 shrink-0 rounded-full bg-muted" />
      <div className="flex-1 space-y-2.5">
        <div className="flex justify-between">
          <div className="h-4 w-36 rounded bg-muted" />
          <div className="h-4 w-8 rounded bg-muted" />
        </div>
        <div className="flex gap-0.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-1.5 flex-1 rounded-full bg-muted" />
          ))}
        </div>
        <div className="h-3 w-20 rounded bg-muted" />
      </div>
    </div>
  );
}
