import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/types";

type TypedClient = SupabaseClient<Database>;

export async function unlockAchievement(
  supabase: TypedClient,
  achievementId: string,
  metadata?: Json
) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // We use upsert so that if the user somehow triggers it multiple times concurrently, 
  // it gracefully handles the unique constraint on (user_id, achievement_id).
  // Actually, Supabase raw INSERT handles conflicts if we use `.upsert` or `onConflict`.
  const { data, error } = await supabase
    .from("user_achievements")
    .upsert(
      {
        user_id: user.id,
        achievement_id: achievementId,
        metadata: (metadata ?? {}) as Json,
        unlocked_at: new Date().toISOString(),
      },
      { onConflict: "user_id, achievement_id" }
    )
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function unlockMultipleAchievements(
  supabase: TypedClient,
  achievementIds: string[]
) {
  if (achievementIds.length === 0) return [];

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const rows = achievementIds.map(id => ({
    user_id: user.id,
    achievement_id: id,
    unlocked_at: new Date().toISOString(),
  }));

  const { data, error } = await supabase
    .from("user_achievements")
    .upsert(rows, { onConflict: "user_id, achievement_id" })
    .select();

  if (error) throw new Error(error.message);
  return data;
}
