"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TodayHabitsList } from "@/components/habits/TodayHabitsList";
import { ArchivedHabitsList } from "@/components/habits/ArchivedHabitsList";
import { HabitStats } from "@/components/habits/HabitStats";
import { HabitFormDialog } from "@/components/habits/HabitFormDialog";
import type { Habit, TodayHabit } from "@/types";
import type { DashboardHabitStats } from "@/lib/supabase/queries";
import type { HabitFormData } from "@/lib/validations";

interface HabitsClientProps {
  todayHabits: TodayHabit[];
  archivedHabits: Habit[];
  stats: DashboardHabitStats;
}

export default function HabitsClient({
  todayHabits,
  archivedHabits,
  stats,
}: HabitsClientProps) {
  const router = useRouter();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOpenCreate = () => {
    setEditingHabit(undefined);
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (data: HabitFormData) => {
    setIsSubmitting(true);
    try {
      const url = editingHabit 
        ? `/api/habits/${editingHabit.id}` 
        : "/api/habits";
      
      const method = editingHabit ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to save habit");
      }

      toast.success(
        editingHabit ? "Habit updated successfully" : "Habit created successfully"
      );
      
      setIsDialogOpen(false);
      router.refresh();
    } catch (error) {
      toast.error("Failed to save habit. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Stats */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Habits</h1>
          <p className="text-muted-foreground">
            Track your daily habits and build better routines.
          </p>
        </div>
        <Button onClick={handleOpenCreate} className="w-full md:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          Create Habit
        </Button>
      </div>

      <HabitStats stats={stats} />

      {/* Tabs for Active/Archived */}
      <Tabs defaultValue="today" className="space-y-6">
        <TabsList>
          <TabsTrigger value="today">Today</TabsTrigger>
          <TabsTrigger value="archived">Archived</TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-4 outline-none">
          <TodayHabitsList 
            initialHabits={todayHabits} 
            onEdit={handleOpenEdit} 
            onAdd={handleOpenCreate}
          />
        </TabsContent>

        <TabsContent value="archived" className="space-y-4 outline-none">
          <ArchivedHabitsList initialHabits={archivedHabits} />
        </TabsContent>
      </Tabs>

      {/* Form Dialog */}
      <HabitFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        habit={editingHabit}
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      />
    </div>
  );
}
