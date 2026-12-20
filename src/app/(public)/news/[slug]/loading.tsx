import { Skeleton } from "@/components/ui/Skeleton";

export default function NewsDetailLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="সংবাদ লোড হচ্ছে"
      className="mx-auto max-w-7xl px-4 py-6 sm:py-8"
    >
      {/* Breadcrumb */}
      <div className="mb-4 flex items-center gap-2">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-4 w-4 rounded-full" />
        <Skeleton className="h-4 w-24" />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <article className="space-y-5 lg:col-span-8">
          <Skeleton className="h-6 w-24 rounded-full" />
          <div className="space-y-2.5">
            <Skeleton className="h-8 w-full sm:h-9" />
            <Skeleton className="h-8 w-4/5 sm:h-9" />
          </div>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-4 border-y border-[#E2E8F0] py-3 dark:border-[#1E293B]">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 w-16" />
          </div>

          {/* Hero image */}
          <Skeleton className="aspect-[16/9] w-full rounded-xl" />

          {/* Article body lines */}
          <div className="space-y-3 pt-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-4/5" />
            <div className="h-2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </article>

        <aside className="space-y-6 lg:col-span-4">
          <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]">
            <div className="grid grid-cols-2 border-b border-[#E2E8F0] dark:border-[#1E293B]">
              <Skeleton className="h-11 rounded-none" />
              <Skeleton className="h-11 rounded-none opacity-60" />
            </div>
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-2 p-3.5">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
