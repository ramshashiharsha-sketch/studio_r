"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Loader2, Mail } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import {
  BUDGETS,
  emptyEnquiry,
  STEP_FIELDS,
  submitEnquiry,
  summarise,
  TIMELINES,
  validate,
  type EnquiryData,
  type Errors,
  type SubmitResult,
} from "@/lib/enquiry";
import { ChoiceGroup, Consent, FileDrop, TextArea, TextField } from "@/components/forms/Fields";
import { Button } from "@/components/ui/Button";
import { sectors } from "@/data/sectors";
import { services } from "@/data/services";
import { site } from "@/data/site";
import { cn, whatsappLink } from "@/lib/utils";
import { useLenis } from "@/components/animations/SmoothScroll";

const STEPS = ["About you", "Your project", "Budget & timing", "Details", "Review"];

export function EnquiryForm() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [data, setData] = useState<EnquiryData>(emptyEnquiry);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  const set = <K extends keyof EnquiryData>(k: K, v: EnquiryData[K]) => {
    setData((d) => ({ ...d, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const scrollTop = () => {
    if (!top.current) return;
    const y = top.current.getBoundingClientRect().top + window.scrollY - 120;
    if (lenis) lenis.scrollTo(y, { duration: 0.8 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const go = (to: number) => {
    if (to > step) {
      const e = validate(data, STEP_FIELDS.slice(step, to).flat());
      setErrors(e);
      if (Object.keys(e).length) return;
    }
    setDir(to > step ? 1 : -1);
    setStep(to);
    scrollTop();
  };

  const submit = async () => {
    const e = validate(data, STEP_FIELDS.flat());
    setErrors(e);
    if (Object.keys(e).length) {
      const first = STEP_FIELDS.findIndex((fs) => fs.some((f) => e[f]));
      if (first >= 0) setStep(first);
      return;
    }
    setSubmitting(true);
    const r = await submitEnquiry(data);
    setSubmitting(false);
    setResult(r);
    scrollTop();
  };

  const progress = ((step + 1) / STEPS.length) * 100;

  if (result && result.status !== "error") {
    return (
      <div ref={top}>
        <ResultPanel
          result={result}
          data={data}
          onReset={() => {
            setResult(null);
            setData(emptyEnquiry);
            setStep(0);
          }}
        />
      </div>
    );
  }

  return (
    <div ref={top} className="grid gap-14 lg:grid-cols-12">
      {/* Progress */}
      <aside className="lg:col-span-3">
        <div className="rounded-2xl border border-grey-border bg-white p-6 lg:sticky lg:top-32">
          <div className="flex items-baseline justify-between">
            <p className="eyebrow text-muted">
              Step {step + 1} of {STEPS.length}
            </p>
            <p className="font-serif text-2xl tabular-nums text-navy">{Math.round(progress)}%</p>
          </div>
          <div
            className="mt-4 h-1 w-full overflow-hidden rounded-full bg-grey-border"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            aria-label="Form progress"
          >
            <motion.div
              className="h-full bg-navy"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.7, ease: [0.77, 0, 0.175, 1] }}
            />
          </div>
          <ol className="mt-8 hidden flex-col gap-1 lg:flex">
            {STEPS.map((s, i) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => i < step && go(i)}
                  disabled={i > step}
                  className={cn(
                    "flex w-full items-center gap-3.5 py-2 text-left text-sm transition-colors",
                    i === step
                      ? "font-semibold text-navy-deep"
                      : i < step
                        ? "text-text hover:text-navy"
                        : "text-muted",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-md border text-[0.68rem] font-semibold",
                      i < step
                        ? "border-navy bg-navy text-white"
                        : i === step
                          ? "border-navy text-navy"
                          : "border-grey-border text-muted",
                    )}
                  >
                    {i < step ? <Check className="size-3" strokeWidth={2.4} /> : i + 1}
                  </span>
                  {s}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </aside>

      {/* Steps */}
      <form
        className="rounded-2xl border border-grey-border bg-white p-6 sm:p-10 lg:col-span-8 lg:col-start-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (step < STEPS.length - 1) go(step + 1);
          else submit();
        }}
        noValidate
      >
        <h2 className="type-md text-navy-deep">{STEPS[step]}</h2>
        <div className="relative mt-10 min-h-[24rem]">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={step}
              custom={dir}
              initial={{ opacity: 0, x: dir * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -40 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-10"
            >
              {step === 0 && (
                <>
                  <TextField
                    label="Full name"
                    required
                    value={data.name}
                    onChange={(v) => set("name", v)}
                    error={errors.name}
                    autoComplete="name"
                    placeholder="Your name"
                  />
                  <div className="grid gap-10 md:grid-cols-2">
                    <TextField
                      label="Phone / WhatsApp"
                      required
                      type="tel"
                      inputMode="tel"
                      value={data.phone}
                      onChange={(v) => set("phone", v)}
                      error={errors.phone}
                      autoComplete="tel"
                      placeholder="+91"
                    />
                    <TextField
                      label="Email"
                      required
                      type="email"
                      inputMode="email"
                      value={data.email}
                      onChange={(v) => set("email", v)}
                      error={errors.email}
                      autoComplete="email"
                      placeholder="you@company.com"
                    />
                  </div>
                </>
              )}
              {step === 1 && (
                <>
                  <ChoiceGroup
                    label="Project category"
                    required
                    options={sectors.map((s) => s.title)}
                    value={data.category}
                    onChange={(v) => set("category", v as string)}
                    error={errors.category}
                  />
                  <ChoiceGroup
                    label="Required services"
                    required
                    multiple
                    options={services.map((s) => s.title)}
                    value={data.services}
                    onChange={(v) => set("services", v as string[])}
                    error={errors.services}
                  />
                  <div className="grid gap-10 md:grid-cols-2">
                    <TextField
                      label="Project location"
                      required
                      value={data.location}
                      onChange={(v) => set("location", v)}
                      error={errors.location}
                      placeholder="City, State"
                      autoComplete="address-level2"
                    />
                    <TextField
                      label="Project area"
                      inputMode="decimal"
                      value={data.area}
                      onChange={(v) => set("area", v.replace(/[^\d.]/g, ""))}
                      error={errors.area}
                      placeholder="e.g. 4500"
                      suffix={
                        <select
                          aria-label="Area unit"
                          value={data.areaUnit}
                          onChange={(e) => set("areaUnit", e.target.value as EnquiryData["areaUnit"])}
                          className="bg-transparent text-sm text-text outline-none"
                        >
                          <option className="bg-white">sq ft</option>
                          <option className="bg-white">sq m</option>
                          <option className="bg-white">acres</option>
                        </select>
                      }
                    />
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <ChoiceGroup
                    label="Approximate budget"
                    required
                    options={BUDGETS}
                    value={data.budget}
                    onChange={(v) => set("budget", v as string)}
                    error={errors.budget}
                  />
                  <ChoiceGroup
                    label="When would you like to start?"
                    required
                    options={TIMELINES}
                    value={data.timeline}
                    onChange={(v) => set("timeline", v as string)}
                    error={errors.timeline}
                  />
                </>
              )}
              {step === 3 && (
                <>
                  <TextArea
                    label="Project description"
                    required
                    value={data.description}
                    onChange={(v) => set("description", v)}
                    error={errors.description}
                    placeholder="The home, what you'd like to design, how it will be used, anything that matters to you…"
                  />
                  <FileDrop files={data.files} onChange={(f) => set("files", f)} error={errors.files} />
                  <Consent checked={data.consent} onChange={(v) => set("consent", v)} error={errors.consent} />
                </>
              )}
              {step === 4 && <Review data={data} onEdit={(i) => go(i)} />}
            </motion.div>
          </AnimatePresence>
        </div>

        {result?.status === "error" && (
          <div role="alert" className="mt-10 rounded-xl border border-[#b91c1c]/40 bg-[#b91c1c]/5 p-5 text-sm text-text">
            <p className="font-medium text-navy-deep">Your enquiry wasn&apos;t sent.</p>
            <p className="mt-1 text-text">{result.message} Your answers are still here — you can try again.</p>
          </div>
        )}

        <div className="mt-12 flex items-center justify-between gap-4 border-t border-grey-border pt-8">
          <button
            type="button"
            onClick={() => go(step - 1)}
            disabled={step === 0}
            className="inline-flex min-h-12 items-center gap-2.5 px-2 eyebrow text-text hover:text-navy disabled:invisible"
          >
            <ArrowLeft className="size-4" strokeWidth={1.6} /> Back
          </button>
          {step < STEPS.length - 1 ? (
            <button
              type="submit"
              className="group inline-flex min-h-12 items-center gap-3 rounded-xl bg-navy px-6 py-3 text-[0.95rem] font-semibold text-white transition-colors hover:bg-navy-hover"
            >
              Continue <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" strokeWidth={1.6} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-12 items-center gap-3 rounded-xl bg-navy px-6 py-3 text-[0.95rem] font-semibold text-white transition-colors hover:bg-navy-hover disabled:opacity-60"
            >
              {submitting ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
              {submitting ? "Sending…" : "Submit enquiry"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function Review({ data, onEdit }: { data: EnquiryData; onEdit: (step: number) => void }) {
  const rows: { k: string; v: string; step: number }[] = [
    { k: "Name", v: data.name, step: 0 },
    { k: "Phone / WhatsApp", v: data.phone, step: 0 },
    { k: "Email", v: data.email, step: 0 },
    { k: "Category", v: data.category, step: 1 },
    { k: "Services", v: data.services.join(", "), step: 1 },
    { k: "Location", v: data.location, step: 1 },
    { k: "Area", v: data.area ? `${data.area} ${data.areaUnit}` : "—", step: 1 },
    { k: "Budget", v: data.budget, step: 2 },
    { k: "Timeline", v: data.timeline, step: 2 },
    { k: "Description", v: data.description, step: 3 },
    { k: "Attachments", v: data.files.length ? data.files.map((f) => f.name).join(", ") : "None", step: 3 },
  ];
  return (
    <dl className="border-t border-grey-border">
      {rows.map((r) => (
        <div
          key={r.k}
          className="flex flex-col gap-1.5 border-b border-grey-border py-4 sm:grid sm:grid-cols-12 sm:items-baseline sm:gap-4"
        >
          <dt className="eyebrow text-muted sm:col-span-3">{r.k}</dt>
          <dd className="min-w-0 break-words text-sm whitespace-pre-line text-text sm:col-span-8">{r.v}</dd>
          <button
            type="button"
            onClick={() => onEdit(r.step)}
            className="min-h-9 self-start text-left eyebrow text-navy hover:text-navy-deep sm:col-span-1 sm:self-auto sm:text-right"
          >
            Edit
          </button>
        </div>
      ))}
    </dl>
  );
}

function ResultPanel({
  result,
  data,
  onReset,
}: {
  result: SubmitResult;
  data: EnquiryData;
  onReset: () => void;
}) {
  const text = summarise(data);
  if (result.status === "success") {
    return (
      <div className="max-w-3xl rounded-2xl border border-grey-border bg-white p-8 sm:p-12">
        <span className="flex size-14 items-center justify-center rounded-xl bg-navy text-white">
          <Check className="size-6" />
        </span>
        <h2 className="type-lg mt-8 text-navy-deep">Thank you, {data.name.split(" ")[0]}.</h2>
        <p className="lede mt-6 text-text">
          Your enquiry has been received. A member of our team will be in touch to discuss next steps.
        </p>
        <Button href="/" variant="outline" className="mt-10">
          Back to home
        </Button>
      </div>
    );
  }
  return (
    <div className="max-w-3xl rounded-2xl border border-grey-border bg-white p-8 sm:p-12">
      <p className="eyebrow text-navy">Online submission not connected yet</p>
      <h2 className="type-md mt-6 text-navy-deep">Your enquiry is ready — but it has not been sent.</h2>
      <p className="mt-5 max-w-xl text-sm leading-relaxed text-text">
        This website&apos;s form isn&apos;t linked to a backend yet, so nothing was stored or transmitted. Send the prepared summary by email or WhatsApp and our team will reply directly.
        {data.files.length > 0 && " Please attach your files to the email."}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href={`mailto:${site.email}?subject=${encodeURIComponent(`Project enquiry — ${data.name}`)}&body=${encodeURIComponent(text)}`}
          className="inline-flex min-h-12 items-center gap-3 rounded-xl bg-navy px-6 py-3 text-[0.95rem] font-semibold text-white transition-colors hover:bg-navy-hover"
        >
          <Mail className="size-4" /> Send by email
        </a>
        <a
          href={whatsappLink(site.whatsapp, text)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-12 items-center gap-3 rounded-xl border border-navy/25 bg-white px-6 py-3 text-[0.95rem] font-semibold text-navy-deep hover:border-navy"
        >
          <WhatsAppIcon className="size-4 text-[#25D366]" /> Send on WhatsApp
        </a>
        <button type="button" onClick={onReset} className="min-h-12 px-4 py-3 eyebrow text-muted hover:text-navy">
          Start again
        </button>
      </div>
      <pre
        className="mt-10 max-h-80 overflow-auto rounded-xl border border-grey-border bg-grey-light p-6 font-sans text-xs leading-relaxed whitespace-pre-wrap text-text"
        data-lenis-prevent
      >
        {text}
      </pre>
    </div>
  );
}
