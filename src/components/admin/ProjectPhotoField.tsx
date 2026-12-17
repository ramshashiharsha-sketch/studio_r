"use client";

import {
  deleteProjectPhotoAction,
  uploadProjectPhotoAction,
} from "@/app/admin/dashboard/projects/actions";
import { AdminPhotoField } from "@/components/admin/AdminPhotoField";

interface ProjectPhotoFieldProps {
  label: string;
  slug: string;
  slotKey: string;
  value: string;
  onChange: (nextUrl: string) => void | Promise<void>;
  onRemoveSlot?: () => void | Promise<void>;
}

export function ProjectPhotoField({
  label,
  slug,
  slotKey,
  value,
  onChange,
  onRemoveSlot,
}: ProjectPhotoFieldProps) {
  return (
    <AdminPhotoField
      label={label}
      value={value}
      onUpload={async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("slug", slug);
        formData.append("slotKey", slotKey);
        formData.append("previousUrl", value);
        return uploadProjectPhotoAction(formData);
      }}
      onDelete={deleteProjectPhotoAction}
      onChange={onChange}
      onRemoveSlot={onRemoveSlot}
    />
  );
}
