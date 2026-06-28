"use client";

import { useState } from "react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { 
  MoreVertical, 
  Target, 
  Calendar, 
  CheckCircle2, 
  Clock,
  Trash2,
  Archive,
  Edit
} from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { GoalWithProgress } from "@/types";

interface GoalCardProps {
  goal: GoalWithProgress;
  onEdit?: (goal: GoalWithProgress) => void;
  onArchive?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export function GoalCard({ goal, onEdit, onArchive, onDelete }: GoalCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const p = goal.progress;

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await fetch(`/api/goals/${goal.id}`, { method: "DELETE" });
      onDelete?.(goal.id);
    } catch (e) {
      console.error(e);
      setIsDeleting(false);
    }
  };

  const handleArchive = async () => {
    setIsArchiving(true);
    try {
      await fetch(`/api/goals/${goal.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: goal.title,
          period: goal.period,
          goal_type: goal.goal_type,
          target_value: goal.target_value,
          priority: goal.priority,
          color: goal.color,
          icon: goal.icon,
          status: "archived",
          habitIds: goal.goal_habits.map(gh => gh.habit_id),
        }),
      });
      onArchive?.(goal.id);
    } catch (e) {
      console.error(e);
      setIsArchiving(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="h-full flex flex-col overflow-hidden border-l-4" style={{ borderLeftColor: goal.color }}>
        <CardHeader className="pb-3 flex flex-row items-start justify-between space-y-0">
          <div className="space-y-1">
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              {goal.title}
            </CardTitle>
            {goal.description && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {goal.description}
              </p>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger render={
            <Button variant="ghost" size="icon" className="-mr-2 -mt-2">
              <MoreVertical className="h-4 w-4" />
              <span className="sr-only">Menu</span>
            </Button>
          } />
            <DropdownMenuContent align="end">
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(goal)}>
                  <Edit className="mr-2 h-4 w-4" /> Edit
                </DropdownMenuItem>
              )}
              {onArchive && goal.status !== "archived" && (
                <DropdownMenuItem 
                  onClick={handleArchive}
                  disabled={isArchiving}
                >
                  <Archive className="mr-2 h-4 w-4" /> Archive
                </DropdownMenuItem>
              )}
              {onDelete && (
                <DropdownMenuItem 
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </CardHeader>

        <CardContent className="flex-1 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="capitalize">
              {goal.period}
            </Badge>
            <Badge variant="outline" className="capitalize">
              {goal.goal_type}
            </Badge>
            {goal.status === "completed" && (
              <Badge className="bg-green-500 hover:bg-green-600">
                Completed
              </Badge>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-muted-foreground">Progress</span>
              <span className="font-bold">
                {p.currentValue} / {goal.target_value}
              </span>
            </div>
            <Progress value={p.percentage} className="h-2" />
            <p className="text-xs text-right text-muted-foreground">
              {p.percentage}% complete
            </p>
          </div>
        </CardContent>

        <CardFooter className="border-t bg-muted/40 p-4 flex flex-wrap justify-between items-center gap-2">
          {goal.due_date ? (
            <div className="flex items-center text-xs text-muted-foreground">
              <Calendar className="mr-1 h-3.5 w-3.5" />
              Due {format(new Date(goal.due_date), "MMM d, yyyy")}
            </div>
          ) : p.estimatedCompletionDate ? (
            <div className="flex items-center text-xs text-muted-foreground">
              <Clock className="mr-1 h-3.5 w-3.5" />
              Est. {format(p.estimatedCompletionDate, "MMM d")}
            </div>
          ) : (
            <div className="flex items-center text-xs text-muted-foreground">
              <Target className="mr-1 h-3.5 w-3.5" />
              Ongoing
            </div>
          )}

          <div className="flex -space-x-2">
            {goal.goal_habits.map((gh, i) => (
              <div 
                key={gh.habit_id}
                className="h-6 w-6 rounded-full border-2 border-background flex items-center justify-center text-[10px] text-white"
                style={{ backgroundColor: gh.habit.color, zIndex: 10 - i }}
                title={gh.habit.title}
              >
                {/* Could map icon here if we had dynamic icon component */}
                {gh.habit.title.charAt(0)}
              </div>
            ))}
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
