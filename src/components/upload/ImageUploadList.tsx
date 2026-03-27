"use client";

import { FaFolderOpen } from "react-icons/fa6";

import { ImageUploadListItem } from "./ImageUploadListItem";
import type { UploadItem } from "./useImageUpload";

type Props = {
  items: UploadItem[];
  onPause: (id: string) => void;
  onResume: (id: string) => void;
  onRemove: (id: string) => void;
};

export const ImageUploadList = ({
  items,
  onPause,
  onResume,
  onRemove,
}: Props) => {
  if (!items.length) return null;

  return (
    <div className="mt-6 space-y-3">
      <div className="my-2.5 flex items-center justify-between">
        <div className="text-xs font-normal text-[#33475B]">
          Yüklenen Fotoğraf
        </div>
        <button className="flex cursor-pointer items-center gap-2 text-[#1A73E8]">
          <FaFolderOpen size={20} />
          <span className="text-xs font-medium">Yüklenenler</span>
        </button>
      </div>

      {items.map((item) => (
        <ImageUploadListItem
          key={item.id}
          item={item}
          onPause={onPause}
          onResume={onResume}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
};
