import { createClient } from "@supabase/supabase-js";
import { generateNonce } from "./lowcProtection";
import { createClient as createSsrBrowserClient } from "./supabase/client";

// ─── Client ────────────────────────────────────────────────────────────────────

const SUPABASE_URL =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined) ??
  "https://kbfcnskappfeqgkavbya.supabase.co";
const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ??
  "sb_publishable_RhvtRVjx1kMrv_IeLIAJRg_Ekq_ZiYr1m";

// Supabase is "configured" when VITE_SUPABASE_URL is explicitly provided.
// The URL constant above always has a fallback, but we gate writes on the env var.
const _urlFromEnv = import.meta.env.VITE_SUPABASE_URL as string | undefined;

export function isSupabaseConfigured(): boolean {
  return typeof _urlFromEnv === "string" && _urlFromEnv.trim().length > 0;
}

// ─── SSR-compatible browser client (lazy singleton) ──────────────────────────

import type { SupabaseClient } from "@supabase/supabase-js";

// No generated DB schema — typed as SupabaseClient without type param
let _ssrClient: SupabaseClient | null = null;

/**
 * Returns the SSR-compatible Supabase browser client (from @supabase/ssr).
 * Lazily instantiated on first call. Falls back to null if URL not configured.
 */
export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!_ssrClient) {
    _ssrClient = createSsrBrowserClient();
  }
  return _ssrClient;
}

// Lazy singleton — only instantiated when URL is available
let _client: SupabaseClient | null = null;

function getClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!_client) {
    _client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return _client;
}

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface SupabaseDetection {
  id?: string;
  user_id: string;
  crop_type: string;
  disease_name: string;
  confidence: number;
  severity: string;
  ai_result: string;
  treatment_notes: string;
  medicine_recommendation: string;
  fertilizer_recommendation: string;
  source: string;
  created_at?: string;
}

export interface SupabaseChatMessage {
  id?: string;
  session_id: string;
  user_id: string;
  messages: Array<{ role: string; content: string; timestamp: string }>;
  model: string;
  updated_at?: string;
}

export interface SupabaseRentalListing {
  id?: string;
  owner_id: string;
  equipment_name: string;
  category: string;
  hourly_rate: number;
  daily_rate?: number;
  location_name: string;
  location_lat: number;
  location_lng: number;
  description: string;
  owner_contact: string;
  available_from: string;
  available_to: string;
  status: string;
  created_at?: string;
}

export interface SupabaseRentalBooking {
  id?: string;
  renter_id: string;
  listing_id: string;
  equipment_name: string;
  start_time: string;
  end_time: string;
  total_amount: number;
  status: string;
  owner_contact: string;
  created_at?: string;
}

export interface SupabaseMandiPrice {
  id?: string;
  commodity: string;
  market: string;
  state: string;
  modal_price: number;
  min_price: number;
  max_price: number;
  unit: string;
  arrival_date: string;
  source: string;
  fetched_at?: string;
}

export interface SupabasePestDetection {
  id?: string;
  user_id: string;
  pest_name: string;
  confidence: number;
  severity: string;
  treatment: string;
  organic_alternative: string;
  source: string;
  created_at?: string;
}

export interface SupabaseNewsArticle {
  id?: string;
  title: string;
  description: string;
  url: string;
  source_name: string;
  category: string;
  published_at: string;
  fetched_at?: string;
}

export interface SupabaseApiHealth {
  id?: string;
  api_name: string;
  status: "ok" | "degraded" | "down";
  latency_ms: number;
  checked_at?: string;
}

export interface SupabaseUserProfile {
  id?: string;
  principal: string;
  name: string;
  role: string;
  lang: string;
  updated_at?: string;
}

// ─── Write helpers (fire-and-forget, upsert, never throw) ─────────────────────

export async function supabaseSaveDetection(
  detection: SupabaseDetection,
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const { error } = await getClient()!
      .from("detections")
      .upsert(detection, { onConflict: "id" });
    if (error) console.warn("[Supabase]", error.message);
  } catch (e) {
    console.warn("[Supabase] saveDetection:", e);
  }
}

export async function supabaseSaveChatMessage(
  session: SupabaseChatMessage,
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const { error } = await getClient()!
      .from("chat_messages")
      .upsert(
        { ...session, updated_at: new Date().toISOString() },
        { onConflict: "session_id" },
      );
    if (error) console.warn("[Supabase]", error.message);
  } catch (e) {
    console.warn("[Supabase] saveChatMessage:", e);
  }
}

export async function supabaseSaveRentalListing(
  listing: SupabaseRentalListing,
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const { error } = await getClient()!
      .from("rental_listings")
      .upsert(listing, { onConflict: "id" });
    if (error) console.warn("[Supabase]", error.message);
  } catch (e) {
    console.warn("[Supabase] saveRentalListing:", e);
  }
}

export async function supabaseSaveRentalBooking(
  booking: SupabaseRentalBooking,
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const { error } = await getClient()!
      .from("rental_bookings")
      .upsert(booking, { onConflict: "id" });
    if (error) console.warn("[Supabase]", error.message);
  } catch (e) {
    console.warn("[Supabase] saveRentalBooking:", e);
  }
}

