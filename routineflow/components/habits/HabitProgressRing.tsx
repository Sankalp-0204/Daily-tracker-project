"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { HabitGoalType } from "@/types";

interface HabitProgressRingProps {
  progress: number; // 0 to 100
  size?: number;
  strokeWidth?: number;
  color?: string;
  goalType?: HabitGoalType;
  className?: string;
}

export function HabitProgressRing({
  progress,
  size = 48,
  strokeWidth = 4,
  color = "#6d28d9", // brand default
  goalType = "binary",
  className,
}: HabitProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const clampedProgress = Math.min(100, Math.max(0, progress));
  
  // For binary habits, we show a full circle or an empty one.
  // For count/duration, we show actual progress percentage.
  const displayProgress = goalType === "binary" 
    ? (clampedProgress > 0 ? 100 : 0) 
    : clampedProgress;
    
  const strokeDashoffset = circumference - (displayProgress / 100) * circumference;

  return (
    <div
      className={cn("relative flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      {/* Background track */}
      <svg
        className="absolute inset-0 -rotate-90 transform"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-muted-foreground/20"
        />
        {/* Progress stroke */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          style={{ strokeDasharray: circumference }}
        />
      </svg>
    </div>
  );
}
