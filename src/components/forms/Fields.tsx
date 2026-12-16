"use client";

import { useId, useRef, useState } from "react";
import { Check, Paperclip, X } from "lucide-react";
import { FILE_RULES, validateFile } from "@/lib/enquiry";
import { cn } from "@/lib/utils";

const fieldLabel = "eyebrow text-navy-deep";
const errorCls = "mt-2 text-xs font-medium text-[#b91c1c]";

export function TextField({
  label,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  autoComplete,
  inputMode,
  required,
  suffix,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  required?: boolean;
  suffix?: React.ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>
        {label} {required && <span className="text-navy">*</span>}
      </label>
      <div
        className={cn(
          "mt-2.5 flex items-center rounded-xl border bg-grey-light/50 px-4 transition-colors focus-within:border-navy focus-within:bg-white",
          error ? "border-[#b91c1c]" : "border-grey-border",
        )}
      >
        <input
          id={id}
          type={type}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-e` : undefined}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-w-0 bg-transparent py-3.5 font-sans text-base font-medium text-navy-deep outline-none placeholder:font-normal placeholder:text-muted/65 focus-visible:outline-none"
        />
        {suffix}
      </div>
      {error && (
        <p id={`${id}-e`} role="alert" className={errorCls}>
          {error}
        </p>
      )}
    </div>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  error,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
  required?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className={fieldLabel}>
          {label} {required && <span className="text-navy">*</span>}
        </label>
        <span className="text-[0.7rem] text-muted tabular-nums">{value.length} / 2000</span>
      </div>
      <textarea
        id={id}
        rows={5}
        maxLength={2000}
        value={value}
        placeholder={placeholder}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-e` : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "mt-2.5 w-full resize-y rounded-xl border bg-grey-light/50 p-4 font-sans text-[0.95rem] leading-relaxed text-navy-deep outline-none transition-colors placeholder:text-muted/65 focus:border-navy focus:bg-white",
          error ? "border-[#b91c1c]" : "border-grey-border",
        )}
        data-lenis-prevent
      />
      {error && (
        <p id={`${id}-e`} role="alert" className={errorCls}>
          {error}
        </p>
      )}
    </div>
  );
}

/** Chip group — single or multi select, keyboard accessible. */
export function ChoiceGroup({
  label,
  options,
  value,
  onChange,
  multiple,
  error,
  required,
}: {
  label: string;
  options: string[];
  value: string | string[];
  onChange: (v: string | string[]) => void;
  multiple?: boolean;
  error?: string;
  required?: boolean;
}) {
  const id = useId();
  const selected = (o: string) => (Array.isArray(value) ? value.includes(o) : value === o);
  const toggle = (o: string) => {
    if (multiple && Array.isArray(value))
      onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o]);
    else onChange(o);
  };
  return (
    <fieldset aria-describedby={error ? `${id}-e` : undefined}>
      <legend className={fieldLabel}>
        {label} {required && <span className="text-navy">*</span>}{" "}
        {multiple && <span className="normal-case tracking-normal text-muted">(select all that apply)</span>}
      </legend>
      <div className="mt-3.5 flex flex-wrap gap-2" role={multiple ? "group" : "radiogroup"}>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            role={multiple ? "checkbox" : "radio"}
            aria-checked={selected(o)}
            onClick={() => toggle(o)}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors duration-200",
              selected(o)
                ? "border-navy bg-navy text-white shadow-sm"
                : "border-grey-border bg-grey-light/70 text-text hover:border-navy/40 hover:text-navy",
            )}
          >
            {selected(o) && <Check className="size-3.5" strokeWidth={2.2} />}
            {o}
          </button>
        ))}
      </div>
      {error && (
        <p id={`${id}-e`} role="alert" className={errorCls}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function FileDrop({
  files,
  onChange,
  error,
}: {
  files: File[];
  onChange: (f: File[]) => void;
  error?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [local, setLocal] = useState<string | null>(null);

  const add = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    const problems = incoming.map(validateFile).filter(Boolean) as string[];
    const ok = incoming.filter((f) => !validateFile(f));
    const next = [...files, ...ok].slice(0, FILE_RULES.maxFiles);
    if (files.length + ok.length > FILE_RULES.maxFiles)
      problems.push(`Only ${FILE_RULES.maxFiles} files can be attached.`);
    setLocal(problems.length ? problems.join(" · ") : null);
    onChange(next);
  };

  const fmt = (b: number) =>
    b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(b / 1024)} KB`;

  return (
    <div>
      <p className={fieldLabel}>Attachments (optional)</p>
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          add(e.dataTransfer.files);
        }}
        className={cn(
          "mt-2.5 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 py-9 text-center transition-colors",
          drag ? "border-navy bg-navy-tint" : "border-grey-border bg-grey-light/50 hover:border-navy/40",
        )}
      >
        <Paperclip className="size-5 text-navy" strokeWidth={1.6} />
        <p className="text-sm font-medium text-text">Drop floor plans, drawings or reference images — or click to browse</p>
        <p className="text-xs text-muted">
          PDF, JPG, PNG, WEBP, DWG, ZIP · up to 10 MB each · max {FILE_RULES.maxFiles} files
        </p>
        <input
          ref={input}
          type="file"
          multiple
          accept={FILE_RULES.accept.join(",")}
          className="hidden"
          onChange={(e) => {
            add(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {files.length > 0 && (
        <ul className="mt-4 flex flex-col gap-2">
          {files.map((f, i) => (
            <li
              key={f.name + i}
              className="flex items-center justify-between rounded-xl border border-grey-border bg-white px-4 py-3 text-sm"
            >
              <span className="truncate text-navy-deep">{f.name}</span>
              <span className="ml-4 flex shrink-0 items-center gap-4 text-xs text-muted">
                {fmt(f.size)}
                <button
                  type="button"
                  aria-label={`Remove ${f.name}`}
                  onClick={() => onChange(files.filter((_, k) => k !== i))}
                  className="text-text hover:text-navy"
                >
                  <X className="size-4" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {(local || error) && (
        <p role="alert" className={errorCls}>
          {local || error}
        </p>
      )}
    </div>
  );
}

export function Consent({
  checked,
  onChange,
  error,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  error?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-4">
        <span className="relative mt-0.5 shrink-0">
          <input
            id={id}
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            className="peer size-5 cursor-pointer appearance-none rounded border border-navy/30 bg-white checked:border-navy checked:bg-navy"
            aria-invalid={!!error}
          />
          <Check
            className="pointer-events-none absolute inset-0.5 size-4 text-white opacity-0 peer-checked:opacity-100"
            strokeWidth={2.2}
          />
        </span>
        <span className="text-sm leading-relaxed text-text">
          I agree that The Studio R may use these details to respond to my enquiry, as described in the{" "}
          <a href="/privacy-policy" className="underline underline-offset-4 hover:text-navy">
            Privacy Policy
          </a>
          . <span className="text-navy">*</span>
        </span>
      </label>
      {error && (
        <p role="alert" className={errorCls}>
          {error}
        </p>
      )}
    </div>
  );
}
