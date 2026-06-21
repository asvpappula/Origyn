/** True once Supabase env vars are present. Call sites fall back to the mock
 *  session/local persistence until this flips, so the app always works. */
export const isSupabaseConfigured = () =>
  Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
