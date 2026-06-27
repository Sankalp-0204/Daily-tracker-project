"use client";

import { ThemeProvider } from "./ThemeProvider";
import { SupabaseProvider } from "./SupabaseProvider";
import { TooltipProvider } from "@/components/ui/tooltip";

interface AppProvidersProps {
  children: React.ReactNode;
}

/**
 * Composes all app-level providers in the correct order.
 * Add new providers here — keep ThemeProvider outermost.
 *
 * Order (outermost → innermost):
 *   ThemeProvider → SupabaseProvider → TooltipProvider → children
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider>
      <SupabaseProvider>
        <TooltipProvider>{children}</TooltipProvider>
      </SupabaseProvider>
    </ThemeProvider>
  );
}
