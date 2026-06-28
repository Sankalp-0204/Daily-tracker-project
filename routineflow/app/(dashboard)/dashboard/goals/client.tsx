"use client";

import { GoalsList } from "@/components/goals/GoalsList";
import type { GoalWithProgress, Habit } from "@/types";

interface GoalsClientProps {
  initialGoals: GoalWithProgress[];
  availableHabits: Habit[];
}

export function GoalsClient({ initialGoals, availableHabits }: GoalsClientProps) {
  return (
    <GoalsList 
      initialGoals={initialGoals} 
      availableHabits={availableHabits} 
    />
  );
}
