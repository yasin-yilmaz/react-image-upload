"use client";

import { useState } from "react";

import { MdClose, MdCloudUpload, MdPause, MdPlayArrow } from "react-icons/md";

import { FullscreenImagePreview } from "./ImageFullPreview";
import type { UploadItem } from "./useImageUpload";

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

  const isItemUploading = item.status === "uploading";

  const displayProgress =
    item.status === "done"
      ? Math.min(item.progress, 100)
      : Math.min(item.progress, 99);

  const handlePauseResume = () => {
    if (item.status === "uploading") {
      onPause(item.id);
    } else if (item.status === "paused" || item.status === "error") {
      onResume(item.id);
    }
  };

  return (
    <>
      <div className="space-y-2.5 rounded-[3px] border border-[#EFEFEF] p-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          {/* thumbnail */}
          <button
            type="button"
            className="flex size-10 items-center justify-center overflow-hidden rounded bg-slate-200 transition hover:opacity-80"
            onClick={() => item.previewUrl && setIsPreviewOpen(true)}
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

          {/* dosya adı + boyut */}
          <div className="flex-1">
            <div className="text-[13px] font-medium text-[#33475B]">
              {item.name}
            </div>
            <div className="text-[10.5px] text-[#686E75]">
              {(item.size / 1024 / 1024).toFixed(1)} MB
            </div>
          </div>

          {/* pause|play  */}
          {item.status !== "done" && (
            <button
              type="button"
              onClick={handlePauseResume}
              className="flex h-7 w-7 items-center justify-center rounded hover:bg-slate-200"
            >
              {item.status === "uploading" ? <MdPause /> : <MdPlayArrow />}
            </button>
          )}

          {/* sil */}
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            className="flex h-7 w-7 items-center justify-center rounded hover:bg-red-200"
          >
            <MdClose />
          </button>
        </div>

        <div className="space-y-1">
          {/* ilerleme + status  */}
          <div className="flex items-center gap-2">
            <div className="relative h-3 flex-1 overflow-hidden rounded-[3px] bg-[#F7F7F8]">
              <div
                className="h-full rounded-[3px] bg-[#35A7DF] transition-all"
                style={{ width: `${displayProgress}%` }}
              />
            </div>
            <div className="text-right text-[10.5px] leading-none text-[#686E75]">
              %{displayProgress}
            </div>
          </div>

          {/* durum  */}
          <div className="text-[10px] text-slate-500">
            {isItemUploading && "Yükleniyor..."}
            {item.status === "paused" && "Duraklatıldı"}
            {item.status === "done" && "Tamamlandı"}
            {item.status === "error" && !item.errorMessage && "Hata oluştu"}
          </div>

          {/* hata + tekrar dene */}
          {item.status === "error" && item.errorMessage && (
            <div className="flex items-center justify-between text-[11px] text-red-500">
              <div>{item.errorMessage}</div>
              <button
                type="button"
                onClick={() => onResume(item.id)}
                className="ml-2 rounded border border-red-300 px-2 py-0.5 text-[10px] text-red-600 hover:bg-red-50"
              >
                Tekrar dene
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
