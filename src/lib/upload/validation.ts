import { UPLOAD_CONSTRAINTS } from "@/config/upload.config";

const hasValidExtension = (fileName: string) => {
  const lowerName = fileName.toLowerCase();

  return UPLOAD_CONSTRAINTS.allowedExtensions.some((ext) =>
    lowerName.endsWith(ext),
  );
};

const hasValidMimeType = (file: File) => {
  return (UPLOAD_CONSTRAINTS.allowedFileTypes as readonly string[]).includes(
    file.type,
  );
};

export const getFileError = (file: File): string | undefined => {
  const isValidType = hasValidMimeType(file) || hasValidExtension(file.name);

  if (!isValidType) {
    return "Unsupported file type.";
  }

  if (file.size > UPLOAD_CONSTRAINTS.maxFileSize) {
    return "File is too large.";
  }

  return undefined;
};
