import type { Metadata } from "next";
import { EditorialCursor } from "@/components/home/EditorialPrimitives";
import { PageHero } from "@/components/layout/PageHero";
import { ServiceIndex } from "@/components/ui/ServiceIndex";
import { Capability } from "@/components/home/Capability";
import { FinalCTA } from "@/components/home/FinalCTA";
import { getServicesContent } from "@/lib/services-content-server";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Complete home interiors, residential interior design, living rooms, bedrooms, modular kitchens, and custom wardrobes.",
};

export default async function ServicesPage() {
  const servicesList = await getServicesContent();

  return (
    <div data-editorial-root>
      <EditorialCursor />
      <PageHero
        eyebrow="Interior Services"
        title={
          <>
            Every room,
            <br />
            composed as one.
          </>
        }
        intro="Six focused interior disciplines — engage The Studio R for complete turnkey home interiors or for a dedicated living room, kitchen, bedroom, or wardrobe."
        crumbs={[{ label: "Services" }]}
      />
      <section className="bg-grey-light pt-6 pb-24 lg:pb-32">
        <div className="wrap">
          <ServiceIndex services={servicesList} />
        </div>
      </section>
      <Capability />
      <FinalCTA image="/images/construction.png" />
    </div>
  );
}
