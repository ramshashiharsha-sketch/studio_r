import { Hero } from "@/components/home/Hero";
import { EditorialCursor } from "@/components/home/EditorialPrimitives";
import { HomeAbout } from "@/components/home/HomeAbout";
import { HomeSectors } from "@/components/home/HomeSectors";
import { HomeServices } from "@/components/home/HomeServices";
import { HomeProjects } from "@/components/home/HomeProjects";
import { HomeCraft } from "@/components/home/HomeCraft";
import { HomeInsights } from "@/components/home/HomeInsights";
import { HomeContact } from "@/components/home/HomeContact";

/* Header and footer are rendered by the root layout. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <div data-editorial-root>
        <EditorialCursor />
        <HomeAbout />
        <HomeSectors />
        <HomeServices />
        <HomeProjects />
        <HomeCraft />
        <HomeInsights />
        <HomeContact />
      </div>
    </>
  );
}
