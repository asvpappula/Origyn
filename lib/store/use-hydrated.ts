"use client";

import { useEffect, useState } from "react";

/**
 * Persisted Zustand stores hydrate from localStorage on the client only.
 * Gate any store-derived UI behind this so SSR and first client render match.
 */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}
