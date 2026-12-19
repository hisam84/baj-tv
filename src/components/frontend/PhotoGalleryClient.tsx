"use client";

import * as React from "react";
import { X, Maximize2 } from "lucide-react";

interface PhotoItem {
  id: string;
  title: string;
  url: string;
  description?: string | null;
}

export function PhotoGalleryClient({ photos }: { photos: PhotoItem[] }) {
  const [selected, setSelected] = React.useState<PhotoItem | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setSelected(photo)}
            className="group overflow-hidden rounded-xl border border-[#E2E8F0] bg-white text-left transition hover:border-[#DC2626]/40 dark:border-[#1E293B] dark:bg-[#111827]"
          >
            <div className="relative aspect-[3/2] overflow-hidden bg-[#0F172A]">
              <img
                src={photo.url}
                alt={photo.title}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <span className="absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition group-hover:opacity-100">
                <Maximize2 className="h-4 w-4" />
              </span>
            </div>
            <div className="p-3.5">
              <h3 className="font-semibold text-[#0F172A] group-hover:text-[#DC2626] dark:text-[#F1F5F9]">
                {photo.title}
              </h3>
              {photo.description && (
                <p className="mt-1 line-clamp-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  {photo.description}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-w-4xl w-full overflow-hidden rounded-xl bg-[#0B1120] border border-[#1E293B]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="বন্ধ করুন"
              className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-[#DC2626]"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={selected.url}
              alt={selected.title}
              className="max-h-[75vh] w-full object-contain bg-black"
            />
            <div className="p-4 text-white">
              <h3 className="text-lg font-bold">{selected.title}</h3>
              {selected.description && (
                <p className="mt-1 text-sm text-slate-300">{selected.description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
