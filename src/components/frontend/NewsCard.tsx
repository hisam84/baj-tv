import Link from "next/link";
import { Clock } from "lucide-react";
import { formatBanglaRelative } from "@/lib/bangla-date";

export interface NewsCardData {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  featuredImage?: string | null;
  publishedAt?: Date | string | null;
  createdAt?: Date | string | null;
  category?: { name: string; slug: string } | null;
  isBreaking?: boolean;
}

export function NewsCard({
  article,
  variant = "vertical",
}: {
  article: NewsCardData;
  variant?: "lead" | "vertical" | "horizontal" | "compact";
}) {
  const href = `/news/${encodeURIComponent(article.slug)}`;
  const timeStr = formatBanglaRelative(article.publishedAt ?? article.createdAt);
  const img = article.featuredImage;

  if (variant === "lead") {
    return (
      <article className="group overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition hover:border-[#DC2626]/40 active:scale-[0.99] dark:border-[#1E293B] dark:bg-[#111827]">
        <Link href={href} className="block active:opacity-90">
          <div className="aspect-[16/9] w-full overflow-hidden bg-[#F1F5F9] dark:bg-[#0B1120]">
            {img && (
              <img
                src={img}
                alt={article.title}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
              />
            )}
          </div>
          <div className="p-4 sm:p-6">
            {article.category && (
              <span className="inline-block rounded bg-[#DC2626] px-2.5 py-0.5 text-xs font-semibold text-white mb-2.5">
                {article.category.name}
              </span>
            )}
            <h1 className="text-xl font-bold leading-snug text-[#0F172A] transition group-hover:text-[#DC2626] sm:text-3xl dark:text-white">
              {article.title}
            </h1>
            {article.excerpt && (
              <p className="mt-2 line-clamp-2 text-sm text-[#64748B] sm:text-base dark:text-[#94A3B8]">
                {article.excerpt}
              </p>
            )}
            {timeStr && (
              <div className="mt-3 flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                <Clock className="h-3.5 w-3.5" />
                <span>{timeStr}</span>
              </div>
            )}
          </div>
        </Link>
      </article>
    );
  }

  if (variant === "horizontal") {
    return (
      <article className="group flex gap-3.5 rounded-lg border border-[#E2E8F0] bg-white p-3 transition hover:border-[#DC2626]/40 active:scale-[0.99] dark:border-[#1E293B] dark:bg-[#111827]">
        <Link href={href} className="shrink-0 overflow-hidden rounded-md w-28 sm:w-36 aspect-[16/10] bg-[#F1F5F9] dark:bg-[#0B1120]">
          {img && (
            <img
              src={img}
              alt={article.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          )}
        </Link>
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            {article.category && (
              <Link
                href={`/category/${encodeURIComponent(article.category.slug)}`}
                className="text-xs font-semibold text-[#DC2626]"
              >
                {article.category.name}
              </Link>
            )}
            <Link href={href}>
              <h3 className="mt-0.5 line-clamp-2 text-[15px] font-semibold leading-snug text-[#0F172A] transition group-hover:text-[#DC2626] dark:text-[#F1F5F9]">
                {article.title}
              </h3>
            </Link>
          </div>
          {timeStr && (
            <span className="mt-1.5 flex items-center gap-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
              <Clock className="h-3 w-3" />
              {timeStr}
            </span>
          )}
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="group border-b border-[#E2E8F0] py-3 last:border-b-0 dark:border-[#1E293B]">
        <Link href={href} className="flex items-start gap-3 transition active:opacity-75">
          <div className="min-w-0 flex-1">
            <h4 className="line-clamp-2 text-sm font-semibold leading-snug text-[#0F172A] transition group-hover:text-[#DC2626] dark:text-[#F1F5F9]">
              {article.title}
            </h4>
            {timeStr && (
              <span className="mt-1 flex items-center gap-1 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                <Clock className="h-3 w-3" />
                {timeStr}
              </span>
            )}
          </div>
          {img && (
            <img
              src={img}
              alt={article.title}
              loading="lazy"
              decoding="async"
              className="h-14 w-20 shrink-0 rounded object-cover bg-[#F8FAFC] dark:bg-[#0B1120]"
            />
          )}
        </Link>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition hover:border-[#DC2626]/40 active:scale-[0.99] dark:border-[#1E293B] dark:bg-[#111827]">
      <Link href={href} className="relative aspect-[16/10] w-full overflow-hidden bg-[#F1F5F9] dark:bg-[#0B1120]">
        {img && (
          <img
            src={img}
            alt={article.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        )}
        {article.category && (
          <span className="absolute left-2.5 top-2.5 rounded bg-[#0F172A]/80 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur">
            {article.category.name}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-3.5">
        <Link href={href}>
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-[#0F172A] transition group-hover:text-[#DC2626] dark:text-[#F1F5F9]">
            {article.title}
          </h3>
        </Link>
        {article.excerpt && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
            {article.excerpt}
          </p>
        )}
        {timeStr && (
          <span className="mt-auto pt-2.5 flex items-center gap-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            <Clock className="h-3 w-3" />
            {timeStr}
          </span>
        )}
      </div>
    </article>
  );
}
