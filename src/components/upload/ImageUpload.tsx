"use client";

import { ImageUploadDropzone } from "./ImageUploadDropzone";
import { ImageUploadList } from "./ImageUploadList";
import { useImageUpload } from "./useImageUpload";

export const ImageUpload = () => {
  const { items, addFiles, pause, resume, remove } = useImageUpload(
    "https://httpbin.org/post",
    {
      chunkSize: 256 * 1024,
      concurrency: 3,
      chunkTimeout: 15_000,
    },
  );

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
