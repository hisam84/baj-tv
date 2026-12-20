import { Skeleton } from "@/components/ui/Skeleton";

export default function SearchLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="অনুসন্ধান ফলাফল লোড হচ্ছে"
      className="mx-auto max-w-5xl px-4 py-6 sm:py-8 space-y-6"
    >
      <Skeleton className="h-12 w-full rounded-xl" />
      <Skeleton className="h-4 w-48" />
      <div className="space-y-4">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="flex gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-[#1E293B] dark:bg-[#111827]"
          >
            <Skeleton className="h-24 w-32 shrink-0 rounded-lg" />
            <div className="flex flex-1 flex-col justify-center space-y-2.5">
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-1/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
