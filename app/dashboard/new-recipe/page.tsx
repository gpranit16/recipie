'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '@/lib/supabase/client';
import ProtectedRoute from '../../components/ProtectedRoute';
import Navigation from '../../components/Navigation';

export default function NewRecipePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    ingredients: '',
    instructions: '',
    cooking_time: '',
    difficulty: 'medium' as 'easy' | 'medium' | 'hard',
    category: '',
    summary: '',
    tags: '',
    image_url: '',
    is_published: true,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // Basic validation
    if (!formData.title.trim()) return setError('Title is required'), setLoading(false);
    if (!formData.ingredients.trim()) return setError('Ingredients are required'), setLoading(false);
    if (!formData.instructions.trim()) return setError('Instructions are required'), setLoading(false);
    if (!formData.cooking_time || parseInt(formData.cooking_time) <= 0)
      return setError('Cooking time must be > 0'), setLoading(false);
    if (!formData.category.trim()) return setError('Category is required'), setLoading(false);

    if (!user) {
      setError('You must be logged in to create a recipe');
      setLoading(false);
      return;
    }

    try {
      const insertPayload = {
        user_id: user.id,
        title: formData.title.trim(),
        ingredients: formData.ingredients.trim(),
        instructions: formData.instructions.trim(),
        cooking_time: parseInt(formData.cooking_time),
        difficulty: formData.difficulty,
        category: formData.category.trim(),
        summary: formData.summary.trim() || null,
        image_url: formData.image_url.trim() || null,
        is_published: formData.is_published,
      } as any; // temporary until strict types regenerated

      const { data, error: insertError } = await supabase
        .from('recipes')
        .insert(insertPayload)
        .select()
        .single();

      if (insertError || !data) {
        setError(insertError?.message || 'Failed to create recipe');
        setLoading(false);
        return;
      }

      // Tags
      const recipeRow: any = data;
      if (recipeRow.id && formData.tags.trim()) {
        const tags = formData.tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
        for (const tag of tags) {
          await supabase.from('recipe_tags').upsert({ recipe_id: recipeRow.id, tag } as any);
        }
      }

      // Redirect
      const dest = recipeRow.slug ? `/recipes/${recipeRow.slug}` : `/recipes/${recipeRow.id}`;
      router.push(dest);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unexpected error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
        <Navigation />
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <Link
              href="/dashboard"
              className="inline-flex items-center text-sm text-gray-600 hover:text-orange-600 transition-colors mb-4"
            >
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Create New Recipe</h1>
            <p className="mt-2 text-sm text-gray-600">Share your culinary creation with the community</p>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-4">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">Recipe Title *</label>
                <input id="title" name="title" type="text" required value={formData.title} onChange={handleChange} className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-900 placeholder-gray-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20" placeholder="e.g., Creamy Mushroom Risotto" />
              </div>
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                <input id="category" name="category" type="text" required value={formData.category} onChange={handleChange} className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-900 placeholder-gray-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20" placeholder="e.g., Italian, Dessert, Vegetarian" />
              </div>
              <div>
                <label htmlFor="summary" className="block text-sm font-medium text-gray-700 mb-2">Short Summary</label>
                <textarea id="summary" name="summary" rows={3} value={formData.summary} onChange={handleChange} className="w-full rounded-lg border border-orange-200 bg-white/90 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 resize-none" placeholder="A quick enticing description..." />
                <p className="mt-1 text-xs text-gray-500">Helps users scan recipes quickly.</p>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-2">Difficulty *</label>
                  <select id="difficulty" name="difficulty" required value={formData.difficulty} onChange={handleChange} className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20">
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="cooking_time" className="block text-sm font-medium text-gray-700 mb-2">Cooking Time (minutes) *</label>
                  <input id="cooking_time" name="cooking_time" type="number" min={1} required value={formData.cooking_time} onChange={handleChange} className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-900 placeholder-gray-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20" placeholder="30" />
                </div>
              </div>
              <div>
                <label htmlFor="ingredients" className="block text-sm font-medium text-gray-700 mb-2">Ingredients *</label>
                <textarea id="ingredients" name="ingredients" required rows={6} value={formData.ingredients} onChange={handleChange} className="w-full rounded-lg border border-orange-200 bg-white/90 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 resize-none" placeholder={`List each ingredient on a new line or separate with commas\n2 cups flour\n3 eggs\n1 cup sugar`} />
                <p className="mt-2 text-xs text-gray-500">List ingredients, one per line or separated by commas</p>
              </div>
              <div>
                <label htmlFor="instructions" className="block text-sm font-medium text-gray-700 mb-2">Instructions *</label>
                <textarea id="instructions" name="instructions" required rows={10} value={formData.instructions} onChange={handleChange} className="w-full rounded-lg border border-orange-200 bg-white/90 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 resize-none" placeholder={`Step 1: ...\nStep 2: ...\nStep 3: ...`} />
                <p className="mt-2 text-xs text-gray-500">Write detailed step-by-step instructions</p>
              </div>
              <div>
                <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">Tags (comma separated)</label>
                <input id="tags" name="tags" type="text" value={formData.tags} onChange={handleChange} className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-900 placeholder-gray-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20" placeholder="vegan, gluten-free, quick" />
              </div>
              <div>
                <label htmlFor="image_url" className="block text-sm font-medium text-gray-700 mb-2">Image URL (optional)</label>
                <input id="image_url" name="image_url" type="text" value={formData.image_url} onChange={handleChange} className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-900 placeholder-gray-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20" placeholder="https://..." />
              </div>
              <div className="flex items-center gap-3">
                <input id="is_published" name="is_published" type="checkbox" checked={formData.is_published} onChange={e => setFormData(prev => ({ ...prev, is_published: e.target.checked }))} className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500" />
                <label htmlFor="is_published" className="text-sm text-gray-700">Publish immediately (uncheck to save as draft)</label>
              </div>
              <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-200">
                <Link href="/dashboard" className="rounded-lg border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50">Cancel</Link>
                <button type="submit" disabled={loading} className="rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-semibold text-white shadow-md hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                  {loading ? 'Creating Recipe...' : 'Create Recipe'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
