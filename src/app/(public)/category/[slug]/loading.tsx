import { Skeleton } from "@/components/ui/Skeleton";

export default function CategoryLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="বিভাগ লোড হচ্ছে"
      className="mx-auto max-w-7xl px-4 py-6 sm:py-8"
    >
      {/* Breadcrumb */}
      <div className="mb-4 flex items-center gap-2">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-4 w-4 rounded-full" />
        <Skeleton className="h-4 w-28" />
      </div>

      {/* Category title header */}
      <div className="mb-6 border-b-2 border-[#E2E8F0] pb-3 dark:border-[#1E293B]">
        <div className="flex items-center gap-2.5">
          <div className="h-6 w-1.5 rounded-full bg-[#DC2626]/40" />
          <Skeleton className="h-8 w-44" />
        </div>
        <Skeleton className="mt-2 h-4 w-72 max-w-full" />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]"
            >
              <Skeleton className="aspect-[16/10] w-full rounded-none" />
              <div className="space-y-2.5 p-4">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
          ))}
        </div>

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
