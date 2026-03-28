export type UploadStatus = "idle" | "uploading" | "paused" | "done" | "error";

export type UploadItem = {
  id: string;
  file: File;
  name: string;
  size: number;
  uploadedBytes: number;
  progress: number;
  status: UploadStatus;
  previewUrl?: string;
  currentChunk: number;
  totalChunks: number;
  controller?: AbortController;
  errorMessage?: string;
};

export type UploadConfig = {
  chunkSize?: number;
  concurrency?: number;
  chunkTimeout?: number;
};
