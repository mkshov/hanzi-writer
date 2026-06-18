"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import { usePracticeStore } from "@/store/practiceStore";

/**
 * Initializes Supabase Auth listener once at app root.
 * Also re-hydrates vocabulary whenever the auth user changes.
 */
export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const initialize = useAuthStore((s) => s.initialize);
  const user = useAuthStore((s) => s.user);
  const hydrateVocabulary = usePracticeStore((s) => s.hydrateVocabulary);
  const clearVocabulary = usePracticeStore((s) => s.clearVocabulary);

  // Subscribe to auth changes once
  useEffect(() => {
    const unsubscribe = initialize();
    return unsubscribe;
  }, [initialize]);

  // Reload vocabulary when user logs in or out
  useEffect(() => {
    if (user !== undefined) {
      // user is null (guest) or a real user — either way, reload vocabulary
      hydrateVocabulary();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  return <>{children}</>;
}
