import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./config";

/** Creates a Supabase client for browser components, or null if env vars are missing. */
export function createSupabaseBrowserClient() {
  const config = getSupabaseConfig();
  if (!config) {
    return null;
  }
  return createBrowserClient(config.url, config.anonKey);
}
