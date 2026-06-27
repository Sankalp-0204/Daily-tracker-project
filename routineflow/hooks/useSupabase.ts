"use client";

import { createClient } from "@/lib/supabase/client";
import { useMemo } from "react";

/**
 * Returns a stable Supabase browser client instance.
 * Safe to call in any Client Component.
 *
 * @example
 *   const supabase = useSupabase();
 *   const { data } = await supabase.from("routines").select("*");
 */
export function useSupabase() {
  // Memoize so the same client instance is returned on re-renders
  const client = useMemo(() => createClient(), []);
  return client;
}
