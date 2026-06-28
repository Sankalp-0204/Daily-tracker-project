import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, goal_period, goal_track_type } from "@/types";

type TypedClient = SupabaseClient<Database>;

interface GoalInput {
  title: string;
  description?: string | null;
  period?: goal_period;
  goal_type?: goal_track_type;
  target_value: number;
  due_date?: string | null;
  priority?: string;
  color?: string;
  icon?: string;
  status?: string;
}

export async function createGoal(
  supabase: TypedClient,
  goalData: GoalInput,
  habitIds: string[]
) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // 1. Create the Goal
  const { data: goal, error: goalError } = await supabase
    .from("goals")
    .insert({
      user_id: user.id,
      title: goalData.title,
      description: goalData.description,
      period: goalData.period,
      goal_type: goalData.goal_type,
      target_value: goalData.target_value,
      due_date: goalData.due_date,
      priority: goalData.priority,
      color: goalData.color,
      icon: goalData.icon,
    })
    .select()
    .single();

  if (goalError) throw new Error(goalError.message);

  // 2. Link habits
  if (habitIds.length > 0) {
    const goalHabits = habitIds.map((habitId) => ({
      goal_id: goal.id,
      habit_id: habitId,
    }));

    const { error: linkError } = await supabase
      .from("goal_habits")
      .insert(goalHabits);

    if (linkError) throw new Error(linkError.message);
  }

  return goal;
}

export async function updateGoal(
  supabase: TypedClient,
  goalId: string,
  goalData: GoalInput,
  habitIds: string[]
) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // 1. Update Goal
  const { data: goal, error: goalError } = await supabase
    .from("goals")
    .update({
      title: goalData.title,
      description: goalData.description,
      period: goalData.period,
      goal_type: goalData.goal_type,
      target_value: goalData.target_value,
      due_date: goalData.due_date,
      priority: goalData.priority,
      color: goalData.color,
      icon: goalData.icon,
      status: goalData.status, // Can update status to 'completed' etc.
    })
    .eq("id", goalId)
    .eq("user_id", user.id)
    .select()
    .single();

  if (goalError) throw new Error(goalError.message);

  // 2. Re-link habits (delete existing, then insert new ones)
  const { error: deleteError } = await supabase
    .from("goal_habits")
    .delete()
    .eq("goal_id", goalId);

  if (deleteError) throw new Error(deleteError.message);

  if (habitIds.length > 0) {
    const goalHabits = habitIds.map((habitId) => ({
      goal_id: goalId,
      habit_id: habitId,
    }));

    const { error: linkError } = await supabase
      .from("goal_habits")
      .insert(goalHabits);

    if (linkError) throw new Error(linkError.message);
  }

  return goal;
}

export async function archiveGoal(
  supabase: TypedClient,
  goalId: string
) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("goals")
    .update({
      status: "archived",
      archived_at: new Date().toISOString(),
    })
    .eq("id", goalId)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deleteGoal(
  supabase: TypedClient,
  goalId: string
) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Soft delete
  const { data, error } = await supabase
    .from("goals")
    .update({
      deleted_at: new Date().toISOString(),
    })
    .eq("id", goalId)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}
