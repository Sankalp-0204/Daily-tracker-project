import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { journalSchema } from "@/lib/validations";
import { upsertJournalEntry } from "@/lib/supabase/journal-actions";
import { getRecentJournalEntries } from "@/lib/supabase/queries";

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await getRecentJournalEntries(supabase, 10, user.id);
  if (error) return NextResponse.json({ error }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json = await request.json();
    const body = journalSchema.parse(json);
    const { data, error } = await upsertJournalEntry(supabase, user.id, body);
    if (error) return NextResponse.json({ error }, { status: 500 });
    return NextResponse.json(data);
  } catch (err: unknown) {
    if (err instanceof Error && err.name === "ZodError") {
      return NextResponse.json({ error: (err as unknown as { issues: unknown }).issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
