"use client";

import { useState } from "react";

import { MdClose, MdCloudUpload, MdPause, MdPlayArrow } from "react-icons/md";

import { formatFileSize } from "@/lib/utils";

import { FullscreenImagePreview } from "./ImageFullPreview";

import type { UploadItem } from "@/types/Upload.types";

type Props = {
  item: UploadItem;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
  onRemove: (id: string) => void;
};

export const ImageUploadListItem = ({
  item,
  onPause,
  onResume,
  onRemove,
}: Props) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const displayProgress =
    item.status === "done"
      ? Math.min(item.progress, 100)
      : Math.min(item.progress, 99);

  const handlePauseResume = () => {
    if (item.status === "uploading") {
      onPause(item.id);
      return;
    }

    if (
      item.status === "idle" ||
      item.status === "paused" ||
      item.status === "error"
    ) {
      onResume(item.id);
    }
  };

  const getStatusText = () => {
    if (item.status === "idle") return "Waiting in queue";
    if (item.status === "uploading") return "Uploading...";
    if (item.status === "paused") return "Paused";
    if (item.status === "done") return "Done";
    if (item.status === "error" && !item.errorMessage) return "Error";

    return null;
  };

  const getPauseResumeLabel = () => {
    if (item.status === "uploading") return "Pause upload";
    if (item.status === "idle") return "Start upload";

    return "Resume upload";
  };

  return (
    <>
      <div className="space-y-2.5 rounded-[3px] border border-[#EFEFEF] bg-white p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="flex size-10 items-center justify-center overflow-hidden rounded bg-slate-200 transition hover:opacity-80"
            onClick={() => item.previewUrl && setIsPreviewOpen(true)}
            aria-label={item.previewUrl ? "Open image preview" : "No preview"}
          >
            {item.previewUrl ? (
              <img
                src={item.previewUrl}
                alt={item.name}
                className="size-full cursor-pointer object-cover"
              />
            ) : (
              <MdCloudUpload size={20} className="text-[#1A73E8]" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-medium text-[#33475B]">
              {item.name}
            </div>
            <div className="text-[10.5px] text-[#686E75]">
              {formatFileSize(item.size)}
            </div>
          </div>

          {item.status !== "done" && (
            <button
              type="button"
              onClick={handlePauseResume}
              aria-label={getPauseResumeLabel()}
              className="flex h-7 w-7 items-center justify-center rounded transition hover:bg-slate-200"
            >
              {item.status === "uploading" ? <MdPause /> : <MdPlayArrow />}
            </button>
          )}

          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label="Remove file"
            className="flex h-7 w-7 items-center justify-center rounded transition hover:bg-red-200"
          >
            <MdClose />
          </button>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="relative h-3 flex-1 overflow-hidden rounded-[3px] bg-[#F7F7F8]">
              <div
                className="h-full rounded-[3px] bg-[#35A7DF] transition-all"
                style={{ width: `${displayProgress}%` }}
              />
            </div>

            <div className="text-right text-xs leading-none text-[#686E75]">
              %{displayProgress}
            </div>
          </div>

          <div className="text-xs text-slate-500">{getStatusText()}</div>

          {item.status === "error" && item.errorMessage && (
            <div className="flex items-center justify-between gap-2 text-[11px] text-red-500">
              <div className="min-w-0 flex-1">{item.errorMessage}</div>

              <button
                type="button"
                onClick={() => onResume(item.id)}
                className="shrink-0 rounded border border-red-300 px-2 py-0.5 text-xs text-red-600 transition hover:bg-red-50"
              >
                Try again
              </button>
            </div>
          )}
        </div>
      </div>

      <FullscreenImagePreview
        open={isPreviewOpen}
        src={item.previewUrl}
        alt={item.name}
        onClose={() => setIsPreviewOpen(false)}
      />
    </>
  );
};
