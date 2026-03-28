import axios, { type AxiosProgressEvent } from "axios";

type UploadChunkParams = {
  uploadUrl: string;
  file: File;
  fileName: string;
  fileSize: number;
  chunkIndex: number;
  totalChunks: number;
  chunkSize: number;
  timeout: number;
  signal: AbortSignal;
  onProgress?: (
    uploadedBytes: number,
    progressEvent: AxiosProgressEvent,
  ) => void;
};

export const uploadChunk = async ({
  uploadUrl,
  file,
  fileName,
  fileSize,
  chunkIndex,
  totalChunks,
  chunkSize,
  timeout,
  signal,
  onProgress,
}: UploadChunkParams) => {
  const start = chunkIndex * chunkSize;
  const end = Math.min(start + chunkSize, fileSize);
  const blob = file.slice(start, end);

  const formData = new FormData();
  formData.append("chunk", blob);
  formData.append("filename", fileName);
  formData.append("chunkIndex", String(chunkIndex));
  formData.append("totalChunks", String(totalChunks));

  const response = await axios.post(uploadUrl, formData, {
    signal,
    timeout,
    onUploadProgress: (event) => {
      const uploadedBytes = start + (event.loaded || 0);
      onProgress?.(uploadedBytes, event);
    },
  });

  return response.data;
};
