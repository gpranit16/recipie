"use client";

import { useEffect, useState } from 'react';
import Navigation from '../../components/Navigation';
import RecipeCardSkeleton from '../../components/RecipeCardSkeleton';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '@/lib/supabase/client';
import ProtectedRoute from '../../components/ProtectedRoute';

interface SavedRecipe {
  id: string;
  title: string;
  cooking_time: number;
  difficulty: string;
  category: string;
  created_at: string;
  slug: string | null;
}

export default function SavedRecipesPage() {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState<SavedRecipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) fetchSaved();
  }, [user]);

  async function fetchSaved() {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      // Fetch favorite recipe IDs
      const { data: favRows, error: favErr } = await (supabase.from('recipe_favorites') as any)
        .select('recipe_id')
        .eq('user_id', user.id)
        .limit(200);
      if (favErr) throw favErr;
      const ids = (favRows || []).map((r: any) => r.recipe_id);
      if (!ids.length) {
        setRecipes([]);
        return;
      }
      const { data: recipeRows, error: recErr } = await supabase
        .from('recipes')
        .select('id,title,cooking_time,difficulty,category,created_at,slug')
        .in('id', ids)
        .order('created_at', { ascending: false });
      if (recErr) throw recErr;
      setRecipes((recipeRows as any[]) || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load saved recipes');
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-700';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700';
      case 'hard':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
        <Navigation />
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Saved Recipes</h1>
              <p className="mt-1 text-sm text-gray-600">Recipes you've favorited.</p>
            </div>
            <button
              onClick={fetchSaved}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Refresh
            </button>
          </div>
          {error && (
            <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-800">{error}</div>
          )}
          {loading ? (
            <RecipeCardSkeleton count={8} />
          ) : recipes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 p-10 bg-white text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No favorites yet</h3>
              <p className="text-sm text-gray-600 mb-4">Find recipes you love and press Favorite to save them here.</p>
              <Link
                href="/recipes/search"
                className="inline-block rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-semibold text-white shadow hover:shadow-lg"
              >
                Browse Recipes
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {recipes.map(r => (
                <div
                  key={r.id}
                  className="group cursor-pointer overflow-hidden rounded-2xl bg-white shadow-md transition hover:shadow-xl"
                >
                  <div className="relative h-40 w-full overflow-hidden bg-gradient-to-br from-orange-200 via-orange-100 to-amber-200">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                    <div className="absolute right-3 top-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getDifficultyColor(r.difficulty)}`}>{r.difficulty}</span>
                    </div>
                    <div className="absolute left-3 top-3">
                      <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-gray-700">{r.category}</span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="mb-2 text-lg font-bold text-gray-900 line-clamp-1 group-hover:text-orange-600 transition-colors">{r.title}</h3>
                    <div className="mb-3 flex items-center gap-4 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <span>{r.cooking_time} min</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                      <Link
                        href={`/recipes/${r.slug || r.id}`}
                        className="text-xs font-medium text-orange-600 hover:underline"
                      >
                        View →
                      </Link>
                      <button
                        onClick={() => window.open(`/recipes/${r.slug || r.id}`, '_self')}
                        className="text-xs rounded-md bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-1 font-semibold text-white hover:shadow"
                      >
                        Open
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
