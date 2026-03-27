// src/components/upload/useImageUpload.ts
"use client";

import { useReducer, useRef } from "react";

import axios, { AxiosError, type AxiosProgressEvent } from "axios";

export type UploadStatus = "idle" | "uploading" | "paused" | "done" | "error";

export type UploadItem = {
  id: string;
  file: File;
  name: string;
  size: number;
  uploadedBytes: number;
  progress: number;
  status: UploadStatus;
  previewUrl: string;
  currentChunk: number;
  totalChunks: number;
  controller?: AbortController;
  errorMessage?: string;
};

type State = {
  items: UploadItem[];
  activeCount: number;
};

type Action =
  | { type: "ADD_ITEMS"; items: UploadItem[] }
  | { type: "UPDATE_ITEM"; id: string; data: Partial<UploadItem> }
  | { type: "REMOVE_ITEM"; id: string }
  | { type: "INCREMENT_ACTIVE_COUNT" }
  | { type: "DECREMENT_ACTIVE_COUNT" };

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "ADD_ITEMS":
      return { ...state, items: [...state.items, ...action.items] };

    case "UPDATE_ITEM":
      return {
        ...state,
        items: state.items.map((i) =>
          i.id === action.id ? { ...i, ...action.data } : i,
        ),
      };

    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((i) => i.id !== action.id),
      };

    case "INCREMENT_ACTIVE_COUNT":
      return { ...state, activeCount: state.activeCount + 1 };

    case "DECREMENT_ACTIVE_COUNT":
      return { ...state, activeCount: Math.max(0, state.activeCount - 1) };

    default:
      return state;
  }
};

export type UploadConfig = {
  chunkSize?: number;
  concurrency?: number;
  chunkTimeout?: number;
};

const DEFAULT_CONFIG = {
  chunkSize: 256 * 1024,
  concurrency: 3,
  chunkTimeout: 20_000,
};

export const useImageUpload = (
  uploadUrl: string,
  config: UploadConfig = {},
) => {
  const { chunkSize, concurrency, chunkTimeout } = {
    ...DEFAULT_CONFIG,
    ...config,
  };

  const DISPLAY_MAX_PROGRESS = 99;

  const [state, dispatch] = useReducer(reducer, {
    items: [],
    activeCount: 0,
  });

  const queueRef = useRef<UploadItem[]>([]);
  const uploadingRef = useRef(false);

  const processQueue = async () => {
    if (uploadingRef.current) return;
    uploadingRef.current = true;

    while (queueRef.current.length > 0 && state.activeCount < concurrency) {
      const item = queueRef.current.shift();
      if (!item) break;

      dispatch({ type: "INCREMENT_ACTIVE_COUNT" });
      await uploadItem(item);
    }

    uploadingRef.current = false;
  };

  const uploadItem = async (item: UploadItem) => {
    let currentChunk = item.currentChunk;
    const totalChunks = item.totalChunks;

    const controller = new AbortController();

    dispatch({
      type: "UPDATE_ITEM",
      id: item.id,
      data: {
        status: "uploading",
        controller,
        errorMessage: undefined,
      },
    });

    // ✅ Son başarılı chunk’ın response’unu burada tutacağız
    let lastResponseData: unknown;

    try {
      while (currentChunk < totalChunks) {
        const start = currentChunk * chunkSize;
        const end = Math.min(start + chunkSize, item.size);
        const blob = item.file.slice(start, end);

        const formData = new FormData();
        formData.append("chunk", blob);
        formData.append("filename", item.name);
        formData.append("chunkIndex", String(currentChunk));
        formData.append("totalChunks", String(totalChunks));

        const res = await axios.post(uploadUrl, formData, {
          signal: controller.signal,
          timeout: chunkTimeout,
          onUploadProgress: (ev: AxiosProgressEvent) => {
            const uploaded = start + (ev.loaded || 0);
            const rawProgress = Math.round((uploaded / item.size) * 100);
            const progress = Math.min(rawProgress, DISPLAY_MAX_PROGRESS);

            dispatch({
              type: "UPDATE_ITEM",
              id: item.id,
              data: {
                uploadedBytes: uploaded,
                progress,
              },
            });
          },
        });

        // 🔍 Her chunk’ın response’unu sonData olarak saklayalım
        lastResponseData = res.data;

        currentChunk++;

        dispatch({
          type: "UPDATE_ITEM",
          id: item.id,
          data: { currentChunk },
        });
      }

      // ✅ Tamamlandığında *son başarılı response*’u logla
      console.log(
        `[UPLOAD] ✅ Upload completed for "${item.name}". Last server response:`,
        lastResponseData,
      );

      dispatch({
        type: "UPDATE_ITEM",
        id: item.id,
        data: { status: "done", progress: 100 },
      });
    } catch (err: unknown) {
      if (axios.isCancel(err)) {
        dispatch({
          type: "UPDATE_ITEM",
          id: item.id,
          data: { status: "paused" },
        });
      } else {
        let message = "Ağ hatası oluştu. Lütfen tekrar deneyin.";

        if (err instanceof AxiosError) {
          if (err.code === "ECONNABORTED") {
            message =
              "İstek zaman aşımına uğradı. İnternet bağlantınızı kontrol edin.";
          } else if (err.response) {
            message = `Sunucu hatası (${err.response.status}). Lütfen tekrar deneyin.`;
          } else if (err.message) {
            message = err.message;
          }

          // ❌ Axios error ise response’u da logla
          console.error(
            `[UPLOAD] ❌ Upload failed for "${item.name}". Axios error:`,
            {
              code: err.code,
              status: err.response?.status,
              data: err.response?.data,
              message: err.message,
            },
          );
        } else {
          // ❌ Axios dışı error
          console.error(
            `[UPLOAD] ❌ Upload failed for "${item.name}". Unknown error:`,
            err,
          );
        }

        dispatch({
          type: "UPDATE_ITEM",
          id: item.id,
          data: {
            status: "error",
            errorMessage: message,
          },
        });
      }
    } finally {
      dispatch({ type: "DECREMENT_ACTIVE_COUNT" });
      processQueue();
    }
  };

  const addFiles = (files: FileList) => {
    const newItems: UploadItem[] = Array.from(files).map((file) => {
      const totalChunks = Math.ceil(file.size / chunkSize);

      return {
        id: crypto.randomUUID(),
        file,
        name: file.name,
        size: file.size,
        uploadedBytes: 0,
        progress: 0,
        status: "idle",
        previewUrl: URL.createObjectURL(file),
        currentChunk: 0,
        totalChunks,
      };
    });

    dispatch({ type: "ADD_ITEMS", items: newItems });
    queueRef.current.push(...newItems);
    processQueue();
  };

  const pause = (id: string) => {
    const item = state.items.find((i) => i.id === id);
    if (!item?.controller) return;
    item.controller.abort();
  };

  const resume = (id: string) => {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;

    queueRef.current.push(item);
    processQueue();
  };

  const remove = (id: string) => {
    const item = state.items.find((i) => i.id === id);
    if (item) {
      item.controller?.abort();
      URL.revokeObjectURL(item.previewUrl);
    }
    dispatch({ type: "REMOVE_ITEM", id });
  };

  const isUploading = state.items.some((i) => i.status === "uploading");
  const hasError = state.items.some((i) => i.status === "error");

  return {
    items: state.items,
    addFiles,
    pause,
    resume,
    remove,
    isUploading,
    hasError,
  };
};
