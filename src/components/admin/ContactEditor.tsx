"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Loader2, Save } from "lucide-react";
import { saveContactAction } from "@/app/admin/dashboard/contact/actions";
import { ContactPhotoField } from "@/components/admin/ContactPhotoField";
import type { ContactPageContent } from "@/lib/contact-content";

interface ContactEditorProps {
  initialContent: ContactPageContent;
  tableReady: boolean;
  errorMessage: string | null;
}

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

export function ContactEditor({
  initialContent,
}: ContactEditorProps) {
  const [content, setContent] = useState<ContactPageContent>(initialContent);
  const contentRef = useRef<ContactPageContent>(initialContent);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    contentRef.current = content;
  }, [content]);

  const applyUpdate = (
    updater: (prev: ContactPageContent) => ContactPageContent,
  ): ContactPageContent => {
    const next = updater(contentRef.current);
    contentRef.current = next;
    setContent(next);
    return next;
  };

  const persistContact = async (snapshot: ContactPageContent): Promise<boolean> => {
    setSaving(true);
    setSaved(false);
    setError(null);

    const res = await saveContactAction(snapshot);
    setSaving(false);
    setSaved(res.ok);
    setError(res.ok ? null : (res.error ?? "Failed to save contact settings."));
    return res.ok;
  };

  return (
    <div className="space-y-6">
      {/* Section 01: Page Matter & Images */}
      <section className="rounded-2xl border border-grey-border bg-white p-6">
        <div className="flex items-center gap-3 border-b border-grey-border pb-4">
          <span className="inline-flex size-8 items-center justify-center rounded-xl bg-navy-tint font-mono text-xs font-semibold text-navy">
            01
          </span>
          <div>
            <h3 className="font-serif text-xl text-navy-deep">Hero Copy &amp; Photos</h3>
            <p className="text-xs text-muted">
              Page heading, intro text, hero banner photo, and studio location photo
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              label="Eyebrow"
              value={content.eyebrow}
              onChange={(val) =>
                setContent((prev) => ({ ...prev, eyebrow: val }))
              }
            />
            <TextField
              label="Enquiry Form Label"
              value={content.enquiryLabel}
              onChange={(val) =>
                setContent((prev) => ({ ...prev, enquiryLabel: val }))
              }
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              label="Page Heading"
              hint="Use new lines for line breaks"
              value={content.heading}
              multiline
              rows={2}
              onChange={(val) =>
                setContent((prev) => ({ ...prev, heading: val }))
              }
            />
            <TextField
              label="Intro Description"
              value={content.intro}
              multiline
              rows={2}
              onChange={(val) =>
                setContent((prev) => ({ ...prev, intro: val }))
              }
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <ContactPhotoField
              label="Hero Banner Photo (Optional)"
              slotKey="hero"
              value={content.heroImage}
              onChange={async (url) => {
                const next = applyUpdate((prev) => ({ ...prev, heroImage: url }));
                const ok = await persistContact(next);
                if (!ok) throw new Error("Failed to save contact photo to database.");
              }}
            />
            <ContactPhotoField
              label="Studio Photo (Optional)"
              slotKey="studio"
              value={content.studioImage}
              onChange={async (url) => {
                const next = applyUpdate((prev) => ({ ...prev, studioImage: url }));
                const ok = await persistContact(next);
                if (!ok) throw new Error("Failed to save contact photo to database.");
              }}
            />
          </div>
        </div>
      </section>

      {/* Section 02: Studio Contact Channels */}
      <section className="rounded-2xl border border-grey-border bg-white p-6">
        <div className="flex items-center gap-3 border-b border-grey-border pb-4">
          <span className="inline-flex size-8 items-center justify-center rounded-xl bg-navy-tint font-mono text-xs font-semibold text-navy">
            02
          </span>
          <div>
            <h3 className="font-serif text-xl text-navy-deep">Studio Contact Details</h3>
            <p className="text-xs text-muted">
              Email, phone, WhatsApp number, consultation hours, and studio address
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <TextField
            label="Email"
            value={content.email}
            onChange={(val) => setContent((prev) => ({ ...prev, email: val }))}
          />
          <TextField
            label="Phone"
            value={content.phone}
            onChange={(val) => setContent((prev) => ({ ...prev, phone: val }))}
          />
          <TextField
            label="WhatsApp Number"
            value={content.whatsapp}
            onChange={(val) => setContent((prev) => ({ ...prev, whatsapp: val }))}
          />
          <TextField
            label="Studio Hours"
            value={content.hours}
            onChange={(val) => setContent((prev) => ({ ...prev, hours: val }))}
          />
        </div>

        <div className="mt-4">
          <TextField
            label="Studio Address"
            hint="One line per address line"
            value={content.address.join("\n")}
            multiline
            rows={3}
            onChange={(val) =>
              setContent((prev) => ({ ...prev, address: val.split("\n") }))
            }
          />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-grey-border pt-5">
          <div>
            {error && <p className="text-xs font-medium text-red-700">{error}</p>}
            {saved && !error && (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <Check className="size-3.5" />
                Changes saved to Supabase and published to the Contact page.
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => persistContact(contentRef.current)}
            className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-navy-hover disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            <span>{saving ? "Saving..." : "Save Contact Details"}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
