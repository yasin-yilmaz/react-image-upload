import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import { type TUploadConstraints } from "@/config/upload.config";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatExtensions = (constraints: TUploadConstraints) => {
  return constraints.allowedExtensions
    .map((ext) => ext.replace(/^\./, "").toUpperCase())
    .join(", ");
};

export const formatFileSize = (bytes: number) => {
  const mb = bytes / (1024 * 1024);

  return `${mb % 1 === 0 ? mb : mb.toFixed(1)} MB`;
};
