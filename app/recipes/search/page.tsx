"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import Navigation from '../../components/Navigation';
import RecipeCardSkeleton from '../../components/RecipeCardSkeleton';
import Link from 'next/link';

type Difficulty = 'easy' | 'medium' | 'hard';

interface Filters {
  q: string;
  difficulty: '' | Difficulty;
  category: string;
  tags: string;
  maxTime: string; // minutes
}

export default function RecipeSearchPage() {
  const [filters, setFilters] = useState<Filters>({ q: '', difficulty: '', category: '', tags: '', maxTime: '' });
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [debounceToken, setDebounceToken] = useState(0);

  useEffect(() => {
    const handle = setTimeout(() => {
      fetchRecipes();
    }, 350); // debounce
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, debounceToken]);

  async function fetchRecipes() {
    try {
      setLoading(true);
      setError(null);
      const q = filters.q.trim();
      const tagsArr = filters.tags
        .split(',')
        .map(t => t.trim().toLowerCase())
        .filter(Boolean);
      let query = supabase.from('recipes').select('*').order('created_at', { ascending: false }).eq('is_published', true);
      if (q) {
        query = query.or(`title.ilike.%${q}%,summary.ilike.%${q}%,ingredients.ilike.%${q}%,category.ilike.%${q}%`);
      }
      if (filters.difficulty) {
        query = query.eq('difficulty', filters.difficulty);
      }
      if (filters.category.trim()) {
        query = query.eq('category', filters.category.trim());
      }
      if (filters.maxTime.trim()) {
        const max = parseInt(filters.maxTime.trim());
        if (max > 0) query = query.lte('cooking_time', max);
      }
  let { data, error: baseError } = await (query as any).limit(50);
  if (baseError) throw baseError;
  let rows: any[] = (data as any[]) || [];
      if (tagsArr.length) {
        const { data: tagMatches } = await (supabase.from('recipe_tags') as any)
          .select('recipe_id, tag')
          .in('tag', tagsArr);
        const validIds = new Set((tagMatches || []).map((r: any) => r.recipe_id));
  rows = rows.filter((r: any) => validIds.has(r.id));
      }
      setRecipes(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search recipes');
    } finally {
      setLoading(false);
    }
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({ q: '', difficulty: '', category: '', tags: '', maxTime: '' });
    setDebounceToken(x => x + 1); // force immediate fetch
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
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <Navigation />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Search Recipes</h1>
            <button
              onClick={clearFilters}
              className="text-sm font-medium text-gray-600 hover:text-orange-600"
            >
              Reset
            </button>
          </div>
          <div className="bg-white rounded-xl shadow p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Search</label>
                <input
                  name="q"
                  value={filters.q}
                  onChange={handleChange}
                  placeholder="Title, ingredient, category..."
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Difficulty</label>
                <select
                  name="difficulty"
                  value={filters.difficulty}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                >
                  <option value="">Any</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Category</label>
                <input
                  name="category"
                  value={filters.category}
                  onChange={handleChange}
                  placeholder="e.g., Italian"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Tags (comma separated)</label>
                <input
                  name="tags"
                  value={filters.tags}
                  onChange={handleChange}
                  placeholder="vegan, quick"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Max Cooking Time (min)</label>
                <input
                  name="maxTime"
                  value={filters.maxTime}
                  onChange={handleChange}
                  type="number"
                  min={1}
                  placeholder="e.g., 30"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30"
                />
              </div>
            </div>
            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-700">
                {error}
              </div>
            )}
          </div>
        </div>
        {loading ? (
          <RecipeCardSkeleton count={12} />
        ) : recipes.length === 0 ? (
          <div className="text-center rounded-xl border border-dashed border-gray-300 p-10 bg-white">
            <p className="text-sm text-gray-600 mb-2">No recipes match your filters.</p>
            <p className="text-xs text-gray-500">Try broadening the search or removing some filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {recipes.map(r => (
              <div
                key={r.id}
                className="group cursor-pointer overflow-hidden rounded-2xl bg-white shadow-md transition hover:shadow-lg"
              >
                <div className="relative h-40 w-full overflow-hidden bg-gradient-to-br from-orange-200 via-orange-100 to-amber-200" />
                <div className="p-5">
                  <h3 className="mb-2 text-lg font-bold text-gray-900 line-clamp-1 group-hover:text-orange-600 transition-colors">
                    {r.title}
                  </h3>
                  <div className="mb-3 flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      <span>{r.cooking_time} min</span>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${getDifficultyColor(r.difficulty)}`}>{r.difficulty}</span>
                  </div>
                  <div className="flex items-center gap-2 border-t border-gray-100 pt-4">
                    <Link
                      href={`/recipes/${r.slug || r.id}`}
                      className="text-xs font-medium text-orange-600 hover:underline"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
