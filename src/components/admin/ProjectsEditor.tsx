"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Loader2, Plus, Save } from "lucide-react";
import { saveProjectAction } from "@/app/admin/dashboard/projects/actions";
import { ProjectPhotoField } from "@/components/admin/ProjectPhotoField";
import { sectors } from "@/data/sectors";
import type { Project, SectorSlug } from "@/types";
import { cn } from "@/lib/utils";

interface ProjectsEditorProps {
  initialProjects: Project[];
  tableReady: boolean;
  errorMessage: string | null;
}

type ProjectStatus = {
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

export function ProjectsEditor({
  initialProjects,
}: ProjectsEditorProps) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const projectsRef = useRef<Project[]>(initialProjects);
  const [openSlug, setOpenSlug] = useState<string | null>(initialProjects[0]?.slug ?? null);
  const [statusMap, setStatusMap] = useState<Record<string, ProjectStatus>>({});

  useEffect(() => {
    projectsRef.current = projects;
  }, [projects]);

  const updateProject = (slug: string, updater: (prev: Project) => Project): Project[] => {
    const next = projectsRef.current.map((item) =>
      item.slug === slug ? updater(item) : item,
    );
    projectsRef.current = next;
    setProjects(next);
    return next;
  };

  const persistProject = async (slug: string, snapshot: Project[]): Promise<boolean> => {
    const index = snapshot.findIndex((item) => item.slug === slug);
    const project = snapshot[index];
    if (!project) return false;

    setStatusMap((prev) => ({
      ...prev,
      [slug]: { saving: true, saved: false, error: null },
    }));

    const res = await saveProjectAction({
      project,
      sortOrder: index + 1,
    });

    setStatusMap((prev) => ({
      ...prev,
      [slug]: {
        saving: false,
        saved: res.ok,
        error: res.ok ? null : (res.error ?? "Failed to save project."),
      },
    }));
    return res.ok;
  };

  return (
    <div className="space-y-4">
      {projects.map((project, index) => {
        const isOpen = openSlug === project.slug;
        const status = statusMap[project.slug] ?? {};
        const num = String(index + 1).padStart(2, "0");

        return (
          <section
            key={project.slug}
            className="overflow-hidden rounded-2xl border border-grey-border bg-white"
          >
            <button
              type="button"
              onClick={() => setOpenSlug(isOpen ? null : project.slug)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-grey-light/50"
            >
              <div className="flex items-center gap-4">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-navy-tint font-mono text-xs font-semibold text-navy">
                  {num}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-xl text-navy-deep">{project.title}</h3>
                    <span className="rounded-full bg-navy-tint px-2 py-0.5 text-[0.68rem] font-semibold text-navy">
                      {project.sample ? "Sample" : "Published"}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                    {project.location} · {project.area}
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
                    <div className="grid gap-4 sm:grid-cols-2">
                      <TextField
                        label="Project Title"
                        value={project.title}
                        onChange={(val) =>
                          updateProject(project.slug, (prev) => ({ ...prev, title: val }))
                        }
                      />

                      <label className="block">
                        <span className="text-xs font-semibold tracking-[0.04em] text-navy-deep uppercase">
                          Sector / Typology
                        </span>
                        <select
                          value={project.category}
                          onChange={(e) =>
                            updateProject(project.slug, (prev) => ({
                              ...prev,
                              category: e.target.value as SectorSlug,
                            }))
                          }
                          className="mt-1.5 w-full rounded-xl border border-grey-border bg-white px-3.5 py-2.5 text-sm text-text focus:border-navy focus:outline-none"
                        >
                          {sectors.map((sector) => (
                            <option key={sector.slug} value={sector.slug}>
                              {sector.title}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <TextField
                        label="Location"
                        value={project.location}
                        onChange={(val) =>
                          updateProject(project.slug, (prev) => ({ ...prev, location: val }))
                        }
                      />
                      <TextField
                        label="Area"
                        value={project.area}
                        onChange={(val) =>
                          updateProject(project.slug, (prev) => ({ ...prev, area: val }))
                        }
                      />
                      <TextField
                        label="Year / Status"
                        value={project.year}
                        onChange={(val) =>
                          updateProject(project.slug, (prev) => ({ ...prev, year: val }))
                        }
                      />
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-grey-border bg-grey-light/50 px-3.5 py-2.5">
                      <input
                        type="checkbox"
                        checked={project.sample}
                        onChange={(e) =>
                          updateProject(project.slug, (prev) => ({
                            ...prev,
                            sample: e.target.checked,
                          }))
                        }
                        className="size-4 rounded border-grey-border accent-navy"
                      />
                      <span className="text-xs font-medium text-navy-deep">
                        Mark as illustrative sample study
                      </span>
                    </label>

                    <TextField
                      label="Short Summary"
                      value={project.summary}
                      multiline
                      rows={2}
                      onChange={(val) =>
                        updateProject(project.slug, (prev) => ({ ...prev, summary: val }))
                      }
                    />

                    <TextField
                      label="The Spatial Brief (Description)"
                      value={project.description}
                      multiline
                      rows={3}
                      onChange={(val) =>
                        updateProject(project.slug, (prev) => ({ ...prev, description: val }))
                      }
                    />

                    <TextField
                      label="Scope of Work"
                      hint="One item per line"
                      value={project.scope.join("\n")}
                      multiline
                      rows={5}
                      onChange={(val) =>
                        updateProject(project.slug, (prev) => ({
                          ...prev,
                          scope: val.split("\n"),
                        }))
                      }
                    />

                    <div className="grid gap-4 sm:grid-cols-3">
                      <TextField
                        label="Design Approach"
                        value={project.approach}
                        multiline
                        rows={4}
                        onChange={(val) =>
                          updateProject(project.slug, (prev) => ({ ...prev, approach: val }))
                        }
                      />
                      <TextField
                        label="Execution"
                        value={project.execution}
                        multiline
                        rows={4}
                        onChange={(val) =>
                          updateProject(project.slug, (prev) => ({ ...prev, execution: val }))
                        }
                      />
                      <TextField
                        label="Detailing Focus"
                        value={project.challenges}
                        multiline
                        rows={4}
                        onChange={(val) =>
                          updateProject(project.slug, (prev) => ({ ...prev, challenges: val }))
                        }
                      />
                    </div>
                  </div>

                  {/* Images (Cover + Gallery) */}
                  <div className="space-y-4 lg:col-span-5">
                    <ProjectPhotoField
                      label="Cover Photo"
                      slug={project.slug}
                      slotKey="cover"
                      value={project.cover}
                      onChange={async (url) => {
                        const next = updateProject(project.slug, (prev) => ({
                          ...prev,
                          cover: url,
                        }));
                        const ok = await persistProject(project.slug, next);
                        if (!ok) throw new Error("Failed to save project cover photo to database.");
                      }}
                    />

                    <div className="space-y-3 rounded-xl border border-grey-border bg-white p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold tracking-[0.04em] text-navy-deep uppercase">
                          Gallery Photos ({project.gallery.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateProject(project.slug, (prev) => ({
                              ...prev,
                              gallery: [...prev.gallery, ""],
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-navy/25 bg-white px-2.5 py-1 text-xs font-semibold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white"
                        >
                          <Plus className="size-3.5" />
                          <span>Add Photo</span>
                        </button>
                      </div>

                      {project.gallery.length === 0 ? (
                        <p className="text-xs text-muted">
                          No gallery photos yet. Click &ldquo;Add Photo&rdquo; to upload one.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {project.gallery.map((photoUrl, gIdx) => (
                            <ProjectPhotoField
                              key={`${project.slug}-gallery-${gIdx}`}
                              label={`Gallery Photo ${String(gIdx + 1).padStart(2, "0")}`}
                              slug={project.slug}
                              slotKey={`gallery-${gIdx + 1}`}
                              value={photoUrl}
                              onChange={async (url) => {
                                const next = updateProject(project.slug, (prev) => {
                                  const gallery = [...prev.gallery];
                                  gallery[gIdx] = url;
                                  return { ...prev, gallery };
                                });
                                const ok = await persistProject(project.slug, next);
                                if (!ok) throw new Error("Failed to save gallery photo to database.");
                              }}
                              onRemoveSlot={async () => {
                                const next = updateProject(project.slug, (prev) => ({
                                  ...prev,
                                  gallery: prev.gallery.filter((_, idx) => idx !== gIdx),
                                }));
                                const ok = await persistProject(project.slug, next);
                                if (!ok) throw new Error("Failed to save gallery photo to database.");
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-grey-border pt-5">
                  <div>
                    {status.error && (
                      <p className="text-xs font-medium text-red-700">{status.error}</p>
                    )}
                    {status.saved && !status.error && (
                      <p className="text-xs font-medium text-emerald-700">
                        Changes saved to Supabase and published to the Projects pages.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={status.saving}
                    onClick={() => persistProject(project.slug, projectsRef.current)}
                    className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-navy-hover disabled:opacity-60"
                  >
                    {status.saving ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Save className="size-4" />
                    )}
                    <span>{status.saving ? "Saving..." : `Save ${project.title}`}</span>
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
