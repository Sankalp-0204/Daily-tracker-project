"use client";

import { motion, Variants } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Flame, 
  Target, 
  Activity, 
  CheckCircle2, 
  BookOpen, 
  Zap, 
  TrendingUp, 
  CalendarDays
} from "lucide-react";
import type { OverviewStats } from "@/types";

interface AnalyticsOverviewProps {
  stats: OverviewStats;
}

export function AnalyticsOverview({ stats }: AnalyticsOverviewProps) {
  const container: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  const metrics = [
    {
      title: "Current Streak",
      value: `${stats.currentStreak} Days`,
      icon: <Flame className="h-5 w-5 text-rose-500" />,
      bg: "bg-rose-500/10"
    },
    {
      title: "Longest Streak",
      value: `${stats.longestStreak} Days`,
      icon: <Target className="h-5 w-5 text-purple-500" />,
      bg: "bg-purple-500/10"
    },
    {
      title: "Completion Rate",
      value: `${stats.completionRate}%`,
      icon: <Activity className="h-5 w-5 text-blue-500" />,
      bg: "bg-blue-500/10"
    },
    {
      title: "Days Tracked",
      value: stats.daysTracked,
      icon: <CalendarDays className="h-5 w-5 text-cyan-500" />,
      bg: "bg-cyan-500/10"
    },
    {
      title: "Total Completions",
      value: stats.totalCompletions,
      icon: <CheckCircle2 className="h-5 w-5 text-green-500" />,
      bg: "bg-green-500/10"
    },
    {
      title: "Journal Entries",
      value: stats.journalEntries,
      icon: <BookOpen className="h-5 w-5 text-orange-500" />,
      bg: "bg-orange-500/10"
    },
    {
      title: "Avg Energy",
      value: `${stats.averageEnergy} / 5`,
      icon: <Zap className="h-5 w-5 text-yellow-500" />,
      bg: "bg-yellow-500/10"
    },
    {
      title: "Avg Productivity",
      value: `${stats.averageProductivity} / 10`,
      icon: <TrendingUp className="h-5 w-5 text-emerald-500" />,
      bg: "bg-emerald-500/10"
    }
  ];

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 md:grid-cols-4 gap-4"
    >
      {metrics.map((metric, i) => (
        <motion.div key={i} variants={item}>
          <Card>
            <CardContent className="p-4 flex items-center space-x-4">
              <div className={`p-3 rounded-full ${metric.bg}`}>
                {metric.icon}
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">{metric.title}</p>
                <p className="text-xl font-bold">{metric.value}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}
