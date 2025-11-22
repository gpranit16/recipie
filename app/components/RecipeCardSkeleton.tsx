"use client";

export default function RecipeCardSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl bg-white shadow-md overflow-hidden flex flex-col"
        >
          <div className="h-40 w-full bg-gradient-to-br from-gray-200 to-gray-100" />
          <div className="p-5 space-y-3">
            <div className="h-5 w-3/4 bg-gray-200 rounded" />
            <div className="flex gap-2">
              <div className="h-4 w-12 bg-gray-200 rounded" />
              <div className="h-4 w-16 bg-gray-200 rounded" />
            </div>
            <div className="h-4 w-1/2 bg-gray-200 rounded" />
            <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
              <div className="h-8 w-8 rounded-full bg-gray-200" />
              <div className="h-4 w-20 bg-gray-200 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
