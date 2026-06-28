import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { updateGoal, deleteGoal } from "@/lib/supabase/goals-actions";
import { z } from "zod";

const updateGoalSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().optional().nullable(),
  period: z.enum(["daily", "weekly", "monthly", "yearly"]),
  goal_type: z.enum(["binary", "count", "duration", "percentage", "custom"]),
  target_value: z.number().min(1),
  due_date: z.string().optional().nullable(),
  status: z.enum(["active", "completed", "archived"]).default("active"),
  priority: z.enum(["low", "medium", "high"]),
  color: z.string(),
  icon: z.string(),
  habitIds: z.array(z.string().uuid()).default([]),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json();
    const parsed = updateGoalSchema.parse(json);

    const goal = await updateGoal(supabase, id, parsed, parsed.habitIds);

    return NextResponse.json({ data: goal });
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // You can choose to archive or soft-delete here.
    // For now we'll do a soft delete.
    const goal = await deleteGoal(supabase, id);

    return NextResponse.json({ data: goal });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
