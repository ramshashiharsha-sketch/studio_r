import { sectors as defaultSectors } from "@/data/sectors";
import type { Sector } from "@/types";
import { getHomePageContent } from "./home-content-server";

/**
 * Public cached loader for all sectors, merging admin-managed homepage sector
 * overrides (title, tagline, image) onto the base sector definitions.
 */
export async function getSectorsContent(): Promise<Sector[]> {
  const homeContent = await getHomePageContent();
  const itemsBySlug = new Map(homeContent.sectors.items.map((item) => [item.slug, item]));

  return defaultSectors.map((sector) => {
    const override = itemsBySlug.get(sector.slug);
    if (!override) return sector;

    return {
      ...sector,
      title: override.title,
      tagline: override.tagline,
      image: override.image,
    };
  });
}

export async function getSectorBySlug(slug: string): Promise<Sector | undefined> {
  const list = await getSectorsContent();
  return list.find((item) => item.slug === slug);
}
