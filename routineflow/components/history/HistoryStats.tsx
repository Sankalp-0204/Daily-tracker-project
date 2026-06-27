import { Card, CardContent } from "@/components/ui/card"
import { Flame, CheckCircle2, CircleDashed, Target, Activity } from "lucide-react"

interface HistoryStatsProps {
  totalTracked: number
  completedHabits: number
  remainingHabits: number
  completionRate: number
  longestCompletionDay: string | null
}

export function HistoryStats({
  totalTracked,
  completedHabits,
  remainingHabits,
  completionRate,
  longestCompletionDay,
}: HistoryStatsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
      <Card>
        <CardContent className="p-4 flex items-center space-x-3">
          <div className="p-2 bg-primary/10 rounded-full">
            <Target className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Tracked</p>
            <p className="text-xl font-bold">{totalTracked}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 flex items-center space-x-3">
          <div className="p-2 bg-green-500/10 rounded-full">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Completed</p>
            <p className="text-xl font-bold">{completedHabits}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 flex items-center space-x-3">
          <div className="p-2 bg-orange-500/10 rounded-full">
            <CircleDashed className="h-5 w-5 text-orange-500" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Remaining</p>
            <p className="text-xl font-bold">{remainingHabits}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 flex items-center space-x-3">
          <div className="p-2 bg-blue-500/10 rounded-full">
            <Activity className="h-5 w-5 text-blue-500" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Avg Rate</p>
            <p className="text-xl font-bold">{completionRate}%</p>
          </div>
        </CardContent>
      </Card>

      <Card className="col-span-2 md:col-span-1">
        <CardContent className="p-4 flex items-center space-x-3">
          <div className="p-2 bg-rose-500/10 rounded-full">
            <Flame className="h-5 w-5 text-rose-500" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-medium">Best Day</p>
            <p className="text-sm font-bold truncate max-w-[100px]">
              {longestCompletionDay || "-"}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
