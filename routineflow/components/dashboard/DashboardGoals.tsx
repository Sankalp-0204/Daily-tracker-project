"use client";

import Link from "next/link";
import { ArrowRight, Target } from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import type { GoalWithProgress } from "@/types";

interface DashboardGoalsProps {
  goals: GoalWithProgress[];
}

export function DashboardGoals({ goals }: DashboardGoalsProps) {
  const activeGoals = goals.filter(g => g.status !== "archived" && !g.deleted_at);
  const previewGoals = activeGoals.slice(0, 3); // Show max 3

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-xl flex items-center">
            <Target className="mr-2 h-5 w-5 text-primary" />
            Active Goals
          </CardTitle>
          <CardDescription>Track your big-picture progress</CardDescription>
        </div>
        <Button variant="ghost" size="sm" render={<Link href="/dashboard/goals" />} className="hidden sm:flex">
          View All <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
      </CardHeader>
      
      <CardContent className="flex-1 space-y-5">
        {previewGoals.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-6 text-center text-muted-foreground border-2 border-dashed rounded-lg">
            <Target className="h-8 w-8 mb-2 opacity-50" />
            <p className="text-sm font-medium">No active goals</p>
            <Button variant="link" size="sm" render={<Link href="/dashboard/goals" />} className="mt-1">
              Set a Goal
            </Button>
          </div>
        ) : (
          <>
            {previewGoals.map(goal => (
              <div key={goal.id} className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-medium truncate pr-4">{goal.title}</span>
                  <span className="font-bold whitespace-nowrap text-muted-foreground">
                    {goal.progress.percentage}%
                  </span>
                </div>
                <Progress 
                  value={goal.progress.percentage} 
                  className="h-2"
                />
              </div>
            ))}
            
            {activeGoals.length > 3 && (
              <p className="text-xs text-center text-muted-foreground pt-2">
                + {activeGoals.length - 3} more active goals
              </p>
            )}

            <Button variant="outline" className="w-full sm:hidden mt-4" render={<Link href="/dashboard/goals" />}>
              View All Goals
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
