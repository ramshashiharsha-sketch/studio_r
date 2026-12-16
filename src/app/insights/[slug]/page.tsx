import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, insights as defaultInsights } from "@/data/content";
import { getInsightBySlug, getInsightsContent } from "@/lib/insights-content-server";
import { ChapterEyebrow, EditorialCursor } from "@/components/home/EditorialPrimitives";
import { RevealImage } from "@/components/animations/RevealImage";
import { RevealText } from "@/components/animations/RevealText";
import { InsightCard } from "@/components/home/Insights";
import { MobileSnapSlider } from "@/components/ui/MobileSnapSlider";
import { FinalCTA } from "@/components/home/FinalCTA";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return defaultInsights.map((i) => ({ slug: i.slug }));
}
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const i = await getInsightBySlug((await params).slug);
  return i ? { title: i.title, description: i.excerpt } : {};
}

export default async function InsightPage({ params }: Params) {
  const { slug } = await params;
  const insightsList = await getInsightsContent();
  const post = insightsList.find((item) => item.slug === slug);
  if (!post) notFound();
  const more = insightsList.filter((i) => i.slug !== post.slug).slice(0, 2);

  return (
    <div data-editorial-root>
      <EditorialCursor />
      <article className="bg-white">
        <header className="wrap pt-26 sm:pt-32 lg:pt-42">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-grey-border pb-5">
            <Link
              href="/insights"
              className="text-xs font-semibold text-muted transition-colors hover:text-navy"
            >
              ← Insights
            </Link>
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-muted">
              <span className="font-semibold text-navy">{post.category}</span>
              <span className="h-px w-5 bg-grey-border" aria-hidden="true" />
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span className="h-px w-5 bg-grey-border" aria-hidden="true" />
              <span>{post.readTime}</span>
            </div>
          </div>

          <RevealText as="h1" mode="words" scroll={false} className="type-lg mt-10 max-w-[22ch] text-navy-deep">
            {post.title}
          </RevealText>
          <p className="lede mt-8 max-w-2xl text-text">{post.excerpt}</p>
        </header>

        {post.image && (
          <div className="wrap mt-12 lg:mt-20">
            <RevealImage
              src={post.image}
              alt={post.title}
              preload
              className="aspect-[4/3] overflow-hidden rounded-2xl sm:aspect-[16/10] lg:aspect-[21/9]"
            />
          </div>
        )}

        <div className="wrap grid gap-12 py-16 lg:grid-cols-12 lg:py-28">
          <div className="flex flex-col gap-8 lg:col-span-7 lg:col-start-3">
            {post.body.map((b, i) => (
              <section key={i}>
                {b.heading && (
                  <h2 className="mt-6 mb-4 font-serif text-2xl font-normal text-navy-deep sm:text-3xl">
                    {b.heading}
                  </h2>
                )}
                <p
                  className={
                    i === 0
                      ? "font-serif text-2xl leading-[1.45] text-navy-deep"
                      : "text-[1.03rem] leading-[1.85] text-text"
                  }
                >
                  {b.text}
                </p>
              </section>
            ))}
          </div>
        </div>

        <section className="border-t border-grey-border bg-grey-light py-20 lg:py-28">
          <div className="wrap">
            <div className="border-b border-grey-border pb-6">
              <ChapterEyebrow index="↗" label="Continue Reading" />
            </div>
            <div className="mt-12 hidden gap-12 md:grid md:grid-cols-2 lg:gap-16">
              {more.map((m) => (
                <InsightCard key={m.slug} post={m} />
              ))}
            </div>
            <div className="-mx-5 mt-8 md:hidden">
              <MobileSnapSlider
                label="Continue reading"
                count={more.length}
                tone="light"
                nextLabels={more.map((m) => m.title)}
                swipeCue="Swipe articles"
              >
                {more.map((m) => (
                  <div key={m.slug} className="w-[84vw] max-w-[440px] shrink-0 snap-start">
                    <InsightCard post={m} />
                  </div>
                ))}
              </MobileSnapSlider>
            </div>
          </div>
        </section>
      </article>
      <FinalCTA image={post.image || "/images/interior-light.png"} />
    </div>
  );
}
