"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Loader2, Save } from "lucide-react";
import { saveHomeSectionAction } from "@/app/admin/dashboard/home-actions";
import { HomePhotoField } from "@/components/admin/HomePhotoField";
import { HomeVideoField } from "@/components/admin/HomeVideoField";
import type { HomePageContent, HomeSectionKey } from "@/lib/home-content";
import { cn } from "@/lib/utils";

interface HomePageEditorProps {
  initialContent: HomePageContent;
  tableReady: boolean;
  errorMessage: string | null;
}

type SectionStatus = {
  saving?: boolean;
  saved?: boolean;
  error?: string | null;
};

const SECTION_META: { key: HomeSectionKey; index: string; label: string; subtitle: string }[] = [
  {
    key: "hero",
    index: "01",
    label: "Hero Section",
    subtitle: "Opening headline, intro description, scroll-end summary, and hero background photo",
  },
  {
    key: "about",
    index: "02",
    label: "Studio Introduction & Philosophy",
    subtitle: "About heading, studio descriptions, philosophy convictions, and dual editorial photos",
  },
  {
    key: "sectors",
    index: "03",
    label: "Spaces & Sectors",
    subtitle: "Section heading and each sector's title, description, and photo",
  },
  {
    key: "services",
    index: "04",
    label: "Interior Design Services",
    subtitle: "Section heading and each service's title, description, and photo",
  },
  {
    key: "projects",
    index: "05",
    label: "Selected Project Gallery",
    subtitle: "Section heading, archive card copy, and each project's title, summary, and cover photo",
  },
  {
    key: "craft",
    index: "06",
    label: "Materials & Craftsmanship",
    subtitle: "Section heading, intro description, and 3 craftsmanship pillars with photos",
  },
  {
    key: "insights",
    index: "07",
    label: "Insights & Notes",
    subtitle: "Section heading, journal note, and featured insight titles, excerpts, and photos",
  },
  {
    key: "contact",
    index: "08",
    label: "Begin Your Interior (Contact)",
    subtitle: "Contact section heading, description, and architectural backdrop photo",
  },
];

function TextField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  rows?: number;
}) {
  const baseClass =
    "mt-1.5 w-full rounded-xl border border-grey-border bg-white px-3.5 py-2.5 text-sm text-navy-deep transition-colors focus:border-navy focus:outline-none";

  return (
    <label className="block">
      <span className="text-xs font-semibold tracking-[0.04em] text-navy-deep uppercase">
        {label}
      </span>
      {multiline ? (
        <textarea
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={baseClass}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={baseClass}
        />
      )}
    </label>
  );
}

