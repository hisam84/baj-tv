"use client";

import * as React from "react";
import { Printer, Share2, Check } from "lucide-react";

export function PrintShareBar({ title }: { title: string }) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handlePrint}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0F172A] transition hover:border-[#DC2626]/40 hover:text-[#DC2626] dark:border-[#1E293B] dark:bg-[#111827] dark:text-[#F1F5F9]"
      >
        <Printer className="h-3.5 w-3.5" />
        প্রিন্ট করুন
      </button>
      <button
        type="button"
        onClick={handleCopy}
        title={title}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0F172A] transition hover:border-[#DC2626]/40 hover:text-[#DC2626] dark:border-[#1E293B] dark:bg-[#111827] dark:text-[#F1F5F9]"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" />
            কপি হয়েছে
          </>
        ) : (
          <>
            <Share2 className="h-3.5 w-3.5" />
            লিংক কপি করুন
          </>
        )}
      </button>
    </div>
  );
}
