import { ACHIEVEMENT_DEFINITIONS } from "./definitions";
import type { 
  AchievementContext, 
  UnlockedAchievement 
} from "@/types/achievements.types";
import type { UserAchievement } from "@/types";

/**
 * Checks all defined achievements against the user's current context.
 * Returns a list of all achievements with their locked/unlocked state and progress.
 */
export function getAchievementsState(
  context: AchievementContext,
  unlockedRecords: UserAchievement[]
): UnlockedAchievement[] {
  return ACHIEVEMENT_DEFINITIONS.map((def) => {
    // Check if the database says it's already unlocked
    const dbRecord = unlockedRecords.find((r) => r.achievement_id === def.id);
    
    if (dbRecord) {
      return {
        ...def,
        isUnlocked: true,
        unlockedAt: dbRecord.unlocked_at,
      };
    }

    // Otherwise, check if they meet the conditions right now
    const meetsConditions = def.check(context);
    
    return {
      ...def,
      isUnlocked: meetsConditions,
      unlockedAt: null, // Will be assigned by DB when we save it
    };
  });
}

/**
 * Returns only the achievements that are newly unlocked (they meet conditions but aren't in DB yet).
 * Use this to trigger DB saves and UI notifications.
 */
export function getNewlyUnlockedAchievements(
  context: AchievementContext,
  unlockedRecords: UserAchievement[]
): UnlockedAchievement[] {
  const state = getAchievementsState(context, unlockedRecords);
  
  // Filter for those that are unlocked in state but have no unlockedAt timestamp (not in DB)
  return state.filter((ach) => ach.isUnlocked && ach.unlockedAt === null);
}
