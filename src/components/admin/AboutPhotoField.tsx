"use client";

import { useRef, useState } from "react";
import { ImageOff, Loader2, RefreshCw, Trash2, Upload } from "lucide-react";
import {
  deleteAboutPhotoAction,
  uploadAboutPhotoAction,
} from "@/app/admin/dashboard/about/actions";
import type { AboutSectionKey } from "@/lib/about-content";

interface AboutPhotoFieldProps {
  label: string;
  sectionKey: AboutSectionKey;
  slotKey: string;
  value: string;
  onChange: (nextUrl: string) => void | Promise<void>;
}

export function AboutPhotoField({
  label,
  sectionKey,
  slotKey,
  value,
  onChange,
}: AboutPhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"upload" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    setBusy("upload");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("sectionKey", sectionKey);
      formData.append("slotKey", slotKey);
      formData.append("previousUrl", value);

      const res = await uploadAboutPhotoAction(formData);
      if (!res.ok || !res.url) {
        setError(res.error ?? "Unable to upload photo.");
        return;
      }

      await onChange(res.url);
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const handleDelete = async () => {
    if (!value) return;
    setError(null);
    setBusy("delete");

    try {
      const res = await deleteAboutPhotoAction(value);
      if (!res.ok) {
        setError(res.error ?? "Unable to delete photo.");
        return;
      }

      await onChange("");
    } catch {
      setError("Delete failed. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="rounded-xl border border-grey-border bg-grey-light/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-[0.04em] text-navy-deep uppercase">
          {label}
        </span>

        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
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

          {value && (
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
              <span>{busy === "delete" ? "Deleting..." : "Delete"}</span>
            </button>
          )}
        </div>
      </div>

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
            <span className="text-xs">No photo set. Upload an image to display here.</span>
          </div>
        )}
      </div>

      {value && (
        <p className="mt-2 truncate font-mono text-[0.7rem] text-muted" title={value}>
          {value}
        </p>
      )}

      {error && (
        <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
