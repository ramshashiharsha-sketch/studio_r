"use client";

import { deleteHomePhotoAction, uploadHomePhotoAction } from "@/app/admin/dashboard/home-actions";
import { AdminPhotoField } from "@/components/admin/AdminPhotoField";
import type { HomeSectionKey } from "@/lib/home-content";

interface HomePhotoFieldProps {
  label: string;
  sectionKey: HomeSectionKey;
  slotKey: string;
  value: string;
  hint?: string;
  onChange: (nextUrl: string) => void | Promise<void>;
}

export function HomePhotoField({
  label,
  sectionKey,
  slotKey,
  value,
  hint,
  onChange,
}: HomePhotoFieldProps) {
  return (
    <AdminPhotoField
      label={label}
      value={value}
      hint={hint}
      onUpload={async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("sectionKey", sectionKey);
        formData.append("slotKey", slotKey);
        formData.append("previousUrl", value);
        return uploadHomePhotoAction(formData);
      }}
      onDelete={deleteHomePhotoAction}
      onChange={onChange}
    />
  );
}
