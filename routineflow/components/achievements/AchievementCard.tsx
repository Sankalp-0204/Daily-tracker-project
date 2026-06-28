"use client";


import { Lock, Check, type LucideIcon } from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import * as Icons from "lucide-react";
import type { UnlockedAchievement } from "@/types";
import { format } from "date-fns";

interface AchievementCardProps {
  achievement: UnlockedAchievement;
  progressValue: number;
}

export function AchievementCard({ achievement, progressValue }: AchievementCardProps) {
  const Icon = (Icons[achievement.icon as keyof typeof Icons] || Icons.Trophy) as LucideIcon;

  return (
    <Card 
      className={cn(
        "relative overflow-hidden transition-all duration-300",
        achievement.isUnlocked 
          ? "border-primary/50 shadow-md" 
          : "opacity-75 grayscale hover:grayscale-0"
      )}
    >
      {achievement.isUnlocked && (
        <div className="absolute top-2 right-2">
          <Badge variant="secondary" className="bg-primary/20 text-primary hover:bg-primary/30">
            <Check className="mr-1 h-3 w-3" /> Unlocked
          </Badge>
        </div>
      )}

      <CardHeader className="pb-2">
        <div className="flex items-center space-x-4">
          <div 
            className={cn(
              "p-3 rounded-full flex items-center justify-center text-white",
              achievement.color,
              !achievement.isUnlocked && "opacity-50"
            )}
          >
            {achievement.isUnlocked ? (
              <Icon className="h-6 w-6" />
            ) : (
              <Lock className="h-6 w-6" />
            )}
          </div>
          <div>
            <CardTitle className="text-lg">{achievement.title}</CardTitle>
            {achievement.isUnlocked && achievement.unlockedAt && (
              <CardDescription className="text-xs">
                {format(new Date(achievement.unlockedAt), "MMM d, yyyy")}
              </CardDescription>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {achievement.description}
        </p>
        
        {!achievement.isUnlocked && (
          <div className="space-y-1.5 mt-auto">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Progress</span>
              <span>{Math.round(progressValue)}%</span>
            </div>
            <Progress value={progressValue} className="h-1.5" />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
