"use client";

import { Leaf, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HabitEmptyStateProps {
  onAdd: () => void;
  title?: string;
  description?: string;
}

export function HabitEmptyState({
  onAdd,
  title = "No habits found",
  description = "Create a habit to start tracking your daily progress.",
}: HabitEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed p-10 text-center animate-in fade-in zoom-in duration-300">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
        <Leaf className="h-8 w-8 text-primary" />
      </div>
      <h3 className="mb-2 text-lg font-semibold tracking-tight">{title}</h3>
      <p className="mb-6 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
      <Button onClick={onAdd}>
        <Plus className="mr-2 h-4 w-4" />
        Create Habit
      </Button>
    </div>
  );
}
