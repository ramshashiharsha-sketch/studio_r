"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Loader2, Save } from "lucide-react";
import { saveAboutSectionAction } from "@/app/admin/dashboard/about/actions";
import { AboutPhotoField } from "@/components/admin/AboutPhotoField";
import type { AboutPageContent, AboutSectionKey } from "@/lib/about-content";
import { cn } from "@/lib/utils";

interface AboutEditorProps {
  initialContent: AboutPageContent;
  tableReady: boolean;
  errorMessage: string | null;
}

type SectionStatus = {
  saving?: boolean;
  saved?: boolean;
  error?: string | null;
};

const SECTION_META: {
  key: AboutSectionKey;
  index: string;
  label: string;
  subtitle: string;
}[] = [
  {
    key: "hero",
    index: "01",
    label: "Hero & Brand Introduction",
    subtitle: "Opening headline, intro description, backdrop photo, and inset studio plate",
  },
  {
    key: "philosophy",
    index: "02",
    label: "Design Philosophy & Convictions",
    subtitle: "Philosophy heading, manifesto lines, dual editorial photos, and four principles",
  },
  {
    key: "approach",
    index: "03",
    label: "Approach & Five Stages",
    subtitle: "Section heading and each of the 5 process stages with primary & detail photos",
  },
  {
    key: "commitment",
    index: "04",
    label: "Craftsmanship & Execution",
    subtitle: "Commitment heading, 3 material/joinery pillars with photos, and craftsman note",
  },
  {
    key: "closing",
    index: "05",
    label: "Closing Note",
    subtitle: "Closing headline, description, backdrop photo, and bottom studio summary",
  },
];

function TextField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  hint,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  multiline?: boolean;
  rows?: number;
  hint?: string;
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
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-grey-border bg-white px-3.5 py-2.5 text-sm text-text focus:border-navy focus:outline-none"
        />
      )}
    </label>
  );
}

function buildSectionPayload(key: AboutSectionKey, data: AboutPageContent) {
  switch (key) {
    case "hero":
      return {
        sectionKey: key,
        heading: data.hero.heading,
        description: data.hero.description,
        content: {
          eyebrow: data.hero.eyebrow,
          backdropPhoto: data.hero.backdropPhoto,
          insetPhoto: data.hero.insetPhoto,
          insetKicker: data.hero.insetKicker,
          insetCaption: data.hero.insetCaption,
        },
      };

    case "philosophy":
      return {
        sectionKey: key,
        heading: data.philosophy.heading,
        description: data.philosophy.description,
        content: {
          manifestoLines: data.philosophy.manifestoLines,
          primaryPhoto: data.philosophy.primaryPhoto,
          secondaryPhoto: data.philosophy.secondaryPhoto,
          secondaryLabel: data.philosophy.secondaryLabel,
          secondaryCaption: data.philosophy.secondaryCaption,
          convictions: data.philosophy.convictions,
        },
      };

    case "approach":
      return {
        sectionKey: key,
        heading: data.approach.heading,
        description: "",
        content: {
          stages: data.approach.stages,
        },
      };

    case "commitment":
      return {
        sectionKey: key,
        heading: data.commitment.heading,
        description: data.commitment.description,
        content: {
          pillars: data.commitment.pillars,
          specialistKicker: data.commitment.specialistKicker,
          specialistHeading: data.commitment.specialistHeading,
          specialistDescription: data.commitment.specialistDescription,
        },
      };

    case "closing":
      return {
        sectionKey: key,
        heading: data.closing.heading,
        description: data.closing.description,
        content: {
          photo: data.closing.photo,
          footerBrand: data.closing.footerBrand,
          footerServices: data.closing.footerServices,
        },
      };
  }
}

