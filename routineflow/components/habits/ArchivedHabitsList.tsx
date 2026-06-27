"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import type { Habit } from "@/types";
import { HabitCard } from "./HabitCard";
import { HabitCardSkeleton } from "./HabitCardSkeleton";
import { HabitEmptyState } from "./HabitEmptyState";

interface ArchivedHabitsListProps {
  initialHabits: Habit[];
}

export function ArchivedHabitsList({ initialHabits }: ArchivedHabitsListProps) {
  const router = useRouter();
  const [habits, setHabits] = useState<Habit[]>(initialHabits);

  const handleRestore = async (habit: Habit) => {
    try {
      const response = await fetch(`/api/habits/${habit.id}/archive`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore" }),
      });

      if (!response.ok) throw new Error("Failed to restore habit");
      
      setHabits((current) => current.filter((h) => h.id !== habit.id));
      toast.success("Habit restored");
      router.refresh();
    } catch (error) {
      toast.error("Failed to restore habit");
    }
  };

  const handleDelete = async (habit: Habit) => {
    try {
      const response = await fetch(`/api/habits/${habit.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete habit");
      
      setHabits((current) => current.filter((h) => h.id !== habit.id));
      toast.success("Habit deleted forever");
      router.refresh();
    } catch (error) {
      toast.error("Failed to delete habit");
    }
  };

  if (habits.length === 0) {
    return (
      <HabitEmptyState
        title="No archived habits"
        description="When you archive a habit, it will appear here."
        onAdd={() => {
          // This is a dummy function as we don't add from the archive view
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {habits.map((habit) => (
        <HabitCard
          key={habit.id}
          habit={habit}
          isToday={false} // Archived habits don't show today's progress
          onEdit={() => {}} // Can't edit archived
          onArchiveToggle={handleRestore}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}

export function ArchivedHabitsListSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2].map((i) => (
        <HabitCardSkeleton key={i} />
      ))}
    </div>
  );
}
