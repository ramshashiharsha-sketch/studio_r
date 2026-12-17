"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ImageOff, Link2, Loader2, RefreshCw, Trash2, Upload } from "lucide-react";

export interface AdminPhotoActionResult {
  ok: boolean;
  url?: string;
  error?: string;
}

interface AdminPhotoFieldProps {
  label: string;
  value: string;
  hint?: string;
  onUpload: (file: File) => Promise<AdminPhotoActionResult>;
  onDelete: (currentUrl: string) => Promise<{ ok: boolean; error?: string }>;
  onChange: (nextUrl: string) => void | Promise<void>;
  onRemoveSlot?: () => void | Promise<void>;
}

/**
 * Reusable admin photo uploader and URL editor with immediate save feedback
 * and router cache refresh.
 */
export function AdminPhotoField({
  label,
  value,
  hint,
  onUpload,
  onDelete,
  onChange,
  onRemoveSlot,
}: AdminPhotoFieldProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"upload" | "delete" | "url" | null>(null);
  const [prevValue, setPrevValue] = useState(value);
  const [urlDraft, setUrlDraft] = useState(value);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (value !== prevValue) {
    setPrevValue(value);
    setUrlDraft(value);
  }

  const markSaved = () => {
    setSavedNotice(true);
    router.refresh();
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    setSavedNotice(false);
    setBusy("upload");

    try {
      const res = await onUpload(file);
      if (!res.ok || !res.url) {
        setError(res.error ?? "Unable to upload photo.");
        return;
      }

      await onChange(res.url);
      markSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const handleApplyUrl = async () => {
    const trimmed = urlDraft.trim();
    if (trimmed === value) return;

    setError(null);
    setSavedNotice(false);
    setBusy("url");

    try {
      await onChange(trimmed);
      markSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update photo URL.");
    } finally {
      setBusy(null);
    }
  };

  const handleDelete = async () => {
    setError(null);
    setSavedNotice(false);
    setBusy("delete");

    try {
      if (value) {
        const res = await onDelete(value);
        if (!res.ok) {
          setError(res.error ?? "Unable to delete photo.");
          return;
        }
      }

      if (onRemoveSlot) {
        await onRemoveSlot();
      } else {
        await onChange("");
      }
      markSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const canDelete = Boolean(value || onRemoveSlot);
  const urlDirty = urlDraft.trim() !== value;

  return (
    <div className="rounded-xl border border-grey-border bg-grey-light/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold tracking-[0.04em] text-navy-deep uppercase">
            {label}
          </span>
          {savedNotice && !error && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[0.68rem] font-semibold text-emerald-700">
              <Check className="size-3" />
              Updated
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif,.jpg,.jpeg,.png,.webp,.avif,.gif"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-navy/25 bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white disabled:opacity-50"
          >
            {busy === "upload" ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : value ? (
              <RefreshCw className="size-3.5" />
            ) : (
              <Upload className="size-3.5" />
            )}
            <span>{busy === "upload" ? "Uploading..." : value ? "Replace" : "Upload"}</span>
          </button>

          {canDelete && (
            <button
              type="button"
              disabled={busy !== null}
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50"
            >
              {busy === "delete" ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Trash2 className="size-3.5" />
              )}
              <span>
                {busy === "delete"
                  ? "Removing..."
                  : onRemoveSlot && !value
                    ? "Remove"
                    : "Delete"}
              </span>
            </button>
          )}
        </div>
      </div>

      {hint && <p className="mt-1.5 text-[0.72rem] text-muted">{hint}</p>}

      <div className="mt-3 overflow-hidden rounded-lg border border-grey-border bg-white">
        {value ? (
          <div className="relative aspect-[16/9] w-full bg-navy-tint/40">
            {/* eslint-disable-next-line @next/next/no-img-element -- immediate preview for both local assets and Supabase Storage URLs */}
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <div className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-2 bg-grey-light text-muted">
            <ImageOff className="size-6 opacity-50" />
            <span className="text-xs">No photo set. Upload an image or paste a URL below.</span>
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void handleApplyUrl();
              }
            }}
            placeholder="/images/... or https://..."
            aria-label={`${label} image URL`}
            className="w-full rounded-lg border border-grey-border bg-white py-1.5 pr-3 pl-8 font-mono text-[0.72rem] text-navy-deep transition-colors focus:border-navy focus:outline-none"
          />
        </div>
        <button
          type="button"
          disabled={busy !== null || !urlDirty}
          onClick={handleApplyUrl}
          className="inline-flex items-center gap-1 rounded-lg border border-navy/25 bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white disabled:opacity-40"
        >
          {busy === "url" && <Loader2 className="size-3 animate-spin" />}
          <span>Apply</span>
        </button>
      </div>

      {error && (
        <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
