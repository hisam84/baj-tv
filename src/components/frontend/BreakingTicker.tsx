import Link from "next/link";
import { Radio } from "lucide-react";

interface TickerItem {
  id: string;
  title: string;
  slug: string;
}

export function BreakingTicker({
  label,
  items,
}: {
  label: string;
  items: TickerItem[];
}) {
  if (!items.length) return null;

  const doubled = [...items, ...items];

  return (
    <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#1E293B] dark:bg-[#111827]">
      <div className="mx-auto flex max-w-7xl items-center overflow-hidden">
        <div className="flex shrink-0 items-center gap-1.5 bg-[#DC2626] px-3.5 py-2 text-xs font-semibold text-white sm:text-sm">
          <Radio className="h-3.5 w-3.5 animate-pulse" />
          <span>{label}</span>
        </div>
        <div className="relative flex-1 overflow-hidden py-2">
          <div className="animate-ticker flex items-center gap-8 whitespace-nowrap px-4">
            {doubled.map((item, idx) => (
              <Link
                key={`${item.id}-${idx}`}
                href={`/news/${encodeURIComponent(item.slug)}`}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#0F172A] transition hover:text-[#DC2626] dark:text-[#F1F5F9] dark:hover:text-[#F87171]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
                {item.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
