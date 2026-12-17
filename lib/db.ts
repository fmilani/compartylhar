import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const url = process.env.SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

if (!url || !secretKey) {
  throw new Error(
    "Set SUPABASE_URL and SUPABASE_SECRET_KEY, in .env.local for development.",
  );
}

/**
 * The server's Supabase client. It uses the secret key, which bypasses row level security, so it
 * must never reach the browser: `server-only` makes importing it from a client component fail.
 * The app has its own guest cookies, so there's no Supabase Auth session to keep.
 */
export const db = createClient<Database>(url, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

/** Unwraps a Supabase response, throwing its error. */
export function must<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}
