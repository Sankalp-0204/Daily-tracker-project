import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Habit, ApiResponse, TablesInsert, TablesUpdate, Json } from "@/types";
import type { HabitFormData } from "@/lib/validations";

type TypedClient = SupabaseClient<Database>;

// ─── Create ──────────────────────────────────────────────────────────────────

export async function createHabit(
  supabase: TypedClient,
  userId: string,
  data: HabitFormData
): Promise<ApiResponse<Habit>> {
  const { data: inserted, error } = await supabase
    .from("habits")
    .insert({
      user_id: userId,
      title: data.title,
      description: data.description || null,
      icon: data.icon,
      color: data.color,
      category: data.category,
      priority: data.priority,
      goal: data.goal,
      reminder_time: data.reminder_time || null,
      is_active: true,
      is_archived: false,
    } satisfies TablesInsert<"habits">)
    .select()
    .single();

  if (error) return { data: null, error: { message: error.message } };
  return { data: inserted, error: null };
}

// ─── Update ──────────────────────────────────────────────────────────────────

export async function updateHabit(
  supabase: TypedClient,
  id: string,
  userId: string,
  data: Partial<HabitFormData>
): Promise<ApiResponse<Habit>> {
  const { data: updated, error } = await supabase
    .from("habits")
    .update({
      goal: data.goal ?? undefined,
      title: data.title,
      description: data.description === "" ? null : data.description,
      icon: data.icon,
      color: data.color,
      category: data.category,
      priority: data.priority,
      reminder_time: data.reminder_time === "" ? null : data.reminder_time,
    })
    .eq("id", id)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) return { data: null, error: { message: error.message } };
  return { data: updated, error: null };
}

// ─── Delete ──────────────────────────────────────────────────────────────────

export async function deleteHabit(
  supabase: TypedClient,
  id: string,
  userId: string
): Promise<ApiResponse<{ success: boolean }>> {
  const { error } = await supabase
    .from("habits")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { data: null, error: { message: error.message } };
  return { data: { success: true }, error: null };
}

// ─── Archive / Restore ───────────────────────────────────────────────────────

export async function archiveHabit(
  supabase: TypedClient,
  id: string,
  userId: string
): Promise<ApiResponse<Habit>> {
  const { data, error } = await supabase
    .from("habits")
    .update({ 
      is_archived: true, 
      is_active: false,
      archived_at: new Date().toISOString()
    } as TablesUpdate<"habits">)
    .eq("id", id)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) return { data: null, error: { message: error.message } };
  return { data, error: null };
}

export async function restoreHabit(
  supabase: TypedClient,
  id: string,
  userId: string
): Promise<ApiResponse<Habit>> {
  const { data, error } = await supabase
    .from("habits")
    .update({ 
      is_archived: false, 
      is_active: true,
      archived_at: null 
    } as TablesUpdate<"habits">)
    .eq("id", id)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) return { data: null, error: { message: error.message } };
  return { data, error: null };
}

// ─── Completions ─────────────────────────────────────────────────────────────

/**
 * Toggles or updates a habit completion for a specific date.
 * If count > 0, it upserts the record.
 * If count === 0, it deletes the record.
 */
export async function toggleHabitCompletion(
  supabase: TypedClient,
  habitId: string,
  userId: string,
  date: string, // YYYY-MM-DD
  count: number,
  notes?: string
): Promise<ApiResponse<{ success: boolean }>> {
  if (count <= 0) {
    // Delete the completion record for this date
    const { error } = await supabase
      .from("habit_completions")
      .delete()
      .eq("habit_id", habitId)
      .eq("user_id", userId)
      .eq("date", date);

    if (error) return { data: null, error: { message: error.message } };
    return { data: { success: true }, error: null };
  }

  // Upsert the completion record
  const { error } = await supabase
    .from("habit_completions")
    .upsert(
      {
        habit_id: habitId,
        user_id: userId,
        date: date,
        count: count,
        notes: notes || null,
        completed_at: new Date().toISOString(),
      } as TablesInsert<"habit_completions">,
      {
        onConflict: "habit_id, date",
      }
    );

  if (error) return { data: null, error: { message: error.message } };
  return { data: { success: true }, error: null };
}
