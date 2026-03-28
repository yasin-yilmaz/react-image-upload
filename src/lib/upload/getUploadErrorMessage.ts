import axios, { AxiosError } from "axios";

export const getUploadErrorMessage = (error: unknown) => {
  if (axios.isCancel(error)) {
    return "Yükleme durduruldu.";
  }

  if (error instanceof AxiosError) {
    if (error.code === "ECONNABORTED") {
      return "The request timed out.";
    }

    if (error.response) {
      return `Server error (${error.response.status}).`;
    }

    if (error.message) {
      return error.message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Network error.";
};

export const logUploadError = (fileName: string, error: unknown) => {
  if (axios.isCancel(error)) return;

  if (error instanceof AxiosError) {
    console.error(`[UPLOAD] ❌ Upload failed for "${fileName}". Axios error:`, {
      code: error.code,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });

    return;
  }

  console.error(
    `[UPLOAD] ❌ Upload failed for "${fileName}". Unknown error:`,
    error,
  );
};
