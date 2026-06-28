"use client";


import * as LucideIcons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TodayHabit, Habit } from "@/types";
import { HabitProgressRing } from "./HabitProgressRing";
import { HabitActions } from "./HabitActions";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, Check } from "lucide-react";

interface HabitCardProps {
  habit: TodayHabit | Habit;
  isToday?: boolean;
  onEdit: (habit: Habit) => void;
  onArchiveToggle: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
  onCompletionToggle?: (habit: TodayHabit, newCount: number) => void;
  isUpdating?: boolean;
}

export function HabitCard({
  habit,
  isToday = false,
  onEdit,
  onArchiveToggle,
  onDelete,
  onCompletionToggle,
  isUpdating = false,
}: HabitCardProps) {
  // Safe cast since we render conditionally based on isToday
  const todayHabit = habit as TodayHabit;
  const isCompleted = isToday ? todayHabit.isCompleted : false;
  const count = isToday ? todayHabit.todayCount : 0;
  const target = habit.goal.target;
  const type = habit.goal.type;
  
  const IconComponent = (LucideIcons[habit.icon as keyof typeof LucideIcons] || LucideIcons.Star) as LucideIcon;

  const handleIncrement = () => {
    if (isUpdating || !onCompletionToggle || !isToday) return;
    const newCount = Math.min(count + 1, target);
    onCompletionToggle(todayHabit, newCount);
  };

  const handleDecrement = () => {
    if (isUpdating || !onCompletionToggle || !isToday) return;
    const newCount = Math.max(count - 1, 0);
    onCompletionToggle(todayHabit, newCount);
  };

  const handleToggleBinary = () => {
    if (isUpdating || !onCompletionToggle || !isToday) return;
    onCompletionToggle(todayHabit, isCompleted ? 0 : 1);
  };

  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between gap-4 rounded-2xl border bg-card p-4 transition-all sm:flex-row sm:items-center sm:p-5",
        isCompleted && "bg-muted/30",
        habit.is_archived && "opacity-60 grayscale"
      )}
    >
      <div className="flex items-center gap-4">
        {/* Left Side: Progress Ring (Clickable for Binary) */}
        <button
          onClick={type === "binary" ? handleToggleBinary : undefined}
          disabled={type !== "binary" || habit.is_archived || isUpdating}
          className={cn(
            "relative flex shrink-0 items-center justify-center rounded-full transition-transform",
            type === "binary" && !habit.is_archived && "hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            isUpdating && "opacity-50 cursor-not-allowed"
          )}
        >
          <HabitProgressRing
            progress={isToday ? todayHabit.completionRate : 0}
            color={habit.color}
            goalType={type}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            {isCompleted ? (
              <Check className="h-5 w-5" style={{ color: habit.color }} />
            ) : (
              <IconComponent className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-foreground" />
            )}
          </div>
        </button>

        {/* Center: Details */}
        <div className="flex flex-1 flex-col">
          <div className="flex items-center gap-2">
            <h3 className={cn("font-medium", isCompleted && "text-muted-foreground line-through")}>
              {habit.title}
            </h3>
            {habit.priority === "high" && (
              <Badge variant="outline" className="border-rose-200 text-rose-600 bg-rose-50 px-1.5 py-0 text-[10px] uppercase">
                High
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            {type === "binary" ? (
              <span className="capitalize">{habit.goal.unit}</span>
            ) : (
              <span>
                {isToday ? `${count} / ${target}` : target} {habit.goal.unit}
              </span>
            )}
            {habit.reminder_time && ` • 🔔 ${habit.reminder_time}`}
          </p>
        </div>
      </div>

      {/* Right Side: Actions (Count/Duration controls + Menu) */}
      <div className="flex items-center justify-end gap-2 sm:shrink-0">
        {/* Quick controls for count/duration */}
        {isToday && type !== "binary" && !habit.is_archived && (
          <div className="flex items-center rounded-full border bg-background px-1 py-1 mr-2 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
            <button
              onClick={handleDecrement}
              disabled={count === 0 || isUpdating}
              className="flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-6 text-center text-xs font-medium">{count}</span>
            <button
              onClick={handleIncrement}
              disabled={count >= target || isUpdating}
              className="flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        )}

        <HabitActions
          habit={habit}
          onEdit={onEdit}
          onArchiveToggle={onArchiveToggle}
          onDelete={onDelete}
          disabled={isUpdating}
        />
      </div>
    </div>
  );
}
