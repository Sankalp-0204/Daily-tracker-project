import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createGoal } from "@/lib/supabase/goals-actions";
import { z } from "zod";

const createGoalSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().optional().nullable(),
  period: z.enum(["daily", "weekly", "monthly", "yearly"]),
  goal_type: z.enum(["binary", "count", "duration", "percentage", "custom"]),
  target_value: z.number().min(1),
  due_date: z.string().optional().nullable(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  color: z.string().default("#6366f1"),
  icon: z.string().default("target"),
  habitIds: z.array(z.string().uuid()).default([]),
});

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json();
    const parsed = createGoalSchema.parse(json);

    const goal = await createGoal(supabase, parsed, parsed.habitIds);

    return NextResponse.json({ data: goal });
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
