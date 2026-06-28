import { createClient } from "@/lib/supabase/server"
import { HistoryClient } from "./client"
import { getAllUserHabits, getHabitCompletionsByDateRange, getJournalByDateRange } from "@/lib/supabase/queries"
import { format, parseISO, startOfMonth, endOfMonth, isValid } from "date-fns"

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const supabase = await createClient()
  const params = await searchParams
  const monthParam = typeof params.month === "string" ? params.month : undefined

  let targetDate = new Date()
  if (monthParam) {
    const parsed = parseISO(`${monthParam}-01`)
    if (isValid(parsed)) {
      targetDate = parsed
    }
  }

  const startStr = format(startOfMonth(targetDate), "yyyy-MM-dd")
  const endStr = format(endOfMonth(targetDate), "yyyy-MM-dd")

  const [habitsRes, completionsRes, journalsRes] = await Promise.all([
    getAllUserHabits(supabase),
    getHabitCompletionsByDateRange(supabase, startStr, endStr),
    getJournalByDateRange(supabase, startStr, endStr),
  ])

  const habits = habitsRes.data || []
  const completions = completionsRes.data || []
  const journals = journalsRes.data || []

  return (
    <div className="flex flex-col h-full space-y-6 max-w-7xl mx-auto w-full">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">History & Timeline</h1>
        <p className="text-muted-foreground mt-2">
          Review your habit completion history and daily activity.
        </p>
      </div>
      <HistoryClient
        habits={habits}
        completions={completions}
        journals={journals}
      />
    </div>
  )
}
