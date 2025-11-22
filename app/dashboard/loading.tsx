import RecipeCardSkeleton from '../components/RecipeCardSkeleton';

export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-8 w-56 bg-gray-200 rounded animate-pulse mb-6" />
        <RecipeCardSkeleton count={8} />
        <div className="mt-12 h-8 w-64 bg-gray-200 rounded animate-pulse mb-6" />
        <RecipeCardSkeleton count={8} />
      </div>
    </div>
  );
}
