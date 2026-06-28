import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Database,
  JournalEntry,
  ApiResponse,
  TablesInsert,
} from "@/types";
import type { JournalFormData } from "@/lib/validations";

type TypedClient = SupabaseClient<Database>;

// ─── Upsert ──────────────────────────────────────────────────────────────────
/**
 * Creates or updates a journal entry for the given date.
 * Uses ON CONFLICT (user_id, date) DO UPDATE so it's safe to call repeatedly
 * for autosave (idempotent upsert).
 */
export async function upsertJournalEntry(
  supabase: TypedClient,
  userId: string,
  data: JournalFormData
): Promise<ApiResponse<JournalEntry>> {
  const payload: TablesInsert<"journal_entries"> = {
    user_id: userId,
    date: data.date,
    title: data.title || null,
    content: data.content || null,
    mood: data.mood ?? null,
    energy_level: data.energy_level ?? null,
    productivity_score: data.productivity_score ?? null,
    gratitude: data.gratitude || null,
    wins: data.wins || null,
    challenges: data.challenges || null,
    tomorrow_focus: data.tomorrow_focus || null,
  };

  const { data: entry, error } = await supabase
    .from("journal_entries")
    .upsert(payload, { onConflict: "user_id,date" })
    .select()
    .single();

  if (error) return { data: null, error: { message: error.message } };
  return { data: entry, error: null };
}

// ─── Delete ──────────────────────────────────────────────────────────────────

export async function deleteJournalEntry(
  supabase: TypedClient,
  date: string,
  userId: string
): Promise<ApiResponse<{ success: boolean }>> {
  const { error } = await supabase
    .from("journal_entries")
    .delete()
    .eq("user_id", userId)
    .eq("date", date);

  if (error) return { data: null, error: { message: error.message } };
  return { data: { success: true }, error: null };
}
