"use client";

import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * Animated dark / light mode toggle button.
 * Sun ↔ Moon icon with a smooth Framer Motion crossfade + rotate.
 */
export function ThemeToggle() {
  const { isDark, toggleTheme, resolvedTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            id="theme-toggle-btn"
            variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          className="relative overflow-hidden"
        >
          <AnimatePresence mode="wait" initial={false}>
            {isDark ? (
              <motion.span
                key="moon"
                initial={{ rotate: shouldReduceMotion ? 0 : -90, opacity: 0, scale: shouldReduceMotion ? 1 : 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: shouldReduceMotion ? 0 : 90, opacity: 0, scale: shouldReduceMotion ? 1 : 0.6 }}
                transition={{ duration: 0.2 }}
                className="absolute"
              >
                <Moon className="h-4 w-4" />
              </motion.span>
            ) : (
              <motion.span
                key="sun"
                initial={{ rotate: shouldReduceMotion ? 0 : 90, opacity: 0, scale: shouldReduceMotion ? 1 : 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: shouldReduceMotion ? 0 : -90, opacity: 0, scale: shouldReduceMotion ? 1 : 0.6 }}
                className="absolute"
              >
                <Sun className="h-4 w-4" />
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
        }
      />
      <TooltipContent>
        {resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
      </TooltipContent>
    </Tooltip>
  );
}
