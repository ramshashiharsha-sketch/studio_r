import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  DEFAULT_CONTACT_CONTENT,
  mergeContactContent,
  type ContactPageContent,
  type ContactRow,
} from "./contact-content";

const CONTACT_COLUMNS =
  "id, eyebrow, heading, intro, hero_image, studio_image, email, phone, whatsapp, hours, address, enquiry_label, updated_at";

/**
 * Public cached loader for the Contact page. Uses anonymous Supabase reads so it
 * can be cached with `use cache` and invalidated immediately via `updateTag`.
 */
export async function getContactContent(): Promise<ContactPageContent> {
  "use cache";
  cacheTag("contact-content");
  cacheLife("hours");

  const config = getSupabaseConfig();
  if (!config) {
    return DEFAULT_CONTACT_CONTENT;
  }

  try {
    const supabase = createClient(config.url, config.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabase
      .from("contact_settings")
      .select(CONTACT_COLUMNS)
      .eq("id", "default")
      .maybeSingle();

    if (error || !data) {
      return DEFAULT_CONTACT_CONTENT;
    }

    return mergeContactContent(data as ContactRow);
  } catch {
    return DEFAULT_CONTACT_CONTENT;
  }
}

/**
 * Uncached loader for the Admin Contact editor so administrators always see
 * the latest saved values and database connection status.
 */
export async function getContactContentForAdmin(): Promise<{
  content: ContactPageContent;
  tableReady: boolean;
  errorMessage: string | null;
}> {
  await connection();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      content: DEFAULT_CONTACT_CONTENT,
      tableReady: false,
      errorMessage: "Supabase environment variables are not configured.",
    };
  }

  const { data, error } = await supabase
    .from("contact_settings")
    .select(CONTACT_COLUMNS)
    .eq("id", "default")
    .maybeSingle();

  if (error) {
    return {
      content: DEFAULT_CONTACT_CONTENT,
      tableReady: false,
      errorMessage: error.message,
    };
  }

  return {
    content: mergeContactContent((data ?? null) as ContactRow | null),
    tableReady: true,
    errorMessage: null,
  };
}
