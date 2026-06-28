import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getJournalEntry } from "@/lib/supabase/queries";
import { deleteJournalEntry } from "@/lib/supabase/journal-actions";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ date: string }> }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { date } = await params;
  const { data, error } = await getJournalEntry(supabase, date, user.id);
  if (error) return NextResponse.json({ error }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ date: string }> }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { date } = await params;
  const { data, error } = await deleteJournalEntry(supabase, date, user.id);
  if (error) return NextResponse.json({ error }, { status: 500 });
  return NextResponse.json(data);
}
