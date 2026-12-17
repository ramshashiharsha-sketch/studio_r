"use client";

import {
  deleteInsightPhotoAction,
  uploadInsightPhotoAction,
} from "@/app/admin/dashboard/insights/actions";
import { AdminPhotoField } from "@/components/admin/AdminPhotoField";

interface InsightPhotoFieldProps {
  label: string;
  slug: string;
  value: string;
  onChange: (nextUrl: string) => void | Promise<void>;
}

export function InsightPhotoField({
  label,
  slug,
  value,
  onChange,
}: InsightPhotoFieldProps) {
  return (
    <AdminPhotoField
      label={label}
      value={value}
      onUpload={async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("slug", slug);
        formData.append("previousUrl", value);
        return uploadInsightPhotoAction(formData);
      }}
      onDelete={deleteInsightPhotoAction}
      onChange={onChange}
    />
  );
}
