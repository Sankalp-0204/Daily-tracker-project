"use client";

import { Flame } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StreakData } from "@/types";

interface DashboardStreakProps {
  streakData: StreakData;
}

export function DashboardStreak({ streakData }: DashboardStreakProps) {
  const { currentStreak, longestStreak } = streakData;
  const isOnFire = currentStreak > 0;

  return (
    <Card className="bg-gradient-to-br from-orange-500 to-rose-600 text-white border-0 shadow-lg overflow-hidden relative">
      {/* Decorative background element */}
      <div className="absolute -right-6 -top-6 opacity-20 transform rotate-12 pointer-events-none">
        <Flame size={120} />
      </div>
      
      <CardContent className="p-6 relative z-10">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-orange-100 font-medium tracking-wide text-sm uppercase">Current Streak</p>
            <div className="flex items-baseline mt-1 space-x-2">
              <h2 className="text-4xl font-extrabold tracking-tighter">
                {currentStreak}
              </h2>
              <span className="text-orange-100 font-medium">days</span>
            </div>
            {currentStreak === 0 ? (
              <p className="text-orange-100 text-sm mt-2">Start a new streak today!</p>
            ) : (
              <p className="text-orange-100 text-sm mt-2">
                You&apos;re on fire! Keep it up.
              </p>
            )}
          </div>
          
          <div className="flex flex-col items-center justify-center bg-white/20 rounded-full h-16 w-16 backdrop-blur-sm">
            <Flame className={`h-8 w-8 ${isOnFire ? "text-yellow-300 animate-pulse" : "text-white/50"}`} />
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-white/20 flex justify-between items-center text-sm">
          <span className="text-orange-100">Longest Streak</span>
          <span className="font-bold bg-white/20 px-2 py-0.5 rounded-md">
            {longestStreak} days
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
