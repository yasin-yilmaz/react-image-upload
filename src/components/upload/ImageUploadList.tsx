import { ImageUploadListItem } from "./ImageUploadListItem";

import type { UploadItem } from "@/types/Upload.types";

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
