"use client";

import { useState } from "react";
import { MoreHorizontal, Edit, Archive, ArchiveRestore, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Habit } from "@/types";

interface HabitActionsProps {
  habit: Habit;
  onEdit: (habit: Habit) => void;
  onArchiveToggle: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
  disabled?: boolean;
}

export function HabitActions({
  habit,
  onEdit,
  onArchiveToggle,
  onDelete,
  disabled,
}: HabitActionsProps) {
  const [open, setOpen] = useState(false);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      {/* @ts-expect-error DropdownMenuTrigger type lacks asChild in this version */}
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
          disabled={disabled}
        >
          <MoreHorizontal className="h-4 w-4" />
          <span className="sr-only">Open habit menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem
          onClick={() => {
            setOpen(false);
            onEdit(habit);
          }}
          disabled={habit.is_archived}
        >
          <Edit className="mr-2 h-4 w-4" />
          Edit Habit
        </DropdownMenuItem>

        <DropdownMenuSeparator />
        
        <DropdownMenuItem
          onClick={() => {
            setOpen(false);
            onArchiveToggle(habit);
          }}
        >
          {habit.is_archived ? (
            <>
              <ArchiveRestore className="mr-2 h-4 w-4" />
              Restore Habit
            </>
          ) : (
            <>
              <Archive className="mr-2 h-4 w-4" />
              Archive Habit
            </>
          )}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={() => {
            setOpen(false);
            onDelete(habit);
          }}
          className="text-destructive focus:text-destructive"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete Habit
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