export async function supabaseSaveMandiPrice(
  price: SupabaseMandiPrice,
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const { error } = await getClient()!
      .from("mandi_prices")
      .upsert(
        { ...price, fetched_at: new Date().toISOString() },
        { onConflict: "id" },
      );
    if (error) console.warn("[Supabase]", error.message);
  } catch (e) {
    console.warn("[Supabase] saveMandiPrice:", e);
  }
}

export async function supabaseSavePestDetection(
  pest: SupabasePestDetection,
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const { error } = await getClient()!
      .from("pest_detections")
      .upsert(pest, { onConflict: "id" });
    if (error) console.warn("[Supabase]", error.message);
  } catch (e) {
    console.warn("[Supabase] savePestDetection:", e);
  }
}

export async function supabaseSaveNewsArticle(
  article: SupabaseNewsArticle,
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const { error } = await getClient()!
      .from("news_articles")
      .upsert(
        { ...article, fetched_at: new Date().toISOString() },
        { onConflict: "url" },
      );
    if (error) console.warn("[Supabase]", error.message);
  } catch (e) {
    console.warn("[Supabase] saveNewsArticle:", e);
  }
}

export async function supabaseSaveApiHealth(
  health: SupabaseApiHealth,
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const { error } = await getClient()!
      .from("api_health")
      .upsert(
        { ...health, checked_at: new Date().toISOString() },
        { onConflict: "api_name" },
      );
    if (error) console.warn("[Supabase]", error.message);
  } catch (e) {
    console.warn("[Supabase] saveApiHealth:", e);
  }
}

export async function supabaseSaveUserProfile(
  profile: SupabaseUserProfile,
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const { error } = await getClient()!
      .from("user_profiles")
      .upsert(
        { ...profile, updated_at: new Date().toISOString() },
        { onConflict: "principal" },
      );
    if (error) console.warn("[Supabase]", error.message);
  } catch (e) {
    console.warn("[Supabase] saveUserProfile:", e);
  }
}

// ─── Read helpers (return [] on error, never throw) ────────────────────────────

export async function supabaseGetDetections(
  userId: string,
): Promise<SupabaseDetection[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const { data, error } = await getClient()!
      .from("detections")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) console.warn("[Supabase]", error.message);
    return (data as SupabaseDetection[]) ?? [];
  } catch (e) {
    console.warn("[Supabase] getDetections:", e);
    return [];
  }
}

export async function supabaseGetChatHistory(
  userId: string,
): Promise<SupabaseChatMessage[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const { data, error } = await getClient()!
      .from("chat_messages")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(20);
    if (error) console.warn("[Supabase]", error.message);
    return (data as SupabaseChatMessage[]) ?? [];
  } catch (e) {
    console.warn("[Supabase] getChatHistory:", e);
    return [];
  }
}

export async function supabaseGetRentalListings(): Promise<
  SupabaseRentalListing[]
> {
  if (!isSupabaseConfigured()) return [];
  try {
    const { data, error } = await getClient()!
      .from("rental_listings")
      .select("*")
      .eq("status", "available")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) console.warn("[Supabase]", error.message);
    return (data as SupabaseRentalListing[]) ?? [];
  } catch (e) {
    console.warn("[Supabase] getRentalListings:", e);
    return [];
  }
}

export async function supabaseGetMandiPrices(
  crop?: string,
): Promise<SupabaseMandiPrice[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    let query = getClient()!
      .from("mandi_prices")
      .select("*")
      .order("fetched_at", { ascending: false })
      .limit(100);
    if (crop) query = query.ilike("commodity", `%${crop}%`);
    const { data, error } = await query;
    if (error) console.warn("[Supabase]", error.message);
    return (data as SupabaseMandiPrice[]) ?? [];
  } catch (e) {
    console.warn("[Supabase] getMandiPrices:", e);
    return [];
  }
}

export async function supabaseGetPestDetections(
  userId: string,
): Promise<SupabasePestDetection[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const { data, error } = await getClient()!
      .from("pest_detections")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) console.warn("[Supabase]", error.message);
    return (data as SupabasePestDetection[]) ?? [];
  } catch (e) {
    console.warn("[Supabase] getPestDetections:", e);
    return [];
  }
}

// ─── Shadow write-through helper ──────────────────────────────────────────────

type SupportedTable =
  | "detections"
  | "chat_messages"
  | "rental_listings"
  | "rental_bookings"
  | "mandi_prices"
  | "pest_detections"
  | "news_articles"
  | "api_health"
  | "user_profiles";

/**
 * Shadow write-through: writes data to Supabase simultaneously with IC backend.
 * Includes an idempotency key to prevent LOWC duplicate writes.
 * Fire-and-forget — never throws.
 */
export async function writeThrough(
  table: SupportedTable,
  data: Record<string, unknown>,
): Promise<void> {
  if (!isSupabaseConfigured()) return;
  try {
    const payload = {
      ...data,
      _idempotency_key: generateNonce(),
      _written_at: new Date().toISOString(),
    };
    const { error } = await getClient()!
      .from(table)
      .upsert(payload, { onConflict: "id" });
    if (error) console.warn(`[Supabase writeThrough:${table}]`, error.message);
  } catch (e) {
    console.warn(`[Supabase writeThrough:${table}]`, e);
  }
}
