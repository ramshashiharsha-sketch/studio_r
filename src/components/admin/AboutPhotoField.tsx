"use client";

import {
  deleteAboutPhotoAction,
  uploadAboutPhotoAction,
} from "@/app/admin/dashboard/about/actions";
import { AdminPhotoField } from "@/components/admin/AdminPhotoField";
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
  return (
    <AdminPhotoField
      label={label}
      value={value}
      onUpload={async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("sectionKey", sectionKey);
        formData.append("slotKey", slotKey);
        formData.append("previousUrl", value);
        return uploadAboutPhotoAction(formData);
      }}
      onDelete={deleteAboutPhotoAction}
      onChange={onChange}
    />
  );
}
