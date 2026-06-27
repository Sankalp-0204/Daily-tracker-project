"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";

// ─── Context Shape ─────────────────────────────────────────────────────────────

interface SupabaseContextValue {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
}

const SupabaseContext = createContext<SupabaseContextValue>({
  session: null,
  user: null,
  isLoading: true,
});

// ─── Provider ──────────────────────────────────────────────────────────────────

interface SupabaseProviderProps {
  children: React.ReactNode;
}

const hasSupabaseConfig =
  typeof process !== "undefined" &&
  !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Provides the current Supabase session and user to the component tree.
 * Listens to auth state changes and keeps the context updated.
 *
 * Build-safe: skips client creation when env vars are not configured.
 */
export function SupabaseProvider({ children }: SupabaseProviderProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(hasSupabaseConfig);

  useEffect(() => {
    if (!hasSupabaseConfig) return;

    // Dynamically import to avoid build-time instantiation
    import("@/lib/supabase/client").then(({ createClient }) => {
      const supabase = createClient();

      supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
        setUser(session?.user ?? null);
        setIsLoading(false);
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setIsLoading(false);
      });

      return () => subscription.unsubscribe();
    });
  }, []);

  return (
    <SupabaseContext.Provider value={{ session, user, isLoading }}>
      {children}
    </SupabaseContext.Provider>
  );
}

// ─── Hook ──────────────────────────────────────────────────────────────────────

/**
 * Consume the Supabase auth context.
 * Can be used in any component within the SupabaseProvider tree.
 */
export function useSupabaseContext(): SupabaseContextValue {
  return useContext(SupabaseContext);
}
