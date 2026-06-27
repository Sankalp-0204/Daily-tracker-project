import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { archiveHabit, restoreHabit } from "@/lib/supabase/habit-actions";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json = await request.json();
    const action = json.action; // 'archive' or 'restore'

    if (action === "archive") {
      const { data, error } = await archiveHabit(supabase, id, user.id);
      if (error) return NextResponse.json({ error }, { status: 500 });
      return NextResponse.json(data);
    } else if (action === "restore") {
      const { data, error } = await restoreHabit(supabase, id, user.id);
      if (error) return NextResponse.json({ error }, { status: 500 });
      return NextResponse.json(data);
    } else {
      return NextResponse.json(
        { error: "Invalid action. Use 'archive' or 'restore'." },
        { status: 400 }
      );
    }
  } catch (err) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
