'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '@/lib/supabase/client';
import type { Recipe } from '@/supabase/types';
import ProtectedRoute from '../components/ProtectedRoute';
import RecipeCardSkeleton from '../components/RecipeCardSkeleton';

export default function DashboardPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const router = useRouter();
  type RecipeRow = Recipe & { profile?: { id: string; user_name: string; full_name: string | null } | null };
  const [userRecipes, setUserRecipes] = useState<RecipeRow[]>([]);
  const [communityRecipes, setCommunityRecipes] = useState<RecipeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && !authLoading) {
      fetchRecipes();
    }
  }, [user, authLoading]);

  const fetchRecipes = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
  let myData: RecipeRow[] = [];
  let communityData: RecipeRow[] = [];
    try {
      const [myRes, communityRes] = await Promise.all([
        supabase
          .from('recipes')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(20),
        supabase
          .from('recipes')
          .select('*')
          .neq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(20),
      ]);

      if (myRes.error) {
        console.warn('[Dashboard] user recipes error:', myRes.error);
        setError(myRes.error.message);
      } else {
        myData = myRes.data || [];
      }
      if (communityRes.error) {
        console.warn('[Dashboard] community recipes error:', communityRes.error);
        // Append error message but still attempt to show user recipes
        setError(prev => prev ? prev + ' | ' + communityRes.error!.message : communityRes.error!.message);
      } else {
        communityData = communityRes.data || [];
      }

      const combined = [...myData, ...communityData];
      if (combined.length) {
        const userIds = [...new Set(combined.map(r => r.user_id))];
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('id, user_name, full_name')
          .in('id', userIds);
        const attachProfiles = (arr: RecipeRow[]): RecipeRow[] => arr.map(r => ({
          ...r,
          profile: (profilesData as { id: string; user_name: string; full_name: string | null }[] | null)?.find(p => p.id === r.user_id) || null,
        }));
        setUserRecipes(attachProfiles(myData));
        setCommunityRecipes(attachProfiles(communityData));
      } else {
        setUserRecipes([]);
        setCommunityRecipes([]);
      }
    } catch (err) {
      console.error('[Dashboard] fetchRecipes exception:', err);
      setError(err instanceof Error ? err.message : 'Failed to load recipes');
      setUserRecipes([]);
      setCommunityRecipes([]);
    } finally {
      setLoading(false);
    }
  };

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

        {/* Header */}
        <div className="border-b border-orange-100 bg-white/80 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                <p className="mt-1 text-sm text-gray-600">
                  Welcome back, {profile?.user_name || user?.email?.split('@')[0] || 'User'}!
                </p>
              </div>
              <Link
                href="/dashboard/new-recipe"
                className="rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-2 text-sm font-semibold text-white transition-all hover:shadow-lg hover:scale-105"
              >
                Create Recipe
              </Link>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Your Recipes</h2>
            <button
              onClick={fetchRecipes}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-all hover:bg-gray-50"
            >
              Refresh
            </button>
          </div>

          {error && (
            <div className="mb-6 rounded-lg bg-red-50 border border-red-200 p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {loading ? (
            <div>
              <RecipeCardSkeleton count={8} />
            </div>
          ) : (
            <>
              {userRecipes.length === 0 ? (
                <div className="mb-12 rounded-xl border border-dashed border-orange-200 p-8 text-center">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">You haven't created any recipes yet</h3>
                  <p className="text-sm text-gray-600 mb-4">Share your first recipe with the community!</p>
                  <Link href="/dashboard/new-recipe" className="inline-block rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-semibold text-white transition-all hover:shadow-lg">Create Recipe</Link>
                </div>
              ) : (
                <div className="mb-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {userRecipes.map(recipe => {
                    const recipeProfile = recipe.profile;
                    const authorName = recipeProfile?.user_name || recipeProfile?.full_name || 'You';
                    return (
                      <div
                        key={recipe.id}
                        className="group cursor-pointer overflow-hidden rounded-2xl bg-white shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
                        onClick={() => router.push(`/recipes/${recipe.id}`)}
                      >
                        <div className="relative h-40 w-full overflow-hidden bg-gradient-to-br from-orange-200 via-orange-100 to-amber-200">
                          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
                          <div className="absolute right-3 top-3">
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getDifficultyColor(recipe.difficulty)}`}>{recipe.difficulty}</span>
                          </div>
                          <div className="absolute left-3 top-3">
                            <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-gray-700">{recipe.category}</span>
                          </div>
                        </div>
                        <div className="p-5">
                          <h3 className="mb-2 text-lg font-bold text-gray-900 line-clamp-1 group-hover:text-orange-600 transition-colors">{recipe.title}</h3>
                          <div className="mb-4 flex items-center gap-4 text-xs text-gray-500">
                            <div className="flex items-center gap-1">
                              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                              <span>{recipe.cooking_time} min</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 border-t border-gray-100 pt-4">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-amber-400 text-xs font-bold text-white">{authorName.charAt(0).toUpperCase()}</div>
                            <span className="text-xs font-medium text-gray-700">{authorName}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Community Recipes</h2>
              </div>
              {communityRecipes.length === 0 ? (
                <div className="text-center rounded-xl border border-dashed border-gray-200 p-8">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No community recipes yet</h3>
                  <p className="text-sm text-gray-600">Check back later or create one yourself.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {communityRecipes.map(recipe => {
                    const recipeProfile = recipe.profile;
                    const authorName = recipeProfile?.user_name || recipeProfile?.full_name || 'Unknown';
                    return (
                      <div
                        key={recipe.id}
                        className="group cursor-pointer overflow-hidden rounded-2xl bg-white shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
                        onClick={() => router.push(`/recipes/${recipe.id}`)}
                      >
                        <div className="relative h-40 w-full overflow-hidden bg-gradient-to-br from-orange-200 via-orange-100 to-amber-200">
                          <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent"></div>
                          <div className="absolute right-3 top-3">
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getDifficultyColor(recipe.difficulty)}`}>{recipe.difficulty}</span>
                          </div>
                          <div className="absolute left-3 top-3">
                            <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-gray-700">{recipe.category}</span>
                          </div>
                        </div>
                        <div className="p-5">
                          <h3 className="mb-2 text-lg font-bold text-gray-900 line-clamp-1 group-hover:text-orange-600 transition-colors">{recipe.title}</h3>
                          <div className="mb-4 flex items-center gap-4 text-xs text-gray-500">
                            <div className="flex items-center gap-1">
                              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                              <span>{recipe.cooking_time} min</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 border-t border-gray-100 pt-4">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-amber-400 text-xs font-bold text-white">{authorName.charAt(0).toUpperCase()}</div>
                            <span className="text-xs font-medium text-gray-700">{authorName}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}

