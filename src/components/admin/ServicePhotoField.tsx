"use client";

import {
  deleteServicePhotoAction,
  uploadServicePhotoAction,
} from "@/app/admin/dashboard/services/actions";
import { AdminPhotoField } from "@/components/admin/AdminPhotoField";

interface ServicePhotoFieldProps {
  label: string;
  slug: string;
  value: string;
  onChange: (nextUrl: string) => void | Promise<void>;
}

export function ServicePhotoField({
  label,
  slug,
  value,
  onChange,
}: ServicePhotoFieldProps) {
  return (
    <AdminPhotoField
      label={label}
      value={value}
      onUpload={async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("slug", slug);
        formData.append("previousUrl", value);
        return uploadServicePhotoAction(formData);
      }}
      onDelete={deleteServicePhotoAction}
      onChange={onChange}
    />
  );
}
