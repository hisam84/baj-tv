"use client";

import { useEffect } from "react";

export function ViewTracker({ newsId }: { newsId: string }) {
  useEffect(() => {
    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newsId }),
    }).catch(() => {});
  }, [newsId]);
  return null;
}
