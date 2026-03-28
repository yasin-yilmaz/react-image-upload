import { useRef, useState } from "react";

import { AiFillFileImage } from "react-icons/ai";

import { cn, formatExtensions, formatFileSize } from "@/lib/utils";

import { UPLOAD_CONSTRAINTS } from "@/config/upload.config";

type Props = {
  onFiles: (files: FileList) => void;
};

export const ImageUploadDropzone = ({ onFiles }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleSelectClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    inputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      onFiles(e.target.files);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFiles(e.dataTransfer.files);
    }
  };

  return (
    <div
      className={cn(
        "relative flex h-52.5 cursor-pointer flex-col items-center justify-center rounded-[3px] border-2 border-dashed px-6 py-10 text-center transition-colors",
        isDragging
          ? "border-blue-400 bg-blue-50/40"
          : "border-slate-200 bg-white",
      )}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <div className="flex flex-col items-center justify-center space-y-5 text-center">
        <AiFillFileImage size={50} className="text-green-500" />

        <div className="space-y-1">
          <p className="text-sm font-medium text-slate-700">
            Drop your image here or{" "}
            <button
              type="button"
              className="text-blue-400"
              onClick={handleSelectClick}
            >
              browse
            </button>
          </p>

          <p className="text-sm text-gray-400">
            Supports: {formatExtensions(UPLOAD_CONSTRAINTS)} • Max{" "}
            {formatFileSize(UPLOAD_CONSTRAINTS.maxFileSize)}
          </p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept={UPLOAD_CONSTRAINTS.accept}
        className="hidden"
        onChange={handleInputChange}
      />
    </div>
  );
};
