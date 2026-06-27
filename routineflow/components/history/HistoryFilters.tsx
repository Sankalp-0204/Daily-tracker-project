"use client"

import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { HABIT_CATEGORIES, HABIT_CATEGORY_LABELS } from "@/lib/constants"

export interface FilterState {
  search: string
  category: string
  priority: string
  status: string
}

interface HistoryFiltersProps {
  filters: FilterState
  onFilterChange: (filters: FilterState) => void
}

export function HistoryFilters({ filters, onFilterChange }: HistoryFiltersProps) {
  const updateFilter = (key: keyof FilterState, value: string) => {
    onFilterChange({ ...filters, [key]: value })
  }

  const resetFilters = () => {
    onFilterChange({
      search: "",
      category: "all",
      priority: "all",
      status: "all",
    })
  }

  const hasActiveFilters =
    filters.search !== "" ||
    filters.category !== "all" ||
    filters.priority !== "all" ||
    filters.status !== "all"

  return (
    <div className="flex flex-col sm:flex-row gap-3 items-center mb-6 bg-card p-3 rounded-lg border shadow-sm">
      <div className="relative w-full sm:max-w-xs">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search habits..."
          className="pl-9 bg-background"
          value={filters.search}
          onChange={(e) => updateFilter("search", e.target.value)}
        />
      </div>

      <Select value={filters.category} onValueChange={(v) => updateFilter("category", v as string)}>
        <SelectTrigger className="w-full sm:w-[140px] bg-background">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Categories</SelectItem>
          {HABIT_CATEGORIES.map((cat) => (
            <SelectItem key={cat} value={cat}>
              {HABIT_CATEGORY_LABELS[cat]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.priority} onValueChange={(v) => updateFilter("priority", v as string)}>
        <SelectTrigger className="w-full sm:w-[130px] bg-background">
          <SelectValue placeholder="Priority" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Priorities</SelectItem>
          <SelectItem value="high">High</SelectItem>
          <SelectItem value="medium">Medium</SelectItem>
          <SelectItem value="low">Low</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.status} onValueChange={(v) => updateFilter("status", v as string)}>
        <SelectTrigger className="w-full sm:w-[130px] bg-background">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Statuses</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
          <SelectItem value="missed">Missed</SelectItem>
        </SelectContent>
      </Select>

      {hasActiveFilters && (
        <Button
          variant="ghost"
          onClick={resetFilters}
          className="w-full sm:w-auto text-muted-foreground hover:text-foreground shrink-0"
        >
          <X className="mr-2 h-4 w-4" />
          Reset
        </Button>
      )}
    </div>
  )
}
