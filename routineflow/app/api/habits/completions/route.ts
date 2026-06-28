import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { habitCompletionSchema } from "@/lib/validations";
import { toggleHabitCompletion } from "@/lib/supabase/habit-actions";

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json = await request.json();
    const body = habitCompletionSchema.parse(json);

    const { data, error } = await toggleHabitCompletion(
      supabase,
      body.habit_id,
      user.id,
      body.date,
      body.count,
      body.notes
    );

    if (error) {
      return NextResponse.json({ error }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (err: unknown) {
    if (err instanceof Error && err.name === "ZodError") {
      return NextResponse.json({ error: (err as { issues?: unknown }).issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
