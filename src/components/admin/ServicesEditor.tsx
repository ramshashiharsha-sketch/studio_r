"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Loader2, Save } from "lucide-react";
import { saveServiceAction } from "@/app/admin/dashboard/services/actions";
import { ServicePhotoField } from "@/components/admin/ServicePhotoField";
import type { Service } from "@/types";
import { cn } from "@/lib/utils";

interface ServicesEditorProps {
  initialServices: Service[];
  tableReady: boolean;
  errorMessage: string | null;
}

type ServiceStatus = {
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

export function ServicesEditor({
  initialServices,
}: ServicesEditorProps) {
  const [services, setServices] = useState<Service[]>(initialServices);
  const servicesRef = useRef<Service[]>(initialServices);
  const [openSlug, setOpenSlug] = useState<string | null>(initialServices[0]?.slug ?? null);
  const [statusMap, setStatusMap] = useState<Record<string, ServiceStatus>>({});

  useEffect(() => {
    servicesRef.current = services;
  }, [services]);

  const updateService = (slug: string, updater: (prev: Service) => Service): Service[] => {
    const next = servicesRef.current.map((item) =>
      item.slug === slug ? updater(item) : item,
    );
    servicesRef.current = next;
    setServices(next);
    return next;
  };

  const persistService = async (slug: string, snapshot: Service[]): Promise<boolean> => {
    const index = snapshot.findIndex((item) => item.slug === slug);
    const service = snapshot[index];
    if (!service) return false;

    setStatusMap((prev) => ({
      ...prev,
      [slug]: { saving: true, saved: false, error: null },
    }));

    const res = await saveServiceAction({
      service,
      sortOrder: index + 1,
    });

    setStatusMap((prev) => ({
      ...prev,
      [slug]: {
        saving: false,
        saved: res.ok,
        error: res.ok ? null : (res.error ?? "Failed to save service."),
      },
    }));
    return res.ok;
  };

  return (
    <div className="space-y-4">
      {services.map((service) => {
        const isOpen = openSlug === service.slug;
        const status = statusMap[service.slug] ?? {};

        return (
          <section
            key={service.slug}
            className="overflow-hidden rounded-2xl border border-grey-border bg-white"
          >
            <button
              type="button"
              onClick={() => setOpenSlug(isOpen ? null : service.slug)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-grey-light/50"
            >
              <div className="flex items-center gap-4">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-navy-tint font-mono text-xs font-semibold text-navy">
                  {service.number}
                </span>
                <div>
                  <h3 className="font-serif text-xl text-navy-deep">{service.title}</h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted">{service.short}</p>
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
                  <div className="space-y-4 lg:col-span-7">
                    <div className="grid gap-4 sm:grid-cols-4">
                      <TextField
                        label="Number"
                        value={service.number}
                        onChange={(val) =>
                          updateService(service.slug, (prev) => ({ ...prev, number: val }))
                        }
                      />
                      <div className="sm:col-span-3">
                        <TextField
                          label="Service Title"
                          value={service.title}
                          onChange={(val) =>
                            updateService(service.slug, (prev) => ({ ...prev, title: val }))
                          }
                        />
                      </div>
                    </div>

                    <TextField
                      label="Short Summary"
                      value={service.short}
                      multiline
                      rows={2}
                      onChange={(val) =>
                        updateService(service.slug, (prev) => ({ ...prev, short: val }))
                      }
                    />

                    <TextField
                      label="Overview Description"
                      value={service.description}
                      multiline
                      rows={4}
                      onChange={(val) =>
                        updateService(service.slug, (prev) => ({ ...prev, description: val }))
                      }
                    />

                    <TextField
                      label="Delivery Note"
                      value={service.delivery}
                      multiline
                      rows={2}
                      onChange={(val) =>
                        updateService(service.slug, (prev) => ({ ...prev, delivery: val }))
                      }
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <TextField
                        label="Capabilities"
                        hint="One item per line"
                        value={service.capabilities.join("\n")}
                        multiline
                        rows={6}
                        onChange={(val) =>
                          updateService(service.slug, (prev) => ({
                            ...prev,
                            capabilities: val.split("\n"),
                          }))
                        }
                      />
                      <TextField
                        label="Deliverables"
                        hint="One item per line"
                        value={service.deliverables.join("\n")}
                        multiline
                        rows={6}
                        onChange={(val) =>
                          updateService(service.slug, (prev) => ({
                            ...prev,
                            deliverables: val.split("\n"),
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    <ServicePhotoField
                      label="Service Photo"
                      slug={service.slug}
                      value={service.image}
                      onChange={async (url) => {
                        const next = updateService(service.slug, (prev) => ({
                          ...prev,
                          image: url,
                        }));
                        const ok = await persistService(service.slug, next);
                        if (!ok) throw new Error("Failed to save service photo to database.");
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
                        Changes saved to Supabase and published to the Services pages.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={status.saving}
                    onClick={() => persistService(service.slug, servicesRef.current)}
                    className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-navy-hover disabled:opacity-60"
                  >
                    {status.saving ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Save className="size-4" />
                    )}
                    <span>{status.saving ? "Saving..." : `Save ${service.title}`}</span>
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
