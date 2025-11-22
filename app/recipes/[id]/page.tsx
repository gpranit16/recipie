"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';
import type { Recipe } from '@/supabase/types';
import Navigation from '../../components/Navigation';
import { useAuth } from '../../contexts/AuthContext';

export default function RecipeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const recipeId = params.id as string;
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [favCount, setFavCount] = useState<number>(0);
  const [favored, setFavored] = useState<boolean>(false);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (recipeId) fetchRecipe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipeId]);

  async function fetchRecipe() {
    try {
      setLoading(true);
      setError(null);

      // Try fetch by slug first (support slug or id in URL)
      let { data: recipeData, error: err } = await supabase
        .from('recipes')
        .select('*')
        .eq('slug', recipeId)
        .maybeSingle();

      if (err) {
        // continue to try by id
        recipeData = null;
      }

      if (!recipeData) {
        const res = await supabase.from('recipes').select('*').eq('id', recipeId).maybeSingle();
        recipeData = (res as any).data;
        if ((res as any).error) {
          setError('Recipe not found');
          setLoading(false);
          return;
        }
      }

      if (!recipeData) {
        setError('Recipe not found');
        setLoading(false);
        return;
      }

      setRecipe(recipeData as Recipe);

      // Fetch author profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('user_name, full_name')
        .eq('id', (recipeData as any).user_id)
        .maybeSingle();
      setProfile(profileData || null);

      // Tags
  const { data: tagRows } = await supabase.from('recipe_tags').select('tag').eq('recipe_id', (recipeData as any).id);
      setTags((tagRows || []).map((r: any) => r.tag));

      // Favorites count
      const { count } = await supabase
        .from('recipe_favorites')
        .select('*', { count: 'exact', head: true })
        .eq('recipe_id', (recipeData as any).id);
      setFavCount(count || 0);

      // Whether current user favored
      if (user) {
        const { data: existing } = await supabase
          .from('recipe_favorites')
          .select('user_id')
          .eq('recipe_id', (recipeData as any).id)
          .eq('user_id', user.id)
          .maybeSingle();
        setFavored(!!existing);
      }

      // Comments (recent)
      const { data: commentRows } = await supabase
        .from('recipe_comments')
        .select('*')
        .eq('recipe_id', (recipeData as any).id)
        .order('created_at', { ascending: false })
        .limit(50);
      const commentsData = commentRows || [];
      // Fetch commenter profiles in batch
      const userIds = Array.from(new Set(commentsData.map((c: any) => c.user_id))).filter(Boolean);
      let profilesMap: Record<string, any> = {};
      if (userIds.length) {
        const { data: profRows } = await supabase.from('profiles').select('id, user_name, full_name').in('id', userIds);
        (profRows || []).forEach((p: any) => (profilesMap[p.id] = p));
      }
      setComments(commentsData.map((c: any) => ({ ...c, profile: profilesMap[c.user_id] || null })));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load recipe');
    } finally {
      setLoading(false);
    }
  }

  async function toggleFavorite() {
    if (!user) return router.push('/auth/signin');
    if (!recipe) return;
    const recipeId = recipe.id;
    // optimistic
    const prevFav = favored;
    const prevCount = favCount;
    setFavored(!prevFav);
    setFavCount(prevFav ? Math.max(0, prevCount - 1) : prevCount + 1);

    try {
      if (prevFav) {
        const { error } = await (supabase.from('recipe_favorites') as any).delete().eq('recipe_id', recipeId).eq('user_id', user.id);
        if (error) throw error;
      } else {
        const { error } = await (supabase.from('recipe_favorites') as any).insert({ recipe_id: recipeId, user_id: user.id });
        if (error) throw error;
      }
    } catch (err) {
      // rollback
      setFavored(prevFav);
      setFavCount(prevCount);
    }
  }

  async function submitComment() {
    if (!user) return router.push('/auth/signin');
    if (!recipe) return;
    const content = newComment.trim();
    if (!content) return;
    // optimistic add
    const temp: any = { id: `temp-${Date.now()}`, recipe_id: recipe.id, user_id: user.id, content, created_at: new Date().toISOString(), profile: { user_name: user.email || 'You' } };
    setComments(prev => [temp, ...prev]);
    setNewComment('');
    try {
  const { data, error } = await (supabase.from('recipe_comments') as any).insert({ recipe_id: recipe.id, user_id: user.id, content }).select().single();
      if (error) throw error;
      // replace temp with real
      setComments(prev => prev.map(c => (c.id === temp.id ? { ...data, profile: { user_name: user.email } } : c)));
    } catch (err) {
      // remove temp
      setComments(prev => prev.filter(c => c.id !== temp.id));
      setError(err instanceof Error ? err.message : 'Failed to post comment');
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
        <Navigation />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-orange-500 border-r-transparent"></div>
            <p className="mt-4 text-sm text-gray-600">Loading recipe...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
        <Navigation />
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Recipe Not Found</h1>
            <p className="text-gray-600 mb-6">{error || 'The recipe you are looking for does not exist.'}</p>
            <Link
              href="/dashboard"
              className="inline-block rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-semibold text-white transition-all hover:shadow-lg"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const authorName = profile?.user_name || profile?.full_name || 'Unknown';

  const isOwner = user && recipe && (recipe as any).user_id === user.id;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <Navigation />

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Link
          href="/dashboard"
          className="inline-flex items-center text-sm text-gray-600 hover:text-orange-600 transition-colors mb-6"
        >
          <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Dashboard
        </Link>

        {/* Recipe Header */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">{recipe.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getDifficultyColor(
                      recipe.difficulty
                    )}`}
                  >
                    {recipe.difficulty.charAt(0).toUpperCase() + recipe.difficulty.slice(1)}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span>{recipe.cooking_time} minutes</span>
                </div>
                <div className="flex items-center gap-1">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                    />
                  </svg>
                  <span>{recipe.category}</span>
                </div>
              </div>
            </div>
            {isOwner && (
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => router.push(`/recipes/${recipeId}/edit`)}
                  className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Edit
                </button>
                <button
                  onClick={async () => {
                    if (!confirm('Delete this recipe permanently?')) return;
                    try {
                      const { error } = await (supabase.from('recipes') as any)
                        .delete()
                        .eq('id', (recipe as any).id);
                      if (error) throw error;
                      router.push('/dashboard');
                      router.refresh();
                    } catch (err) {
                      alert('Failed to delete recipe');
                    }
                  }}
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                >
                  Delete
                </button>
              </div>
            )}
          </div>

          {/* Author */}
          <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-amber-400 text-sm font-bold text-white">
              {authorName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{authorName}</p>
              <p className="text-xs text-gray-500">
                {new Date(recipe.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Ingredients */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Ingredients</h2>
          <div className="prose max-w-none">
            <ul className="space-y-2 text-gray-700 whitespace-pre-line">
              {recipe.ingredients.split('\n').map((ingredient, idx) => (
                <li key={idx} className="flex items-start">
                  <span className="mr-2 text-orange-500">•</span>
                  <span>{ingredient.trim()}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Instructions</h2>
          <div className="prose max-w-none">
            <ol className="space-y-4 text-gray-700">
              {recipe.instructions.split('\n').map((step, idx) => {
                const trimmedStep = step.trim();
                if (!trimmedStep) return null;
                return (
                  <li key={idx} className="flex items-start">
                    <span className="mr-4 flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-600 font-semibold flex-shrink-0">
                      {idx + 1}
                    </span>
                    <span className="flex-1">{trimmedStep}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Tags & Interactions */}
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 bg-white rounded-2xl shadow p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-900">Comments</h3>
            {user ? (
              <div className="mb-6">
                <textarea
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  rows={3}
                  placeholder="Share your thoughts or tips..."
                  className="w-full rounded-lg border border-orange-200 bg-white/90 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                />
                <div className="mt-2 flex justify-between items-center">
                  <span className="text-[10px] text-gray-500">Markdown not supported. Keep it friendly.</span>
                  <button
                    onClick={submitComment}
                    disabled={!newComment.trim()}
                    className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-semibold text-white shadow hover:shadow-md hover:scale-[1.02] disabled:opacity-40 disabled:hover:scale-100 transition"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19l9 2-9-18-9 18 9-2z" /></svg>
                    Post
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-500 mb-4">Sign in to add a comment.</p>
            )}
            <ul className="space-y-4">
              {comments.map(c => (
                <li key={c.id} className="rounded-lg border border-gray-100 p-3 bg-gray-50">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-gray-700">{c.profile?.user_name || c.profile?.full_name || 'User'}</span>
                    <span className="text-[10px] text-gray-400">{new Date(c.created_at).toLocaleString()}</span>
                  </div>
                  <p className="text-sm text-gray-700 whitespace-pre-line">{c.content}</p>
                </li>
              ))}
              {comments.length === 0 && (
                <li className="text-xs text-gray-500">No comments yet.</li>
              )}
            </ul>
          </div>
          <div className="bg-white rounded-2xl shadow p-6 flex flex-col gap-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 mb-2">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {tags.length ? (
                  tags.map(t => (
                    <span
                      key={t}
                      className="rounded-full bg-orange-100 text-orange-700 px-3 py-1 text-xs font-medium"
                    >
                      {t}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-gray-500">No tags</span>
                )}
              </div>
            </div>
            <div className="pt-2 border-t border-gray-100">
              <button
                onClick={toggleFavorite}
                className={`group w-full rounded-xl px-4 py-2 text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all ${favored ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:shadow-md'}`}
              >
                <svg
                  className={`h-5 w-5 transition-transform ${favored ? 'fill-current scale-110' : 'stroke-current'}`}
                  viewBox="0 0 24 24"
                  fill={favored ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
                {favored ? 'Saved' : 'Save'}
                <span className="text-xs font-bold bg-white/25 backdrop-blur-sm rounded px-2 py-0.5">{favCount}</span>
              </button>
              {!user && (
                <p className="mt-2 text-[10px] text-gray-500 text-center">Sign in to favorite.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

