export const UPLOAD_CONSTRAINTS = {
  allowedFileTypes: ["image/jpeg", "image/png", "image/webp"],
  allowedExtensions: [".jpg", ".jpeg", ".png", ".webp"],
  maxFileSize: 10 * 1024 * 1024,
  accept: ".jpg,.jpeg,.png,.webp",
} as const;

export type TUploadConstraints = typeof UPLOAD_CONSTRAINTS;

export type TAllowedFileType =
  (typeof UPLOAD_CONSTRAINTS.allowedFileTypes)[number];

export type TAllowedExtension =
  (typeof UPLOAD_CONSTRAINTS.allowedExtensions)[number];
