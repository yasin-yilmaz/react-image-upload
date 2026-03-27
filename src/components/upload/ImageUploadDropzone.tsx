// src/components/upload/ImageUploadDropzone.tsx
"use client";

import { useRef, useState } from "react";

import { cn } from "@/lib/utils";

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
      <p className="absolute -top-2 left-4 inline-block bg-white px-2 text-[10.5px]">
        Resim Yükle
      </p>

      <div className="flex flex-col items-center justify-center space-y-5 text-center">
        <Image src="/icon-jpg.png" height={60} width={50} alt="jpg icon" />

        <div className="space-y-1">
          <p className="text-sm font-medium text-slate-700">
            Drop your image here, or{" "}
            <button
              type="button"
              className="text-[#1A73E8]"
              onClick={handleSelectClick}
            >
              browse
            </button>
          </p>

          <p className="text-[10.5px] text-[#686E75]">
            Supports: PNG, JPG, JPEG, WEBP
          </p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*"
        className="hidden"
        onChange={handleInputChange}
      />
    </div>
  );
};
