export default function LoadingRoot() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 flex items-center justify-center">
      <div className="space-y-4 text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-r-transparent" />
        <p className="text-sm text-gray-600">Preparing RecipeShare...</p>
      </div>
    </div>
  );
}
