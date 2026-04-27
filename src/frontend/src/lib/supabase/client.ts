/**
 * Supabase Browser Client (SSR-compatible)
 *
 * Uses @supabase/ssr createBrowserClient — safe to use in a Vite/React SPA.
 * This is a factory; call createClient() per-use or use getSupabaseBrowserClient()
 * from the parent supabase.ts for the shared lazy singleton.
 */
import { createBrowserClient } from "@supabase/ssr";

const SUPABASE_URL =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ??
  "https://kbfcnskappfeqgkavbya.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_RhvtRVjx1kMrv_IeLIAJRg_Ekq_ZiYr1m";

// Using `object` as the DB type param since no generated schema is available.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createClient() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
