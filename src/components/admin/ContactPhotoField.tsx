"use client";

import {
  deleteContactPhotoAction,
  uploadContactPhotoAction,
} from "@/app/admin/dashboard/contact/actions";
import { AdminPhotoField } from "@/components/admin/AdminPhotoField";

interface ContactPhotoFieldProps {
  label: string;
  slotKey: string;
  value: string;
  onChange: (nextUrl: string) => void | Promise<void>;
}

export function ContactPhotoField({
  label,
  slotKey,
  value,
  onChange,
}: ContactPhotoFieldProps) {
  return (
    <AdminPhotoField
      label={label}
      value={value}
      onUpload={async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("slotKey", slotKey);
        formData.append("previousUrl", value);
        return uploadContactPhotoAction(formData);
      }}
      onDelete={deleteContactPhotoAction}
      onChange={onChange}
    />
  );
}
