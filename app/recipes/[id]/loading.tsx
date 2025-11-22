export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <div className="h-10 w-3/4 bg-gray-200 rounded animate-pulse mb-6" />
        <div className="h-6 w-1/3 bg-gray-200 rounded animate-pulse mb-4" />
        <div className="space-y-4 mb-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-5 w-full bg-gray-100 rounded animate-pulse" />
          ))}
        </div>
        <div className="h-6 w-40 bg-gray-200 rounded animate-pulse mb-4" />
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-4 w-full bg-gray-100 rounded animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}
