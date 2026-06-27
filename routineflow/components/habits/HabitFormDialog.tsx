"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { HabitForm } from "./HabitForm";
import type { Habit } from "@/types";
import type { HabitFormData } from "@/lib/validations";

interface HabitFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  habit?: Habit;
  onSubmit: (data: HabitFormData) => Promise<void>;
  isLoading?: boolean;
}

export function HabitFormDialog({
  open,
  onOpenChange,
  habit,
  onSubmit,
  isLoading,
}: HabitFormDialogProps) {
  const isEditing = !!habit;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Habit" : "Create New Habit"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update your habit settings below."
              : "Build a new habit to track daily."}
          </DialogDescription>
        </DialogHeader>

        <HabitForm
          initialData={habit}
          onSubmit={async (data) => {
            await onSubmit(data);
            if (!isLoading) {
              onOpenChange(false);
            }
          }}
          isLoading={isLoading}
        />
      </DialogContent>
    </Dialog>
  );
}
