"use client";

import * as React from "react";
import { NewsCard, type NewsCardData } from "./NewsCard";

export function LatestPopularTabs({
  latest,
  popular,
}: {
  latest: NewsCardData[];
  popular: NewsCardData[];
}) {
  const [tab, setTab] = React.useState<"latest" | "popular">("latest");
  const list = tab === "latest" ? latest : popular;

  return (
    <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]">
      <div className="grid grid-cols-2 border-b border-[#E2E8F0] dark:border-[#1E293B]">
        <button
          type="button"
          onClick={() => setTab("latest")}
          className={`py-2.5 text-sm font-semibold transition ${
            tab === "latest"
              ? "border-b-2 border-[#DC2626] text-[#DC2626] bg-[#DC2626]/5"
              : "text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-white"
          }`}
        >
          সর্বশেষ
        </button>
        <button
          type="button"
          onClick={() => setTab("popular")}
          className={`py-2.5 text-sm font-semibold transition ${
            tab === "popular"
              ? "border-b-2 border-[#DC2626] text-[#DC2626] bg-[#DC2626]/5"
              : "text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-white"
          }`}
        >
          জনপ্রিয়
        </button>
      </div>
      <div className="px-3.5 py-1">
        {list.length ? (
          list.map((article) => (
            <NewsCard key={article.id} article={article} variant="compact" />
          ))
        ) : (
          <p className="py-8 text-center text-sm text-[#64748B]">কোনো সংবাদ নেই</p>
        )}
      </div>
    </div>
  );
}
