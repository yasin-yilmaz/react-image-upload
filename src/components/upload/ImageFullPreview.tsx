"use client";

import { useRef, type RefObject } from "react";

import { IoClose } from "react-icons/io5";
import {
  useEventListener,
  useOnClickOutside,
  useScrollLock,
} from "usehooks-ts";

type Props = {
  open: boolean;
  src: string | undefined;
  alt?: string;
  onClose: () => void;
};

export const FullscreenImagePreview = ({ open, src, alt, onClose }: Props) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const title = alt || "Image Preview";

  useScrollLock({ autoLock: open });

  useEventListener("keydown", (event) => {
    if (!open) return;
    if (event.key === "Escape") onClose();
  });

  useOnClickOutside(contentRef as RefObject<HTMLElement>, () => {
    if (!open) return;
    onClose();
  });

  if (!open || !src) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 p-4">
      <div className="flex h-full w-full items-center justify-center">
        <div
          ref={contentRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="relative flex max-h-full max-w-full items-center justify-center"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-2 right-2 z-10 rounded-md bg-black/60 p-2 text-white transition hover:bg-black"
          >
            <IoClose size={20} />
          </button>

          <img
            src={src}
            alt={title}
            className="block h-auto max-h-[calc(100dvh-2rem)] w-auto max-w-[calc(100vw-2rem)] rounded-lg object-contain"
          />
        </div>
      </div>
    </div>
  );
};
