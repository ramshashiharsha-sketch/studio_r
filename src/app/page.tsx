import { Hero } from "@/components/home/Hero";
import { EditorialCursor } from "@/components/home/EditorialPrimitives";
import { HomeAbout } from "@/components/home/HomeAbout";
import { HomeSectors } from "@/components/home/HomeSectors";
import { HomeServices } from "@/components/home/HomeServices";
import { HomeProjects } from "@/components/home/HomeProjects";
import { HomeCraft } from "@/components/home/HomeCraft";
import { HomeInsights } from "@/components/home/HomeInsights";
import { HomeContact } from "@/components/home/HomeContact";
import { getHomePageContent } from "@/lib/home-content-server";

/* Header and footer are rendered by the root layout. */
export default async function HomePage() {
  const homeContent = await getHomePageContent();

  return (
    <>
      <Hero content={homeContent.hero} />
      <div data-editorial-root>
        <EditorialCursor />
        <HomeAbout content={homeContent.about} />
        <HomeSectors content={homeContent.sectors} />
        <HomeServices content={homeContent.services} />
        <HomeProjects content={homeContent.projects} sectorsList={homeContent.sectors.items} />
        <HomeCraft content={homeContent.craft} />
        <HomeInsights content={homeContent.insights} />
        <HomeContact content={homeContent.contact} />
      </div>
    </>
  );
}
