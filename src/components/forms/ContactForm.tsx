"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { TextArea, TextField } from "@/components/forms/Fields";
import { validatePhone } from "@/lib/enquiry";
import { site } from "@/data/site";

/** Short general enquiry. Frontend-only: composes an email rather than claiming to submit. */
export function ContactForm() {
  const [v, setV] = useState({ name: "", email: "", phone: "", message: "" });
  const [e, setE] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);

  const set = (k: keyof typeof v) => (val: string) => {
    setV((s) => ({ ...s, [k]: val }));
    setE((s) => ({ ...s, [k]: "" }));
    setReady(false);
  };

  const check = () => {
    const err: Record<string, string> = {};
    if (v.name.trim().length < 2) err.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) err.email = "Enter a valid email.";
    if (v.phone && !validatePhone(v.phone)) err.phone = "Enter a valid number.";
    if (v.message.trim().length < 10) err.message = "Please add a short message.";
    setE(err);
    setReady(Object.keys(err).length === 0);
  };

  const body = `${v.message}\n\n— ${v.name}${v.phone ? `\n${v.phone}` : ""}\n${v.email}`;

  return (
    <form
      noValidate
      onSubmit={(ev) => {
        ev.preventDefault();
        check();
      }}
      className="flex flex-col gap-10"
    >
      <TextField label="Name" required value={v.name} onChange={set("name")} error={e.name} autoComplete="name" />
      <div className="grid gap-10 md:grid-cols-2">
        <TextField
          label="Email"
          required
          type="email"
          value={v.email}
          onChange={set("email")}
          error={e.email}
          autoComplete="email"
        />
        <TextField
          label="Phone (optional)"
          type="tel"
          value={v.phone}
          onChange={set("phone")}
          error={e.phone}
          autoComplete="tel"
        />
      </div>
      <TextArea label="Message" required value={v.message} onChange={set("message")} error={e.message} />
      {!ready ? (
        <button
          type="submit"
          className="min-h-12 self-start rounded-xl bg-navy px-6 py-3 text-[0.95rem] font-semibold text-white transition-colors hover:bg-navy-hover"
        >
          Prepare message
        </button>
      ) : (
        <div className="rounded-xl border border-grey-border bg-grey-light p-6">
          <p className="text-sm text-text">
            Online sending isn&apos;t connected yet. Open your email app with this message ready to send:
          </p>
          <a
            href={`mailto:${site.email}?subject=${encodeURIComponent(`Enquiry from ${v.name}`)}&body=${encodeURIComponent(body)}`}
            className="mt-5 inline-flex min-h-12 items-center gap-3 rounded-xl bg-navy px-6 py-3 text-[0.95rem] font-semibold text-white transition-colors hover:bg-navy-hover"
          >
            <Mail className="size-4" /> Open email
          </a>
        </div>
      )}
    </form>
  );
}
