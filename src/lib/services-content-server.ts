import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Service } from "@/types";
import { DEFAULT_SERVICES, mergeServices, type ServiceRow } from "./services-content";

const SERVICE_COLUMNS =
  "slug, number, title, short, description, image, capabilities, deliverables, delivery, sort_order, updated_at";

/**
 * Public cached loader for all services. Uses anonymous Supabase reads so it
 * can be cached with `use cache` and invalidated immediately via `updateTag`.
 */
export async function getServicesContent(): Promise<Service[]> {
  "use cache";
  cacheTag("services-content");
  cacheLife("hours");

  const config = getSupabaseConfig();
  if (!config) {
    return DEFAULT_SERVICES;
  }

  try {
    const supabase = createClient(config.url, config.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabase
      .from("services")
      .select(SERVICE_COLUMNS)
      .order("sort_order", { ascending: true });

    if (error || !data) {
      return DEFAULT_SERVICES;
    }

    return mergeServices(data as ServiceRow[]);
  } catch {
    return DEFAULT_SERVICES;
  }
}

export async function getServiceBySlug(slug: string): Promise<Service | undefined> {
  const list = await getServicesContent();
  return list.find((item) => item.slug === slug);
}

/**
 * Uncached loader for the Admin Services editor so administrators always see
 * the latest saved values and database connection status.
 */
export async function getServicesForAdmin(): Promise<{
  services: Service[];
  tableReady: boolean;
  errorMessage: string | null;
}> {
  await connection();
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      services: DEFAULT_SERVICES,
      tableReady: false,
      errorMessage: "Supabase environment variables are not configured.",
    };
  }

  const { data, error } = await supabase
    .from("services")
    .select(SERVICE_COLUMNS)
    .order("sort_order", { ascending: true });

  if (error) {
    return {
      services: DEFAULT_SERVICES,
      tableReady: false,
      errorMessage: error.message,
    };
  }

  return {
    services: mergeServices((data ?? []) as ServiceRow[]),
    tableReady: true,
    errorMessage: null,
  };
}
