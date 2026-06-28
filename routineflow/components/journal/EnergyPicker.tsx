"use client";

import { cn } from "@/lib/utils";

interface EnergyPickerProps {
  value: number | null | undefined;
  onChange: (val: number | null) => void;
  max?: number;
  label?: string;
  disabled?: boolean;
}

const ENERGY_LABELS = ["", "Very Low", "Low", "Moderate", "High", "Peak"];
const PRODUCTIVITY_LABELS = ["", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];

export function EnergyPicker({
  value,
  onChange,
  max = 5,
  label = "Energy",
  disabled,
}: EnergyPickerProps) {
  const labels = max === 5 ? ENERGY_LABELS : PRODUCTIVITY_LABELS;

  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => {
        const isSelected = value !== null && value !== undefined && n <= value;
        const isActive = value === n;
        return (
          <button
            key={n}
            type="button"
            aria-label={`${label}: ${labels[n] || n}`}
            aria-pressed={isActive}
            disabled={disabled}
            onClick={() => onChange(isActive ? null : n)}
            className={cn(
              "h-8 w-8 rounded-lg text-sm font-semibold transition-all duration-150 border",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
              "hover:scale-110 active:scale-95",
              isSelected && !isActive
                ? "border-primary/50 bg-primary/20 text-primary"
                : isActive
                ? "border-primary bg-primary text-primary-foreground shadow-md"
                : "border-border bg-card text-muted-foreground hover:border-primary/40",
              disabled && "opacity-50 cursor-not-allowed"
            )}
          >
            {n}
          </button>
        );
      })}
      {value && labels[value] && (
        <span className="text-xs text-muted-foreground ml-1">
          {labels[value]}
        </span>
      )}
    </div>
  );
}
