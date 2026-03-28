import { useEffect, useReducer, useRef } from "react";

import axios from "axios";

import {
  getUploadErrorMessage,
  logUploadError,
} from "@/lib/upload/getUploadErrorMessage";
import { uploadChunk } from "@/lib/upload/uploadChunk";
import { getFileError } from "@/lib/upload/validation";

import { ImageUploadReducer } from "./imageUploadReducer";

import type { UploadConfig, UploadItem } from "@/types/Upload.types";

const DEFAULT_CONFIG: Required<UploadConfig> = {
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
  const activeCountRef = useRef(0);

  const [state, dispatch] = useReducer(ImageUploadReducer, {
    items: [],
    activeCount: 0,
  });

  const queueRef = useRef<UploadItem[]>([]);
  const isProcessingQueueRef = useRef(false);
  const previewUrlsRef = useRef<Set<string>>(new Set());

  const isQueued = (id: string) => {
    return queueRef.current.some((item) => item.id === id);
  };

  const removeFromQueue = (id: string) => {
    queueRef.current = queueRef.current.filter((item) => item.id !== id);
  };

  const processQueue = () => {
    if (isProcessingQueueRef.current) return;
    isProcessingQueueRef.current = true;

    while (
      queueRef.current.length > 0 &&
      activeCountRef.current < concurrency
    ) {
      const item = queueRef.current.shift();
      if (!item) break;

      activeCountRef.current += 1;
      dispatch({ type: "INCREMENT_ACTIVE_COUNT" });

      void uploadItem(item);
    }

    isProcessingQueueRef.current = false;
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

    let lastResponseData: unknown;

    try {
      while (currentChunk < totalChunks) {
        lastResponseData = await uploadChunk({
          uploadUrl,
          file: item.file,
          fileName: item.name,
          fileSize: item.size,
          chunkIndex: currentChunk,
          totalChunks,
          chunkSize,
          timeout: chunkTimeout,
          signal: controller.signal,
          onProgress: (uploadedBytes) => {
            const rawProgress =
              item.size > 0 ? Math.round((uploadedBytes / item.size) * 100) : 0;
            const progress = Math.min(rawProgress, DISPLAY_MAX_PROGRESS);

            dispatch({
              type: "UPDATE_ITEM",
              id: item.id,
              data: {
                uploadedBytes,
                progress,
              },
            });
          },
        });

        currentChunk += 1;

        dispatch({
          type: "UPDATE_ITEM",
          id: item.id,
          data: { currentChunk },
        });
      }

      console.log(
        `[UPLOAD] ✅ Upload completed for "${item.name}". Last server response:`,
        lastResponseData,
      );

      dispatch({
        type: "UPDATE_ITEM",
        id: item.id,
        data: { status: "done", progress: 100 },
      });
    } catch (error: unknown) {
      if (axios.isCancel(error)) {
        dispatch({
          type: "UPDATE_ITEM",
          id: item.id,
          data: { status: "paused" },
        });
      } else {
        logUploadError(item.name, error);

        dispatch({
          type: "UPDATE_ITEM",
          id: item.id,
          data: {
            status: "error",
            errorMessage: getUploadErrorMessage(error),
          },
        });
      }
    } finally {
      activeCountRef.current = Math.max(0, activeCountRef.current - 1);
      dispatch({ type: "DECREMENT_ACTIVE_COUNT" });
      void processQueue();
    }
  };

  const addFiles = (files: FileList) => {
    const existing = new Set(
      state.items.map((i) => `${i.name}_${i.size}_${i.file.lastModified}`),
    );
    const newItems: UploadItem[] = Array.from(files)
      .filter(
        (file) =>
          !existing.has(`${file.name}_${file.size}_${file.lastModified}`),
      )
      .map((file) => {
        const errorMessage = getFileError(file);
        const totalChunks = Math.ceil(file.size / chunkSize);

        const previewUrl = errorMessage ? undefined : URL.createObjectURL(file);

        if (previewUrl) {
          previewUrlsRef.current.add(previewUrl);
        }

        return {
          id: crypto.randomUUID(),
          file,
          name: file.name,
          size: file.size,
          uploadedBytes: 0,
          progress: 0,
          status: errorMessage ? "error" : "idle",
          previewUrl,
          currentChunk: 0,
          totalChunks,
          errorMessage,
        };
      });

    dispatch({ type: "ADD_ITEMS", items: newItems });

    const validItems = newItems.filter((item) => !item.errorMessage);
    queueRef.current.push(...validItems);

    void processQueue();
  };

  const pause = (id: string) => {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;

    removeFromQueue(id);
    item.controller?.abort();
  };

  const resume = (id: string) => {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;

    const canResume =
      item.status === "paused" ||
      item.status === "error" ||
      item.status === "idle";

    if (!canResume) return;
    if (isQueued(item.id)) return;

    queueRef.current.push(item);
    void processQueue();
  };

  const remove = (id: string) => {
    const item = state.items.find((i) => i.id === id);

    removeFromQueue(id);

    if (item) {
      item.controller?.abort();

      if (item.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);

        previewUrlsRef.current.delete(item.previewUrl);
      }
    }

    dispatch({ type: "REMOVE_ITEM", id });
  };

  const isUploading = state.items.some((i) => i.status === "uploading");
  const hasError = state.items.some((i) => i.status === "error");

  useEffect(() => {
    const urls = previewUrlsRef.current;

    return () => {
      urls.forEach((previewUrl) => {
        URL.revokeObjectURL(previewUrl);
      });

      urls.clear();
    };
  }, []);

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
