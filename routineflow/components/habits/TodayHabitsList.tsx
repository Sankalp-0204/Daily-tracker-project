"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import type { TodayHabit, Habit } from "@/types";
import { HabitCard } from "./HabitCard";
import { HabitCardSkeleton } from "./HabitCardSkeleton";
import { HabitEmptyState } from "./HabitEmptyState";

interface TodayHabitsListProps {
  initialHabits: TodayHabit[];
  onEdit: (habit: Habit) => void;
  onAdd: () => void;
}

export function TodayHabitsList({
  initialHabits,
  onEdit,
  onAdd,
}: TodayHabitsListProps) {
  const router = useRouter();
  const [habits, setHabits] = useState<TodayHabit[]>(initialHabits);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleCompletionToggle = async (habit: TodayHabit, newCount: number) => {
    // Optimistic UI update
    const prevHabits = [...habits];
    
    setHabits((current) =>
      current.map((h) => {
        if (h.id === habit.id) {
          const target = (h.goal as unknown as { target?: number }).target || 1;
          return {
            ...h,
            todayCount: newCount,
            isCompleted: newCount >= target,
            completionRate: Math.min(100, Math.round((newCount / target) * 100)),
          };
        }
        return h;
      })
    );

    setUpdatingId(habit.id);
    const today = new Date().toISOString().split("T")[0];

    try {
      const response = await fetch("/api/habits/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          habit_id: habit.id,
          date: today,
          count: newCount,
        }),
      });

      if (!response.ok) throw new Error("Failed to update habit completion");
      router.refresh(); // Sync server state (dashboard stats)
    } catch {
      toast.error("Failed to update habit");
      setHabits(prevHabits); // Rollback
    } finally {
      setUpdatingId(null);
    }
  };

  const handleArchive = async (habit: Habit) => {
    try {
      const response = await fetch(`/api/habits/${habit.id}/archive`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "archive" }),
      });

      if (!response.ok) throw new Error("Failed to archive habit");
      
      setHabits((current) => current.filter((h) => h.id !== habit.id));
      toast.success("Habit archived");
      router.refresh();
    } catch {
      toast.error("Failed to archive habit");
    }
  };

  const handleDelete = async (habit: Habit) => {
    try {
      const response = await fetch(`/api/habits/${habit.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete habit");
      
      setHabits((current) => current.filter((h) => h.id !== habit.id));
      toast.success("Habit deleted");
      router.refresh();
    } catch {
      toast.error("Failed to delete habit");
    }
  };

  if (habits.length === 0) {
    return <HabitEmptyState onAdd={onAdd} />;
  }

  // Separate completed and uncompleted
  const uncompleted = habits.filter((h) => !h.isCompleted);
  const completed = habits.filter((h) => h.isCompleted);

  return (
    <div className="space-y-6">
      {uncompleted.length > 0 && (
        <div className="space-y-4">
          {uncompleted.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              isToday={true}
              onEdit={onEdit}
              onArchiveToggle={handleArchive}
              onDelete={handleDelete}
              onCompletionToggle={handleCompletionToggle}
              isUpdating={updatingId === habit.id}
            />
          ))}
        </div>
      )}

      {completed.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />
            <h4 className="text-sm font-medium text-muted-foreground">
              Completed ({completed.length})
            </h4>
            <div className="h-px flex-1 bg-border" />
          </div>
          <div className="space-y-4 opacity-80 transition-opacity hover:opacity-100">
            {completed.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                isToday={true}
                onEdit={onEdit}
                onArchiveToggle={handleArchive}
                onDelete={handleDelete}
                onCompletionToggle={handleCompletionToggle}
                isUpdating={updatingId === habit.id}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function TodayHabitsListSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <HabitCardSkeleton key={i} />
      ))}
    </div>
  );
}
