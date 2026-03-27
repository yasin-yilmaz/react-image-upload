"use client";

import Image from "next/image";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

type Props = {
  open: boolean;
  src: string | null;
  alt?: string;
  onClose: () => void;
};

export const FullscreenImagePreview = ({ open, src, alt, onClose }: Props) => {
  if (!src) return null;

  const title = alt || "Resim önizleme";

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <DialogContent className="mb-8 flex h-[calc(100vh-2rem)] min-w-[calc(60vw-2rem)] flex-col gap-0 border-none bg-white p-0 text-black shadow-none">
        <DialogTitle className="sr-only text-white">{title}</DialogTitle>
        <div className="flex flex-1 items-center justify-center px-4 pb-4">
          <Image
            src={src}
            alt={title}
            width={2000}
            height={2000}
            className="max-h-[90vh] max-w-[90vw] rounded-lg object-cover"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};
