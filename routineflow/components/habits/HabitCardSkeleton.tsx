"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function HabitCardSkeleton() {
  return (
    <div className="flex flex-col rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex items-center gap-4">
        {/* Progress Ring Skeleton */}
        <Skeleton className="h-12 w-12 rounded-full" />
        
        <div className="flex flex-1 flex-col justify-center gap-2">
          {/* Title and Category */}
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-16 rounded-full" />
          </div>
          {/* Goal text */}
          <Skeleton className="h-4 w-1/4" />
        </div>

        {/* Actions Button */}
        <Skeleton className="h-8 w-8 rounded-md" />
      </div>
    </div>
  );
}
