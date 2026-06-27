"use client";

import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TodayHabitsList } from "@/components/habits/TodayHabitsList";
import type { TodayHabit } from "@/types";
import { ROUTES } from "@/lib/constants";

export function DashboardHabits({ habits }: { habits: TodayHabit[] }) {
  const router = useRouter();

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">
          Today's Habits
        </h3>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
          onClick={() => router.push(ROUTES.HABITS)}
        >
          View All
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <TodayHabitsList
          initialHabits={habits}
          onEdit={(habit) => {
            // Edit from dashboard redirects to habits page
            router.push(ROUTES.HABITS);
          }}
          onAdd={() => {
            router.push(ROUTES.HABITS);
          }}
        />
      </div>
    </div>
  );
}
