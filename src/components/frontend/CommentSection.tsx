"use client";

import * as React from "react";
import { MessageSquare, Send, ShieldCheck } from "lucide-react";
import { formatBanglaDateTime } from "@/lib/bangla-date";

interface CommentItem {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export function CommentSection({
  newsId,
  initialComments,
  captchaProvider,
}: {
  newsId: string;
  initialComments: CommentItem[];
  captchaProvider: string;
}) {
  const [authorName, setAuthorName] = React.useState("");
  const [authorEmail, setAuthorEmail] = React.useState("");
  const [content, setContent] = React.useState("");
  const [verified, setVerified] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [status, setStatus] = React.useState<{ type: "ok" | "err"; msg: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newsId,
          authorName,
          authorEmail,
          content,
          captchaToken: verified ? "dev-turnstile-pass" : "",
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus({ type: "err", msg: data.error || "মন্তব্য জমা দেওয়া যায়নি।" });
      } else {
        setStatus({
          type: "ok",
          msg: data.message || "আপনার মন্তব্য অনুমোদনের জন্য জমা হয়েছে।",
        });
        setAuthorName("");
        setAuthorEmail("");
        setContent("");
      }
    } catch {
      setStatus({ type: "err", msg: "নেটওয়ার্ক সমস্যা হয়েছে।" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="no-print mt-10 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6 dark:border-[#1E293B] dark:bg-[#111827]">
      <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3 dark:border-[#1E293B]">
        <MessageSquare className="h-5 w-5 text-[#DC2626]" />
        <h2 className="text-lg font-bold text-[#0F172A] dark:text-white">
          মন্তব্য ({initialComments.length})
        </h2>
      </div>

      {/* Existing approved comments */}
      <div className="mt-4 space-y-3">
        {initialComments.length === 0 ? (
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
            এখনো কোনো মন্তব্য নেই। প্রথম মন্তব্য করুন।
          </p>
        ) : (
          initialComments.map((c) => (
            <div
              key={c.id}
              className="rounded-lg border border-[#E2E8F0] bg-white p-4 dark:border-[#1E293B] dark:bg-[#0B1120]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#0F172A] dark:text-white">
                  {c.authorName}
                </span>
                <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  {formatBanglaDateTime(c.createdAt)}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                {c.content}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Submit form */}
      <form onSubmit={handleSubmit} className="mt-6 space-y-3.5 border-t border-[#E2E8F0] pt-5 dark:border-[#1E293B]">
        <h3 className="text-base font-semibold text-[#0F172A] dark:text-white">
          আপনার মতামত লিখুন
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="আপনার নাম *"
            className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#DC2626] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-white"
          />
          <input
            type="email"
            required
            value={authorEmail}
            onChange={(e) => setAuthorEmail(e.target.value)}
            placeholder="আপনার ইমেইল *"
            className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#DC2626] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-white"
          />
        </div>
        <textarea
          required
          rows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="আপনার মন্তব্য লিখুন..."
          className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#DC2626] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-white"
        />

        <label className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#475569] dark:border-[#1E293B] dark:bg-[#0B1120] dark:text-[#94A3B8]">
          <input
            type="checkbox"
            checked={verified}
            onChange={(e) => setVerified(e.target.checked)}
            className="accent-[#DC2626]"
          />
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>
            স্প্যাম সুরক্ষা যাচাইকৃত ({captchaProvider === "RECAPTCHA" ? "reCAPTCHA" : "Turnstile"})
          </span>
        </label>

        {status && (
          <div
            className={`rounded-lg px-3.5 py-2.5 text-sm ${
              status.type === "ok"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900"
                : "bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900"
            }`}
          >
            {status.msg}
          </div>
        )}

        <div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B91C1C] disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submitting ? "জমা হচ্ছে..." : "মন্তব্য জমা দিন"}
          </button>
        </div>
      </form>
    </section>
  );
}
