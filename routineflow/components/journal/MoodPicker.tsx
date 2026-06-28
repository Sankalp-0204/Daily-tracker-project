"use client";

import { cn } from "@/lib/utils";
import { JOURNAL_MOODS } from "@/lib/constants";
import type { JournalMood } from "@/types";

interface MoodPickerProps {
  value: JournalMood | null | undefined;
  onChange: (mood: JournalMood | null) => void;
  disabled?: boolean;
}

export function MoodPicker({ value, onChange, disabled }: MoodPickerProps) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Select your mood">
      {JOURNAL_MOODS.map((mood) => {
        const isSelected = value === mood.key;
        return (
          <button
            key={mood.key}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={mood.label}
            disabled={disabled}
            onClick={() => onChange(isSelected ? null : mood.key)}
            className={cn(
              "flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-150 border",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
              "hover:scale-105 active:scale-95",
              isSelected
                ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20"
                : "border-border bg-card hover:border-primary/40 hover:bg-muted/50 text-foreground",
              disabled && "opacity-50 cursor-not-allowed"
            )}
          >
            <span className="text-base" aria-hidden="true">{mood.emoji}</span>
            <span>{mood.label}</span>
          </button>
        );
      })}
    </div>
  );
}
