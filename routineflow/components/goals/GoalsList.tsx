"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { GoalCard } from "./GoalCard";
import { GoalForm } from "./GoalForm";
import type { GoalWithProgress, Habit } from "@/types";

interface GoalsListProps {
  initialGoals: GoalWithProgress[];
  availableHabits: Habit[];
}

export function GoalsList({ initialGoals, availableHabits }: GoalsListProps) {
  const [goals, setGoals] = useState<GoalWithProgress[]>(initialGoals);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<GoalWithProgress | undefined>();

  const activeGoals = goals.filter((g) => g.status !== "archived" && !g.deleted_at);

  const handleSuccess = (savedGoal: GoalWithProgress) => {
    // Check if we are updating or inserting
    const isUpdate = goals.some((g) => g.id === savedGoal.id);
    
    // Calculate progress optimistically or leave it empty so next refresh fetches it
    // We can merge existing progress if it's an update, or default 0s if new
    const goalWithProgress: GoalWithProgress = {
      ...savedGoal,
      progress: savedGoal.progress || {
        currentValue: 0,
        percentage: 0,
        remainingValue: savedGoal.target_value,
        isCompleted: false,
        estimatedCompletionDate: null,
      },
    };

    if (isUpdate) {
      setGoals((prev) => prev.map((g) => (g.id === savedGoal.id ? goalWithProgress : g)));
    } else {
      setGoals((prev) => [goalWithProgress, ...prev]);
    }

    setIsFormOpen(false);
    setEditingGoal(undefined);
  };

  const handleEdit = (goal: GoalWithProgress) => {
    setEditingGoal(goal);
    setIsFormOpen(true);
  };

  const handleArchive = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const handleDelete = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight">Active Goals</h2>
        
        <Dialog 
          open={isFormOpen} 
          onOpenChange={(open) => {
            setIsFormOpen(open);
            if (!open) setEditingGoal(undefined);
          }}
        >
          <DialogTrigger render={
            <Button>
              <Plus className="mr-2 h-4 w-4" /> New Goal
            </Button>
          } />
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingGoal ? "Edit Goal" : "Create New Goal"}</DialogTitle>
            </DialogHeader>
            <GoalForm 
              initialData={editingGoal} 
              availableHabits={availableHabits}
              onSuccess={handleSuccess}
              onCancel={() => {
                setIsFormOpen(false);
                setEditingGoal(undefined);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {activeGoals.length === 0 ? (
        <div className="text-center py-12 border rounded-lg bg-muted/20 border-dashed">
          <h3 className="text-lg font-medium">No active goals</h3>
          <p className="text-muted-foreground mt-1">Set a goal to start tracking your progress.</p>
          <Button 
            variant="outline" 
            className="mt-4"
            onClick={() => setIsFormOpen(true)}
          >
            Create Goal
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {activeGoals.map((goal) => (
              <GoalCard 
                key={goal.id} 
                goal={goal} 
                onEdit={handleEdit}
                onArchive={handleArchive}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
