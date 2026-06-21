"use client";

import * as React from "react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useAuthStore } from "@/lib/store/auth-store";
import { useProjectsStore } from "@/lib/store/projects-store";
import { useEditorStore } from "@/lib/store/editor-store";
import type { UserProfile } from "@/lib/types";

type SbUser = {
  id: string;
  email?: string;
  created_at?: string;
  user_metadata?: Record<string, unknown>;
};

/** Bridges the Supabase session into the app: mirrors the user into the auth
 *  store, and rehydrates the project/editor stores from the database on
 *  sign-in (clears them on sign-out). Sets authReady/dataReady gates so the UI
 *  never acts on a half-loaded state. */
export function AuthSync() {
  const setUser = useAuthStore((s) => s.setUser);
  const setAuthReady = useAuthStore((s) => s.setAuthReady);
  const setDataReady = useAuthStore((s) => s.setDataReady);

  React.useEffect(() => {
    if (!isSupabaseConfigured()) {
      setAuthReady(true);
      setDataReady(true);
      return;
    }

    let mounted = true;
    let unsubscribe: (() => void) | undefined;

    const toProfile = (u: SbUser): UserProfile => ({
      id: u.id,
      email: u.email ?? "",
      name:
        (u.user_metadata?.name as string) ??
        (u.user_metadata?.full_name as string) ??
        undefined,
      avatarUrl: u.user_metadata?.avatar_url as string | undefined,
      createdAt: u.created_at ?? new Date().toISOString(),
    });

    const refresh = async (sessionUser: SbUser | null) => {
      if (!mounted) return;
      setUser(sessionUser ? toProfile(sessionUser) : null);
      if (sessionUser) {
        await Promise.allSettled([
          useProjectsStore.persist.rehydrate(),
          useEditorStore.persist.rehydrate(),
        ]);
      } else {
        useProjectsStore.getState().reset();
        useEditorStore.getState().reset();
      }
      if (!mounted) return;
      setAuthReady(true);
      setDataReady(true);
    };

    (async () => {
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      // onAuthStateChange fires INITIAL_SESSION on subscribe (covers reload),
      // then SIGNED_IN / SIGNED_OUT etc.
      const { data: listener } = supabase.auth.onAuthStateChange(
        (event, session) => {
          if (event === "TOKEN_REFRESHED") {
            setUser(session?.user ? toProfile(session.user as SbUser) : null);
            return;
          }
          void refresh((session?.user as SbUser) ?? null);
        }
      );
      unsubscribe = () => listener.subscription.unsubscribe();
    })();

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, [setUser, setAuthReady, setDataReady]);

  return null;
}
