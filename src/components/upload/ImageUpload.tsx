import { useImageUpload } from "@/hooks/useImageUpload";

import { UPLOD_URL } from "@/config";

import { ImageUploadDropzone } from "./ImageUploadDropzone";
import { ImageUploadList } from "./ImageUploadList";

export const ImageUpload = () => {
  const { items, addFiles, pause, resume, remove } = useImageUpload(UPLOD_URL, {
    chunkSize: 256 * 1024,
    concurrency: 3,
    chunkTimeout: 15_000,
  });

  return (
    <div className="mx-auto max-w-4xl">
      <ImageUploadDropzone onFiles={addFiles} />
      <ImageUploadList
        items={items}
        onPause={pause}
        onResume={resume}
        onRemove={remove}
      />
    </div>
  );
};