export function AboutEditor({
  initialContent,
}: AboutEditorProps) {
  const [content, setContent] = useState<AboutPageContent>(initialContent);
  const contentRef = useRef<AboutPageContent>(initialContent);
  const [openKey, setOpenKey] = useState<AboutSectionKey | null>("hero");
  const [statusMap, setStatusMap] = useState<Record<string, SectionStatus>>({});

  useEffect(() => {
    contentRef.current = content;
  }, [content]);

  const applyUpdate = (
    updater: (prev: AboutPageContent) => AboutPageContent,
  ): AboutPageContent => {
    const next = updater(contentRef.current);
    contentRef.current = next;
    setContent(next);
    return next;
  };

  const persistSection = async (key: AboutSectionKey, snapshot: AboutPageContent): Promise<boolean> => {
    setStatusMap((prev) => ({
      ...prev,
      [key]: { saving: true, saved: false, error: null },
    }));

    const payload = buildSectionPayload(key, snapshot);
    const res = await saveAboutSectionAction(payload);

    setStatusMap((prev) => ({
      ...prev,
      [key]: {
        saving: false,
        saved: res.ok,
        error: res.ok ? null : (res.error ?? "Failed to save changes."),
      },
    }));
    return res.ok;
  };

  const renderSectionFields = (key: AboutSectionKey) => {
    switch (key) {
      case "hero":
        return (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Eyebrow"
                value={content.hero.eyebrow}
                onChange={(val) =>
                  setContent((prev) => ({ ...prev, hero: { ...prev.hero, eyebrow: val } }))
                }
              />
              <TextField
                label="Hero Heading"
                hint="Use new lines for line breaks"
                value={content.hero.heading}
                multiline
                rows={3}
                onChange={(val) =>
                  setContent((prev) => ({ ...prev, hero: { ...prev.hero, heading: val } }))
                }
              />
            </div>

            <TextField
              label="Intro Description"
              value={content.hero.description}
              multiline
              rows={3}
              onChange={(val) =>
                setContent((prev) => ({ ...prev, hero: { ...prev.hero, description: val } }))
              }
            />

            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Inset Plate Kicker"
                value={content.hero.insetKicker}
                onChange={(val) =>
                  setContent((prev) => ({ ...prev, hero: { ...prev.hero, insetKicker: val } }))
                }
              />
              <TextField
                label="Inset Plate Caption"
                value={content.hero.insetCaption}
                onChange={(val) =>
                  setContent((prev) => ({ ...prev, hero: { ...prev.hero, insetCaption: val } }))
                }
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <AboutPhotoField
                label="Hero Backdrop Photo"
                sectionKey="hero"
                slotKey="backdrop"
                value={content.hero.backdropPhoto}
                onChange={async (url) => {
                  const next = applyUpdate((prev) => ({
                    ...prev,
                    hero: { ...prev.hero, backdropPhoto: url },
                  }));
                  const ok = await persistSection("hero", next);
                  if (!ok) throw new Error("Failed to save photo to database.");
                }}
              />
              <AboutPhotoField
                label="Inset Plate Photo"
                sectionKey="hero"
                slotKey="inset"
                value={content.hero.insetPhoto}
                onChange={async (url) => {
                  const next = applyUpdate((prev) => ({
                    ...prev,
                    hero: { ...prev.hero, insetPhoto: url },
                  }));
                  const ok = await persistSection("hero", next);
                  if (!ok) throw new Error("Failed to save photo to database.");
                }}
              />
            </div>
          </div>
        );

      case "philosophy":
        return (
          <div className="space-y-6">
            <TextField
              label="Philosophy Heading"
              value={content.philosophy.heading}
              onChange={(val) =>
                setContent((prev) => ({
                  ...prev,
                  philosophy: { ...prev.philosophy, heading: val },
                }))
              }
            />

            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Manifesto Paragraph 01"
                value={content.philosophy.manifestoLines[0] ?? ""}
                multiline
                rows={3}
                onChange={(val) =>
                  setContent((prev) => {
                    const lines = [...prev.philosophy.manifestoLines];
                    lines[0] = val;
                    return { ...prev, philosophy: { ...prev.philosophy, manifestoLines: lines } };
                  })
                }
              />
              <TextField
                label="Manifesto Paragraph 02"
                value={content.philosophy.manifestoLines[1] ?? ""}
                multiline
                rows={3}
                onChange={(val) =>
                  setContent((prev) => {
                    const lines = [...prev.philosophy.manifestoLines];
                    lines[1] = val;
                    return { ...prev, philosophy: { ...prev.philosophy, manifestoLines: lines } };
                  })
                }
              />
            </div>

            <TextField
              label="Studio Scope Description"
              value={content.philosophy.description}
              multiline
              rows={3}
              onChange={(val) =>
                setContent((prev) => ({
                  ...prev,
                  philosophy: { ...prev.philosophy, description: val },
                }))
              }
            />

            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Secondary Plate Label"
                value={content.philosophy.secondaryLabel}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    philosophy: { ...prev.philosophy, secondaryLabel: val },
                  }))
                }
              />
              <TextField
                label="Secondary Plate Caption"
                value={content.philosophy.secondaryCaption}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    philosophy: { ...prev.philosophy, secondaryCaption: val },
                  }))
                }
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <AboutPhotoField
                label="Primary Editorial Photo"
                sectionKey="philosophy"
                slotKey="primary"
                value={content.philosophy.primaryPhoto}
                onChange={async (url) => {
                  const next = applyUpdate((prev) => ({
                    ...prev,
                    philosophy: { ...prev.philosophy, primaryPhoto: url },
                  }));
                  const ok = await persistSection("philosophy", next);
                  if (!ok) throw new Error("Failed to save photo to database.");
                }}
              />
              <AboutPhotoField
                label="Secondary Detail Photo"
                sectionKey="philosophy"
                slotKey="secondary"
                value={content.philosophy.secondaryPhoto}
                onChange={async (url) => {
                  const next = applyUpdate((prev) => ({
                    ...prev,
                    philosophy: { ...prev.philosophy, secondaryPhoto: url },
                  }));
                  const ok = await persistSection("philosophy", next);
                  if (!ok) throw new Error("Failed to save photo to database.");
                }}
              />
            </div>

            <div className="space-y-3 border-t border-grey-border pt-5">
              <p className="text-xs font-semibold tracking-[0.04em] text-navy-deep uppercase">
                Four Studio Convictions
              </p>
              <div className="grid gap-4 md:grid-cols-2">
                {content.philosophy.convictions.map((conv, idx) => (
                  <div
                    key={conv.number}
                    className="space-y-3 rounded-xl border border-grey-border bg-grey-light/40 p-4"
                  >
                    <span className="font-mono text-xs font-semibold text-navy">
                      {conv.number}
                    </span>
                    <TextField
                      label="Title"
                      value={conv.title}
                      onChange={(val) =>
                        setContent((prev) => {
                          const convictions = [...prev.philosophy.convictions];
                          convictions[idx] = { ...convictions[idx], title: val };
                          return {
                            ...prev,
                            philosophy: { ...prev.philosophy, convictions },
                          };
                        })
                      }
                    />
                    <TextField
                      label="Statement"
                      value={conv.statement}
                      multiline
                      rows={3}
                      onChange={(val) =>
                        setContent((prev) => {
                          const convictions = [...prev.philosophy.convictions];
                          convictions[idx] = { ...convictions[idx], statement: val };
                          return {
                            ...prev,
                            philosophy: { ...prev.philosophy, convictions },
                          };
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case "approach":
        return (
          <div className="space-y-6">
            <TextField
              label="Section Heading"
              value={content.approach.heading}
              onChange={(val) =>
                setContent((prev) => ({
                  ...prev,
                  approach: { ...prev.approach, heading: val },
                }))
              }
            />

            <div className="space-y-4">
              {content.approach.stages.map((stage, idx) => (
                <div
                  key={stage.number}
                  className="space-y-4 rounded-xl border border-grey-border bg-grey-light/40 p-4"
                >
                  <p className="font-mono text-xs font-semibold text-navy">
                    Stage {stage.number}
                  </p>
                  <div className="grid gap-4 md:grid-cols-3">
                    <TextField
                      label="Discipline"
                      value={stage.discipline}
                      onChange={(val) =>
                        setContent((prev) => {
                          const stages = [...prev.approach.stages];
                          stages[idx] = { ...stages[idx], discipline: val };
                          return { ...prev, approach: { ...prev.approach, stages } };
                        })
                      }
                    />
                    <TextField
                      label="Bridge Label"
                      value={stage.bridge}
                      onChange={(val) =>
                        setContent((prev) => {
                          const stages = [...prev.approach.stages];
                          stages[idx] = { ...stages[idx], bridge: val };
                          return { ...prev, approach: { ...prev.approach, stages } };
                        })
                      }
                    />
                    <TextField
                      label="Headline"
                      value={stage.headline}
                      onChange={(val) =>
                        setContent((prev) => {
                          const stages = [...prev.approach.stages];
                          stages[idx] = { ...stages[idx], headline: val };
                          return { ...prev, approach: { ...prev.approach, stages } };
                        })
                      }
                    />
                  </div>

                  <TextField
                    label="Summary"
                    value={stage.summary}
                    multiline
                    rows={2}
                    onChange={(val) =>
                      setContent((prev) => {
                        const stages = [...prev.approach.stages];
                        stages[idx] = { ...stages[idx], summary: val };
                        return { ...prev, approach: { ...prev.approach, stages } };
                      })
                    }
                  />

                  <div className="grid gap-4 md:grid-cols-2">
                    <AboutPhotoField
                      label={`Stage ${stage.number} Primary Photo`}
                      sectionKey="approach"
                      slotKey={`stage-${stage.number}-primary`}
                      value={stage.primaryImage}
                      onChange={async (url) => {
                        const next = applyUpdate((prev) => {
                          const stages = [...prev.approach.stages];
                          stages[idx] = { ...stages[idx], primaryImage: url };
                          return { ...prev, approach: { ...prev.approach, stages } };
                        });
                        const ok = await persistSection("approach", next);
                        if (!ok) throw new Error("Failed to save stage photo to database.");
                      }}
                    />
                    <AboutPhotoField
                      label={`Stage ${stage.number} Detail Photo`}
                      sectionKey="approach"
                      slotKey={`stage-${stage.number}-secondary`}
                      value={stage.secondaryImage}
                      onChange={async (url) => {
                        const next = applyUpdate((prev) => {
                          const stages = [...prev.approach.stages];
                          stages[idx] = { ...stages[idx], secondaryImage: url };
                          return { ...prev, approach: { ...prev.approach, stages } };
                        });
                        const ok = await persistSection("approach", next);
                        if (!ok) throw new Error("Failed to save stage photo to database.");
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case "commitment":
        return (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Section Heading"
                value={content.commitment.heading}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    commitment: { ...prev.commitment, heading: val },
                  }))
                }
              />
              <TextField
                label="Section Description"
                value={content.commitment.description}
                multiline
                rows={3}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    commitment: { ...prev.commitment, description: val },
                  }))
                }
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {content.commitment.pillars.map((pillar, idx) => (
                <div
                  key={pillar.id}
                  className="space-y-4 rounded-xl border border-grey-border bg-grey-light/40 p-4"
                >
                  <p className="font-mono text-xs font-semibold text-navy">
                    Pillar {pillar.number}
                  </p>
                  <TextField
                    label="Title"
                    value={pillar.title}
                    onChange={(val) =>
                      setContent((prev) => {
                        const pillars = [...prev.commitment.pillars];
                        pillars[idx] = { ...pillars[idx], title: val };
                        return { ...prev, commitment: { ...prev.commitment, pillars } };
                      })
                    }
                  />
                  <TextField
                    label="Kicker"
                    value={pillar.kicker}
                    onChange={(val) =>
                      setContent((prev) => {
                        const pillars = [...prev.commitment.pillars];
                        pillars[idx] = { ...pillars[idx], kicker: val };
                        return { ...prev, commitment: { ...prev.commitment, pillars } };
                      })
                    }
                  />
                  <TextField
                    label="Caption"
                    value={pillar.caption}
                    onChange={(val) =>
                      setContent((prev) => {
                        const pillars = [...prev.commitment.pillars];
                        pillars[idx] = { ...pillars[idx], caption: val };
                        return { ...prev, commitment: { ...prev.commitment, pillars } };
                      })
                    }
                  />
                  <TextField
                    label="Description"
                    value={pillar.description}
                    multiline
                    rows={3}
                    onChange={(val) =>
                      setContent((prev) => {
                        const pillars = [...prev.commitment.pillars];
                        pillars[idx] = { ...pillars[idx], description: val };
                        return { ...prev, commitment: { ...prev.commitment, pillars } };
                      })
                    }
                  />
                  <AboutPhotoField
                    label="Pillar Photo"
                    sectionKey="commitment"
                    slotKey={pillar.id}
                    value={pillar.image}
                    onChange={async (url) => {
                      const next = applyUpdate((prev) => {
                        const pillars = [...prev.commitment.pillars];
                        pillars[idx] = { ...pillars[idx], image: url };
                        return { ...prev, commitment: { ...prev.commitment, pillars } };
                      });
                      const ok = await persistSection("commitment", next);
                      if (!ok) throw new Error("Failed to save pillar photo to database.");
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="space-y-4 border-t border-grey-border pt-5">
              <p className="text-xs font-semibold tracking-[0.04em] text-navy-deep uppercase">
                How We Work With Craftsmen Band
              </p>
              <div className="grid gap-4 md:grid-cols-2">
                <TextField
                  label="Kicker"
                  value={content.commitment.specialistKicker}
                  onChange={(val) =>
                    setContent((prev) => ({
                      ...prev,
                      commitment: { ...prev.commitment, specialistKicker: val },
                    }))
                  }
                />
                <TextField
                  label="Heading"
                  value={content.commitment.specialistHeading}
                  onChange={(val) =>
                    setContent((prev) => ({
                      ...prev,
                      commitment: { ...prev.commitment, specialistHeading: val },
                    }))
                  }
                />
              </div>
              <TextField
                label="Description"
                value={content.commitment.specialistDescription}
                multiline
                rows={3}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    commitment: { ...prev.commitment, specialistDescription: val },
                  }))
                }
              />
            </div>
          </div>
        );

      case "closing":
        return (
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Closing Heading"
                hint="Use new lines for line breaks"
                value={content.closing.heading}
                multiline
                rows={3}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    closing: { ...prev.closing, heading: val },
                  }))
                }
              />
              <TextField
                label="Closing Description"
                value={content.closing.description}
                multiline
                rows={3}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    closing: { ...prev.closing, description: val },
                  }))
                }
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Bottom Studio Label"
                value={content.closing.footerBrand}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    closing: { ...prev.closing, footerBrand: val },
                  }))
                }
              />
              <TextField
                label="Bottom Disciplines Summary"
                value={content.closing.footerServices}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    closing: { ...prev.closing, footerServices: val },
                  }))
                }
              />
            </div>

            <div className="max-w-md">
              <AboutPhotoField
                label="Closing Backdrop Photo"
                sectionKey="closing"
                slotKey="backdrop"
                value={content.closing.photo}
                onChange={async (url) => {
                  const next = applyUpdate((prev) => ({
                    ...prev,
                    closing: { ...prev.closing, photo: url },
                  }));
                  const ok = await persistSection("closing", next);
                  if (!ok) throw new Error("Failed to save closing photo to database.");
                }}
              />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-4">
      {SECTION_META.map((section) => {
        const isOpen = openKey === section.key;
        const status = statusMap[section.key] ?? {};

        return (
          <section
            key={section.key}
            className="overflow-hidden rounded-2xl border border-grey-border bg-white"
          >
            <button
              type="button"
              onClick={() => setOpenKey(isOpen ? null : section.key)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-grey-light/50"
            >
              <div className="flex items-center gap-4">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-navy-tint font-mono text-xs font-semibold text-navy">
                  {section.index}
                </span>
                <div>
                  <h3 className="font-serif text-xl text-navy-deep">{section.label}</h3>
                  <p className="mt-0.5 text-xs text-muted">{section.subtitle}</p>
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
                {renderSectionFields(section.key)}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-grey-border pt-5">
                  <div>
                    {status.error && (
                      <p className="text-xs font-medium text-red-700">{status.error}</p>
                    )}
                    {status.saved && !status.error && (
                      <p className="text-xs font-medium text-emerald-700">
                        Changes saved to Supabase and published to the About page.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={status.saving}
                    onClick={() => persistSection(section.key, contentRef.current)}
                    className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-navy-hover disabled:opacity-60"
                  >
                    {status.saving ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Save className="size-4" />
                    )}
                    <span>{status.saving ? "Saving..." : `Save ${section.label}`}</span>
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
