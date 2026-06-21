import type { StateStorage } from "zustand/middleware";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Zustand persist backend. When Supabase is configured, each store is saved as
 * one RLS-scoped row in public.user_state — pure database, keyed by the signed-in
 * user (no localStorage, so accounts never see each other's or stale demo data).
 * When Supabase is NOT configured, falls back to localStorage so the app still
 * works offline / in mock mode. Writes are debounced so rapid editor edits don't
 * hammer the database.
 */
const local: StateStorage = {
  getItem: (n) => (typeof window !== "undefined" ? window.localStorage.getItem(n) : null),
  setItem: (n, v) => {
    if (typeof window !== "undefined") window.localStorage.setItem(n, v);
  },
  removeItem: (n) => {
    if (typeof window !== "undefined") window.localStorage.removeItem(n);
  },
};

async function clientAndUser() {
  const { createClient } = await import("@/lib/supabase/client");
  const supabase = createClient();
  // getSession is local (no network); RLS enforces ownership on write.
  const { data } = await supabase.auth.getSession();
  return { supabase, userId: data.session?.user?.id ?? null };
}

const timers = new Map<string, ReturnType<typeof setTimeout>>();

export function origynStorage(): StateStorage {
  if (typeof window === "undefined" || !isSupabaseConfigured()) return local;

  return {
    async getItem(name) {
      try {
        const { supabase, userId } = await clientAndUser();
        if (!userId) return null; // signed out → no data to load
        const { data, error } = await supabase
          .from("user_state")
          .select("value")
          .eq("key", name)
          .maybeSingle();
        if (error || !data) return null;
        return JSON.stringify(data.value);
      } catch {
        return null;
      }
    },

    setItem(name, value) {
      const prev = timers.get(name);
      if (prev) clearTimeout(prev);
      timers.set(
        name,
        setTimeout(async () => {
          try {
            const { supabase, userId } = await clientAndUser();
            if (!userId) return; // signed out → don't write (preserves DB rows)
            await supabase.from("user_state").upsert(
              {
                user_id: userId,
                key: name,
                value: JSON.parse(value),
                updated_at: new Date().toISOString(),
              },
              { onConflict: "user_id,key" }
            );
          } catch {
            // transient — next change will retry
          }
        }, 600)
      );
    },

    async removeItem(name) {
      try {
        const { supabase, userId } = await clientAndUser();
        if (!userId) return;
        await supabase.from("user_state").delete().eq("key", name);
      } catch {
        // ignore
      }
    },
  };
}
