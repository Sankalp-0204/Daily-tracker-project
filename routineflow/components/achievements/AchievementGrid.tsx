"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AchievementCard } from "./AchievementCard";
import type { UnlockedAchievement, AchievementContext } from "@/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AchievementGridProps {
  achievements: UnlockedAchievement[];
  context: AchievementContext;
}

export function AchievementGrid({ achievements, context }: AchievementGridProps) {
  const [filter, setFilter] = useState<string>("all");

  const categories = [
    { id: "all", label: "All" },
    { id: "streaks", label: "Streaks" },
    { id: "habits", label: "Habits" },
    { id: "goals", label: "Goals" },
    { id: "journal", label: "Journal" },
  ];

  const filtered = filter === "all" 
    ? achievements 
    : achievements.filter(a => a.category === filter);

  // Sort: Unlocked first, then by progress
  const sorted = [...filtered].sort((a, b) => {
    if (a.isUnlocked && !b.isUnlocked) return -1;
    if (!a.isUnlocked && b.isUnlocked) return 1;
    
    const pA = a.progress(context);
    const pB = b.progress(context);
    return pB - pA; // highest progress first
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Achievements</h2>
          <p className="text-muted-foreground">
            {achievements.filter(a => a.isUnlocked).length} of {achievements.length} unlocked
          </p>
        </div>

        <Tabs defaultValue="all" onValueChange={setFilter} className="w-full sm:w-auto">
          <TabsList className="w-full sm:w-auto grid grid-cols-5 sm:flex h-auto sm:h-10">
            {categories.map((c) => (
              <TabsTrigger key={c.id} value={c.id} className="text-xs sm:text-sm py-1.5 px-2 sm:px-4">
                {c.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <motion.div 
        layout 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        <AnimatePresence>
          {sorted.map((achievement) => (
            <motion.div
              key={achievement.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
            >
              <AchievementCard 
                achievement={achievement} 
                progressValue={achievement.progress(context)} 
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
