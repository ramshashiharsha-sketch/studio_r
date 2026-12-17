"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { saveInsightAction } from "@/app/admin/dashboard/insights/actions";
import { InsightPhotoField } from "@/components/admin/InsightPhotoField";
import type { Insight } from "@/types";
import { cn } from "@/lib/utils";

interface InsightsEditorProps {
  initialInsights: Insight[];
  tableReady: boolean;
  errorMessage: string | null;
}

type InsightStatus = {
  saving?: boolean;
  saved?: boolean;
  error?: string | null;
};

function TextField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  hint,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  multiline?: boolean;
  rows?: number;
  hint?: string;
  type?: "text" | "date";
}) {
  return (
    <label className="block">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-semibold tracking-[0.04em] text-navy-deep uppercase">
          {label}
        </span>
        {hint && <span className="text-[0.7rem] text-muted">{hint}</span>}
      </div>
      {multiline ? (
        <textarea
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-grey-border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-text focus:border-navy focus:outline-none"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-grey-border bg-white px-3.5 py-2.5 text-sm text-text focus:border-navy focus:outline-none"
        />
      )}
    </label>
  );
}

export function InsightsEditor({
  initialInsights,
}: InsightsEditorProps) {
  const [insights, setInsights] = useState<Insight[]>(initialInsights);
  const insightsRef = useRef<Insight[]>(initialInsights);
  const [openSlug, setOpenSlug] = useState<string | null>(initialInsights[0]?.slug ?? null);
  const [statusMap, setStatusMap] = useState<Record<string, InsightStatus>>({});

  useEffect(() => {
    insightsRef.current = insights;
  }, [insights]);

  const updateInsight = (slug: string, updater: (prev: Insight) => Insight): Insight[] => {
    const next = insightsRef.current.map((item) =>
      item.slug === slug ? updater(item) : item,
    );
    insightsRef.current = next;
    setInsights(next);
    return next;
  };

  const persistInsight = async (slug: string, snapshot: Insight[]): Promise<boolean> => {
    const index = snapshot.findIndex((item) => item.slug === slug);
    const insight = snapshot[index];
    if (!insight) return false;

    setStatusMap((prev) => ({
      ...prev,
      [slug]: { saving: true, saved: false, error: null },
    }));

    const res = await saveInsightAction({
      insight,
      sortOrder: index + 1,
    });

    setStatusMap((prev) => ({
      ...prev,
      [slug]: {
        saving: false,
        saved: res.ok,
        error: res.ok ? null : (res.error ?? "Failed to save article."),
      },
    }));
    return res.ok;
  };

  return (
    <div className="space-y-4">
      {insights.map((article, index) => {
        const isOpen = openSlug === article.slug;
        const status = statusMap[article.slug] ?? {};
        const num = String(index + 1).padStart(2, "0");

        return (
          <section
            key={article.slug}
            className="overflow-hidden rounded-2xl border border-grey-border bg-white"
          >
            <button
              type="button"
              onClick={() => setOpenSlug(isOpen ? null : article.slug)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-grey-light/50"
            >
              <div className="flex items-center gap-4">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-navy-tint font-mono text-xs font-semibold text-navy">
                  {num}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-xl text-navy-deep">{article.title}</h3>
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    {article.category} · {article.date} · {article.readTime}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {status.saved && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[0.7rem] font-semibold text-emerald-700">
                    <Check className="size-3" />
                    Saved
                  </span>
                )}
                <ChevronDown
                  className={cn(
                    "size-5 text-muted transition-transform duration-200",
                    isOpen && "rotate-180 text-navy",
                  )}
                />
              </div>
            </button>

            {isOpen && (
              <div className="border-t border-grey-border px-6 py-6">
                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Matter Fields */}
                  <div className="space-y-4 lg:col-span-7">
                    <TextField
                      label="Article Title"
                      value={article.title}
                      onChange={(val) =>
                        updateInsight(article.slug, (prev) => ({ ...prev, title: val }))
                      }
                    />

                    <div className="grid gap-4 sm:grid-cols-3">
                      <TextField
                        label="Category"
                        value={article.category}
                        onChange={(val) =>
                          updateInsight(article.slug, (prev) => ({ ...prev, category: val }))
                        }
                      />
                      <TextField
                        label="Date"
                        type="date"
                        value={article.date}
                        onChange={(val) =>
                          updateInsight(article.slug, (prev) => ({ ...prev, date: val }))
                        }
                      />
                      <TextField
                        label="Read Time"
                        value={article.readTime}
                        onChange={(val) =>
                          updateInsight(article.slug, (prev) => ({ ...prev, readTime: val }))
                        }
                      />
                    </div>

                    <TextField
                      label="Excerpt / Summary"
                      value={article.excerpt}
                      multiline
                      rows={3}
                      onChange={(val) =>
                        updateInsight(article.slug, (prev) => ({ ...prev, excerpt: val }))
                      }
                    />

                    {/* Article Body Sections */}
                    <div className="space-y-3 border-t border-grey-border pt-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold tracking-[0.04em] text-navy-deep uppercase">
                          Article Sections ({article.body.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateInsight(article.slug, (prev) => ({
                              ...prev,
                              body: [...prev.body, { heading: "", text: "" }],
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-navy/25 bg-white px-2.5 py-1 text-xs font-semibold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white"
                        >
                          <Plus className="size-3.5" />
                          <span>Add Section</span>
                        </button>
                      </div>

                      {article.body.map((section, sIdx) => (
                        <div
                          key={sIdx}
                          className="space-y-3 rounded-xl border border-grey-border bg-grey-light/40 p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-semibold text-navy">
                              Paragraph {String(sIdx + 1).padStart(2, "0")}
                            </span>
                            {article.body.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateInsight(article.slug, (prev) => ({
                                    ...prev,
                                    body: prev.body.filter((_, idx) => idx !== sIdx),
                                  }))
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2 py-1 text-[0.7rem] font-semibold text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="size-3" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>

                          <TextField
                            label="Section Heading (Optional)"
                            value={section.heading ?? ""}
                            onChange={(val) =>
                              updateInsight(article.slug, (prev) => {
                                const body = [...prev.body];
                                body[sIdx] = { ...body[sIdx], heading: val };
                                return { ...prev, body };
                              })
                            }
                          />
                          <TextField
                            label="Paragraph Text"
                            value={section.text}
                            multiline
                            rows={4}
                            onChange={(val) =>
                              updateInsight(article.slug, (prev) => {
                                const body = [...prev.body];
                                body[sIdx] = { ...body[sIdx], text: val };
                                return { ...prev, body };
                              })
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Image */}
                  <div className="lg:col-span-5">
                    <InsightPhotoField
                      label="Article Cover Photo"
                      slug={article.slug}
                      value={article.image}
                      onChange={async (url) => {
                        const next = updateInsight(article.slug, (prev) => ({
                          ...prev,
                          image: url,
                        }));
                        const ok = await persistInsight(article.slug, next);
                        if (!ok) throw new Error("Failed to save article photo to database.");
                      }}
                    />
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-grey-border pt-5">
                  <div>
                    {status.error && (
                      <p className="text-xs font-medium text-red-700">{status.error}</p>
                    )}
                    {status.saved && !status.error && (
                      <p className="text-xs font-medium text-emerald-700">
                        Changes saved to Supabase and published to the Insights pages.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={status.saving}
                    onClick={() => persistInsight(article.slug, insightsRef.current)}
                    className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-navy-hover disabled:opacity-60"
                  >
                    {status.saving ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Save className="size-4" />
                    )}
                    <span>{status.saving ? "Saving..." : "Save Article"}</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
