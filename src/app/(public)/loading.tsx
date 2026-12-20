import { Skeleton } from "@/components/ui/Skeleton";

export default function PublicLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="পৃষ্ঠা লোড হচ্ছে"
      className="mx-auto max-w-7xl px-4 py-6 sm:py-8 space-y-8"
    >
      {/* Top Ad slot placeholder */}
      <Skeleton className="h-16 w-full rounded-lg sm:h-20" />

      {/* Editorial Grid: 8-col Lead + 4-col Sidebar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {/* Lead Card */}
          <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]">
            <Skeleton className="aspect-[16/9] w-full rounded-none" />
            <div className="space-y-3 p-4 sm:p-5">
              <Skeleton className="h-4 w-20 rounded-full" />
              <Skeleton className="h-7 w-4/5" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>

          {/* 2x2 Sub-leads */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="flex gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3 dark:border-[#1E293B] dark:bg-[#111827]"
              >
                <Skeleton className="h-20 w-24 shrink-0 rounded-lg" />
                <div className="flex flex-1 flex-col justify-center space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar Tabs Skeleton */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#111827]">
            <div className="grid grid-cols-2 border-b border-[#E2E8F0] dark:border-[#1E293B]">
              <Skeleton className="h-11 rounded-none" />
              <Skeleton className="h-11 rounded-none opacity-60" />
            </div>
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#1E293B]">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-start gap-3 p-3.5">
                  <Skeleton className="h-6 w-6 shrink-0 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
