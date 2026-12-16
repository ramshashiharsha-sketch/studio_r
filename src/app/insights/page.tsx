import type { Metadata } from "next";
import { EditorialCursor } from "@/components/home/EditorialPrimitives";
import { PageHero } from "@/components/layout/PageHero";
import { InsightCard } from "@/components/home/Insights";
import { InsightsMobileGallery } from "@/components/insights/InsightsMobileGallery";
import { FinalCTA } from "@/components/home/FinalCTA";
import { getInsightsContent } from "@/lib/insights-content-server";

export const metadata: Metadata = {
  title: "Insights",
  description: "Interior design articles, materials & finishes, and practical home interior tips from The Studio R.",
};

export default async function InsightsPage() {
  const insightsList = await getInsightsContent();
  const [lead, ...rest] = insightsList;
  return (
    <div data-editorial-root>
      <EditorialCursor />
      <PageHero
        eyebrow="Studio Insights"
        title={
          <>
            Notes on space,
            <br />
            materials &amp; living.
          </>
        }
        intro="Thinking on calm residential proportions, natural material pairings, modular kitchens, and thoughtful interior execution."
        crumbs={[{ label: "Insights" }]}
      />
      <section className="bg-grey-light pt-8 pb-24 lg:pb-36">
        <InsightsMobileGallery insights={insightsList} />
        <div className="wrap hidden md:block">
          {lead && <InsightCard post={lead} large />}
          {rest.length > 0 && (
            <div className="mt-20 grid gap-12 border-t border-grey-border pt-16 md:grid-cols-2 lg:gap-16">
              {rest.map((p) => (
                <InsightCard key={p.slug} post={p} />
              ))}
            </div>
          )}
        </div>
      </section>
      <FinalCTA image="/images/interior-light.png" />
    </div>
  );
}
