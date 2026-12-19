"use client";

import * as React from "react";
import { Play, X } from "lucide-react";

interface VideoItem {
  id: string;
  title: string;
  videoUrl: string;
  embedUrl: string | null;
  thumbnailUrl: string;
  description?: string | null;
}

export function VideoGalleryClient({ videos }: { videos: VideoItem[] }) {
  const [active, setActive] = React.useState<VideoItem | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((video) => (
          <button
            key={video.id}
            type="button"
            onClick={() => setActive(video)}
            className="group overflow-hidden rounded-xl border border-[#E2E8F0] bg-white text-left transition hover:border-[#DC2626]/40 dark:border-[#1E293B] dark:bg-[#111827]"
          >
            <div className="relative aspect-video overflow-hidden bg-[#0F172A]">
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#DC2626] text-white shadow-lg transition group-hover:scale-110">
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </span>
              </div>
            </div>
            <div className="p-3.5">
              <h3 className="font-semibold text-[#0F172A] group-hover:text-[#DC2626] dark:text-[#F1F5F9]">
                {video.title}
              </h3>
              {video.description && (
                <p className="mt-1 line-clamp-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  {video.description}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setActive(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-xl border border-[#1E293B] bg-[#0B1120]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#1E293B] px-4 py-3 text-white">
              <h3 className="font-semibold truncate pr-4">{active.title}</h3>
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label="বন্ধ করুন"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-[#DC2626]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              {active.embedUrl ? (
                <iframe
                  src={active.embedUrl}
                  title={active.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video src={active.videoUrl} controls className="h-full w-full" />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
