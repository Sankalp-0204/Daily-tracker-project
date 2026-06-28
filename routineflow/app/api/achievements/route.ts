import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { unlockMultipleAchievements } from "@/lib/supabase/achievements-actions";
import { z } from "zod";

const unlockSchema = z.object({
  achievementIds: z.array(z.string()).min(1),
});

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const json = await req.json();
    const parsed = unlockSchema.parse(json);

    const unlocked = await unlockMultipleAchievements(supabase, parsed.achievementIds);

    return NextResponse.json({ data: unlocked });
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
