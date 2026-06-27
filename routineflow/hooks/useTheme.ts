"use client";

import { useTheme as useNextTheme } from "next-themes";
import type { Theme } from "@/types";

/**
 * Wrapper around `next-themes` useTheme with typed return values.
 *
 * @example
 *   const { theme, setTheme, isDark } = useTheme();
 */
export function useTheme() {
  const { theme, setTheme, resolvedTheme, systemTheme } = useNextTheme();

  return {
    /** Current theme setting ("light" | "dark" | "system") */
    theme: theme as Theme | undefined,
    /** Resolved theme after system preference — always "light" or "dark" */
    resolvedTheme: resolvedTheme as Exclude<Theme, "system"> | undefined,
    /** The OS-level system theme */
    systemTheme: systemTheme as Exclude<Theme, "system"> | undefined,
    /** Convenience boolean — true when the resolved theme is dark */
    isDark: resolvedTheme === "dark",
    /** Set the active theme */
    setTheme: (t: Theme) => setTheme(t),
    /** Toggle between light and dark */
    toggleTheme: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
  };
}
