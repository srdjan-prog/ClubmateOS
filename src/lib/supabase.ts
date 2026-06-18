// Per-app Supabase client. Returns null until the workspace promotes
// the SPA to "SPA + Backend" mode (POST /v1/vibe/apps/{id}/backend/add),
// which writes `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` into the
// sandbox env and bounces vite.
//
// Components that call `getSupabase()` should branch on `null`:
//   const supabase = getSupabase();
//   if (!supabase) {
//     // Show a "backend not enabled" UI or use localStorage instead.
//     return null;
//   }
//
// This file is shipped in the blank SPA template so the agent can wire
// Supabase calls the moment the user clicks "Add backend" — no template
// switch, no scaffold diff.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | null | undefined;

export function getSupabase(): SupabaseClient | null {
  if (cachedClient !== undefined) return cachedClient;
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (!url || !key) {
    cachedClient = null;
    return null;
  }
  cachedClient = createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });
  return cachedClient;
}

export function isBackendEnabled(): boolean {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  return Boolean(url && key);
}