export function HomePageEditor({
  initialContent,
}: HomePageEditorProps) {
  const [content, setContent] = useState<HomePageContent>(initialContent);
  const contentRef = useRef<HomePageContent>(initialContent);
  useEffect(() => {
    contentRef.current = content;
  }, [content]);
  const [openKey, setOpenKey] = useState<HomeSectionKey | null>("hero");
  const [statusMap, setStatusMap] = useState<Partial<Record<HomeSectionKey, SectionStatus>>>({});

  const setStatus = (key: HomeSectionKey, next: SectionStatus) => {
    setStatusMap((prev) => ({ ...prev, [key]: next }));
  };

  const applyUpdate = (
    key: HomeSectionKey,
    updater: (prev: HomePageContent) => HomePageContent,
  ): HomePageContent => {
    const next = updater(contentRef.current);
    contentRef.current = next;
    setContent(next);
    setStatusMap((prev) =>
      prev[key]?.saved || prev[key]?.error
        ? { ...prev, [key]: { ...prev[key], saved: false, error: null } }
        : prev,
    );
    return next;
  };

  const persistSection = async (key: HomeSectionKey, snapshot: HomePageContent) => {
    setStatus(key, { saving: true, saved: false, error: null });

    let payload: {
      sectionKey: HomeSectionKey;
      heading: string;
      description: string;
      content: Record<string, unknown>;
    };

    switch (key) {
      case "hero":
        payload = {
          sectionKey: "hero",
          heading: snapshot.hero.heading,
          description: snapshot.hero.description,
          content: {
            photo: snapshot.hero.photo,
            video: snapshot.hero.video,
            finalHeading: snapshot.hero.finalHeading,
            finalDescription: snapshot.hero.finalDescription,
          },
        };
        break;
      case "about":
        payload = {
          sectionKey: "about",
          heading: snapshot.about.heading,
          description: snapshot.about.description,
          content: {
            secondaryDescription: snapshot.about.secondaryDescription,
            primaryPhoto: snapshot.about.primaryPhoto,
            secondaryPhoto: snapshot.about.secondaryPhoto,
            floatingCaption: snapshot.about.floatingCaption,
            philosophyHeading: snapshot.about.philosophyHeading,
            convictions: snapshot.about.convictions,
          },
        };
        break;
      case "sectors":
        payload = {
          sectionKey: "sectors",
          heading: snapshot.sectors.heading,
          description: "",
          content: { items: snapshot.sectors.items },
        };
        break;
      case "services":
        payload = {
          sectionKey: "services",
          heading: snapshot.services.heading,
          description: "",
          content: { items: snapshot.services.items },
        };
        break;
      case "projects":
        payload = {
          sectionKey: "projects",
          heading: snapshot.projects.heading,
          description: "",
          content: {
            endCardHeading: snapshot.projects.endCardHeading,
            endCardDescription: snapshot.projects.endCardDescription,
            items: snapshot.projects.items,
          },
        };
        break;
      case "craft":
        payload = {
          sectionKey: "craft",
          heading: snapshot.craft.heading,
          description: snapshot.craft.description,
          content: { items: snapshot.craft.items },
        };
        break;
      case "insights":
        payload = {
          sectionKey: "insights",
          heading: snapshot.insights.heading,
          description: "",
          content: {
            journalDescription: snapshot.insights.journalDescription,
            items: snapshot.insights.items,
          },
        };
        break;
      case "contact":
        payload = {
          sectionKey: "contact",
          heading: snapshot.contact.heading,
          description: snapshot.contact.description,
          content: { photo: snapshot.contact.photo },
        };
        break;
    }

    const res = await saveHomeSectionAction(payload);
    if (!res.ok) {
      setStatus(key, {
        saving: false,
        saved: false,
        error: res.error ?? "Failed to save changes to Supabase.",
      });
      return;
    }

    setStatus(key, { saving: false, saved: true, error: null });
  };

  const renderSectionFields = (key: HomeSectionKey) => {
    switch (key) {
      case "hero":
        return (
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Hero Heading (use new line for 2nd line)"
                value={content.hero.heading}
                multiline
                rows={2}
                onChange={(val) =>
                  setContent((prev) => ({ ...prev, hero: { ...prev.hero, heading: val } }))
                }
              />
              <TextField
                label="Hero Description"
                value={content.hero.description}
                multiline
                rows={2}
                onChange={(val) =>
                  setContent((prev) => ({ ...prev, hero: { ...prev.hero, description: val } }))
                }
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Scroll-End Card Heading"
                value={content.hero.finalHeading}
                onChange={(val) =>
                  setContent((prev) => ({ ...prev, hero: { ...prev.hero, finalHeading: val } }))
                }
              />
              <TextField
                label="Scroll-End Card Description"
                value={content.hero.finalDescription}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    hero: { ...prev.hero, finalDescription: val },
                  }))
                }
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <HomePhotoField
                label="Hero Background Photo"
                sectionKey="hero"
                slotKey="background"
                value={content.hero.photo}
                onChange={async (url) => {
                  const next = applyUpdate("hero", (prev) => ({
                    ...prev,
                    hero: { ...prev.hero, photo: url },
                  }));
                  await persistSection("hero", next);
                }}
              />
              <HomeVideoField
                label="Hero Scroll Video (MP4 / WebM / MOV)"
                sectionKey="hero"
                slotKey="video"
                value={content.hero.video}
                onChange={async (url) => {
                  const next = applyUpdate("hero", (prev) => ({
                    ...prev,
                    hero: { ...prev.hero, video: url },
                  }));
                  await persistSection("hero", next);
                }}
              />
            </div>
          </div>
        );

      case "about":
        return (
          <div className="space-y-6">
            <TextField
              label="Section Heading (use new line for 2nd italic line)"
              value={content.about.heading}
              multiline
              rows={2}
              onChange={(val) =>
                setContent((prev) => ({ ...prev, about: { ...prev.about, heading: val } }))
              }
            />

            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Primary Description"
                value={content.about.description}
                multiline
                rows={4}
                onChange={(val) =>
                  setContent((prev) => ({ ...prev, about: { ...prev.about, description: val } }))
                }
              />
              <TextField
                label="Secondary Description"
                value={content.about.secondaryDescription}
                multiline
                rows={4}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    about: { ...prev.about, secondaryDescription: val },
                  }))
                }
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <HomePhotoField
                label="Primary Editorial Photo"
                sectionKey="about"
                slotKey="primary"
                value={content.about.primaryPhoto}
                onChange={async (url) => {
                  const next = applyUpdate("about", (prev) => ({
                    ...prev,
                    about: { ...prev.about, primaryPhoto: url },
                  }));
                  await persistSection("about", next);
                }}
              />
              <HomePhotoField
                label="Floating Detail Photo"
                sectionKey="about"
                slotKey="secondary"
                value={content.about.secondaryPhoto}
                onChange={async (url) => {
                  const next = applyUpdate("about", (prev) => ({
                    ...prev,
                    about: { ...prev.about, secondaryPhoto: url },
                  }));
                  await persistSection("about", next);
                }}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Floating Photo Caption"
                value={content.about.floatingCaption}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    about: { ...prev.about, floatingCaption: val },
                  }))
                }
              />
              <TextField
                label="Design Philosophy Subheading"
                value={content.about.philosophyHeading}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    about: { ...prev.about, philosophyHeading: val },
                  }))
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {content.about.convictions.map((item, idx) => (
                <div
                  key={item.number}
                  className="space-y-3 rounded-xl border border-grey-border bg-grey-light/40 p-4"
                >
                  <p className="font-mono text-xs font-semibold text-navy">
                    Conviction {item.number}
                  </p>
                  <TextField
                    label="Heading"
                    value={item.title}
                    onChange={(val) =>
                      setContent((prev) => {
                        const convictions = [...prev.about.convictions];
                        convictions[idx] = { ...convictions[idx], title: val };
                        return { ...prev, about: { ...prev.about, convictions } };
                      })
                    }
                  />
                  <TextField
                    label="Description"
                    value={item.statement}
                    multiline
                    rows={3}
                    onChange={(val) =>
                      setContent((prev) => {
                        const convictions = [...prev.about.convictions];
                        convictions[idx] = { ...convictions[idx], statement: val };
                        return { ...prev, about: { ...prev.about, convictions } };
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        );

      case "sectors":
        return (
          <div className="space-y-6">
            <TextField
              label="Section Heading"
              value={content.sectors.heading}
              onChange={(val) =>
                setContent((prev) => ({ ...prev, sectors: { ...prev.sectors, heading: val } }))
              }
            />

            <div className="grid gap-4 md:grid-cols-2">
              {content.sectors.items.map((item, idx) => (
                <div
                  key={item.slug}
                  className="space-y-4 rounded-xl border border-grey-border bg-grey-light/40 p-4"
                >
                  <p className="font-mono text-xs font-semibold text-navy">
                    Sector {String(idx + 1).padStart(2, "0")}
                  </p>
                  <TextField
                    label="Heading"
                    value={item.title}
                    onChange={(val) =>
                      setContent((prev) => {
                        const items = [...prev.sectors.items];
                        items[idx] = { ...items[idx], title: val };
                        return { ...prev, sectors: { ...prev.sectors, items } };
                      })
                    }
                  />
                  <TextField
                    label="Description"
                    value={item.tagline}
                    multiline
                    rows={2}
                    onChange={(val) =>
                      setContent((prev) => {
                        const items = [...prev.sectors.items];
                        items[idx] = { ...items[idx], tagline: val };
                        return { ...prev, sectors: { ...prev.sectors, items } };
                      })
                    }
                  />
                  <HomePhotoField
                    label="Sector Photo"
                    sectionKey="sectors"
                    slotKey={item.slug}
                    value={item.image}
                    onChange={async (url) => {
                      const next = applyUpdate("sectors", (prev) => {
                        const items = [...prev.sectors.items];
                        items[idx] = { ...items[idx], image: url };
                        return { ...prev, sectors: { ...prev.sectors, items } };
                      });
                      await persistSection("sectors", next);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        );

      case "services":
        return (
          <div className="space-y-6">
            <TextField
              label="Section Heading"
              value={content.services.heading}
              onChange={(val) =>
                setContent((prev) => ({ ...prev, services: { ...prev.services, heading: val } }))
              }
            />

            <div className="grid gap-4 md:grid-cols-2">
              {content.services.items.map((item, idx) => (
                <div
                  key={item.slug}
                  className="space-y-4 rounded-xl border border-grey-border bg-grey-light/40 p-4"
                >
                  <p className="font-mono text-xs font-semibold text-navy">
                    Service {item.number}
                  </p>
                  <TextField
                    label="Heading"
                    value={item.title}
                    onChange={(val) =>
                      setContent((prev) => {
                        const items = [...prev.services.items];
                        items[idx] = { ...items[idx], title: val };
                        return { ...prev, services: { ...prev.services, items } };
                      })
                    }
                  />
                  <TextField
                    label="Description"
                    value={item.short}
                    multiline
                    rows={3}
                    onChange={(val) =>
                      setContent((prev) => {
                        const items = [...prev.services.items];
                        items[idx] = { ...items[idx], short: val };
                        return { ...prev, services: { ...prev.services, items } };
                      })
                    }
                  />
                  <HomePhotoField
                    label="Service Photo"
                    sectionKey="services"
                    slotKey={item.slug}
                    value={item.image}
                    onChange={async (url) => {
                      const next = applyUpdate("services", (prev) => {
                        const items = [...prev.services.items];
                        items[idx] = { ...items[idx], image: url };
                        return { ...prev, services: { ...prev.services, items } };
                      });
                      await persistSection("services", next);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        );

      case "projects":
        return (
          <div className="space-y-6">
            <TextField
              label="Section Heading"
              value={content.projects.heading}
              onChange={(val) =>
                setContent((prev) => ({ ...prev, projects: { ...prev.projects, heading: val } }))
              }
            />

            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Archive End-Card Heading"
                value={content.projects.endCardHeading}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    projects: { ...prev.projects, endCardHeading: val },
                  }))
                }
              />
              <TextField
                label="Archive End-Card Description"
                value={content.projects.endCardDescription}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    projects: { ...prev.projects, endCardDescription: val },
                  }))
                }
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {content.projects.items.map((item, idx) => (
                <div
                  key={item.slug}
                  className="space-y-4 rounded-xl border border-grey-border bg-grey-light/40 p-4"
                >
                  <p className="font-mono text-xs font-semibold text-navy">
                    Project {String(idx + 1).padStart(2, "0")}
                  </p>
                  <TextField
                    label="Heading"
                    value={item.title}
                    onChange={(val) =>
                      setContent((prev) => {
                        const items = [...prev.projects.items];
                        items[idx] = { ...items[idx], title: val };
                        return { ...prev, projects: { ...prev.projects, items } };
                      })
                    }
                  />
                  <TextField
                    label="Description"
                    value={item.summary}
                    multiline
                    rows={3}
                    onChange={(val) =>
                      setContent((prev) => {
                        const items = [...prev.projects.items];
                        items[idx] = { ...items[idx], summary: val };
                        return { ...prev, projects: { ...prev.projects, items } };
                      })
                    }
                  />
                  <HomePhotoField
                    label="Cover Photo"
                    sectionKey="projects"
                    slotKey={item.slug}
                    value={item.cover}
                    onChange={async (url) => {
                      const next = applyUpdate("projects", (prev) => {
                        const items = [...prev.projects.items];
                        items[idx] = { ...items[idx], cover: url };
                        return { ...prev, projects: { ...prev.projects, items } };
                      });
                      await persistSection("projects", next);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        );

      case "craft":
        return (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Section Heading"
                value={content.craft.heading}
                onChange={(val) =>
                  setContent((prev) => ({ ...prev, craft: { ...prev.craft, heading: val } }))
                }
              />
              <TextField
                label="Section Description"
                value={content.craft.description}
                multiline
                rows={3}
                onChange={(val) =>
                  setContent((prev) => ({ ...prev, craft: { ...prev.craft, description: val } }))
                }
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {content.craft.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="space-y-4 rounded-xl border border-grey-border bg-grey-light/40 p-4"
                >
                  <p className="font-mono text-xs font-semibold text-navy">
                    Plate {item.number}
                  </p>
                  <TextField
                    label="Heading"
                    value={item.title}
                    onChange={(val) =>
                      setContent((prev) => {
                        const items = [...prev.craft.items];
                        items[idx] = { ...items[idx], title: val };
                        return { ...prev, craft: { ...prev.craft, items } };
                      })
                    }
                  />
                  <TextField
                    label="Description"
                    value={item.description}
                    multiline
                    rows={3}
                    onChange={(val) =>
                      setContent((prev) => {
                        const items = [...prev.craft.items];
                        items[idx] = { ...items[idx], description: val };
                        return { ...prev, craft: { ...prev.craft, items } };
                      })
                    }
                  />
                  <HomePhotoField
                    label="Plate Photo"
                    sectionKey="craft"
                    slotKey={item.id}
                    value={item.image}
                    onChange={async (url) => {
                      const next = applyUpdate("craft", (prev) => {
                        const items = [...prev.craft.items];
                        items[idx] = { ...items[idx], image: url };
                        return { ...prev, craft: { ...prev.craft, items } };
                      });
                      await persistSection("craft", next);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        );

      case "insights":
        return (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Section Heading"
                value={content.insights.heading}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    insights: { ...prev.insights, heading: val },
                  }))
                }
              />
              <TextField
                label="Studio Journal Description"
                value={content.insights.journalDescription}
                multiline
                rows={2}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    insights: { ...prev.insights, journalDescription: val },
                  }))
                }
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {content.insights.items.map((item, idx) => (
                <div
                  key={item.slug}
                  className="space-y-4 rounded-xl border border-grey-border bg-grey-light/40 p-4"
                >
                  <p className="font-mono text-xs font-semibold text-navy">
                    Article {String(idx + 1).padStart(2, "0")}
                  </p>
                  <TextField
                    label="Heading"
                    value={item.title}
                    multiline
                    rows={2}
                    onChange={(val) =>
                      setContent((prev) => {
                        const items = [...prev.insights.items];
                        items[idx] = { ...items[idx], title: val };
                        return { ...prev, insights: { ...prev.insights, items } };
                      })
                    }
                  />
                  <TextField
                    label="Description"
                    value={item.excerpt}
                    multiline
                    rows={3}
                    onChange={(val) =>
                      setContent((prev) => {
                        const items = [...prev.insights.items];
                        items[idx] = { ...items[idx], excerpt: val };
                        return { ...prev, insights: { ...prev.insights, items } };
                      })
                    }
                  />
                  <HomePhotoField
                    label="Article Photo"
                    sectionKey="insights"
                    slotKey={item.slug}
                    value={item.image}
                    onChange={async (url) => {
                      const next = applyUpdate("insights", (prev) => {
                        const items = [...prev.insights.items];
                        items[idx] = { ...items[idx], image: url };
                        return { ...prev, insights: { ...prev.insights, items } };
                      });
                      await persistSection("insights", next);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        );

      case "contact":
        return (
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Section Heading"
                value={content.contact.heading}
                onChange={(val) =>
                  setContent((prev) => ({ ...prev, contact: { ...prev.contact, heading: val } }))
                }
              />
              <TextField
                label="Section Description"
                value={content.contact.description}
                multiline
                rows={3}
                onChange={(val) =>
                  setContent((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, description: val },
                  }))
                }
              />
            </div>

            <div className="max-w-md">
              <HomePhotoField
                label="Backdrop Photo"
                sectionKey="contact"
                slotKey="backdrop"
                value={content.contact.photo}
                onChange={async (url) => {
                  const next = applyUpdate("contact", (prev) => ({
                    ...prev,
                    contact: { ...prev.contact, photo: url },
                  }));
                  await persistSection("contact", next);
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
                        Changes saved to Supabase and published to the homepage.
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
