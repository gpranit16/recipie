"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '../../../contexts/AuthContext';
import Navigation from '../../../components/Navigation';
import ProtectedRoute from '../../../components/ProtectedRoute';

export default function EditRecipePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const recipeIdParam = params.id as string; // slug or id
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [originalRecipe, setOriginalRecipe] = useState<any>(null);
  const [tagsInitial, setTagsInitial] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    category: '',
    difficulty: 'medium' as 'easy' | 'medium' | 'hard',
    cooking_time: '',
    ingredients: '',
    instructions: '',
    tags: '',
    image_url: '',
    is_published: true,
  });

  useEffect(() => {
    if (recipeIdParam) fetchRecipe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipeIdParam]);

  async function fetchRecipe() {
    try {
      setLoading(true);
      setError(null);
      // fetch by slug first
      let { data: recipeData, error: err } = await supabase
        .from('recipes')
        .select('*')
        .eq('slug', recipeIdParam)
        .maybeSingle();
      if (err) recipeData = null;
      if (!recipeData) {
        const res = await supabase.from('recipes').select('*').eq('id', recipeIdParam).maybeSingle();
        recipeData = (res as any).data;
      }
      if (!recipeData) {
        setError('Recipe not found');
        setLoading(false);
        return;
      }
      if (!user || user.id !== (recipeData as any).user_id) {
        // Non-owner: redirect to detail
        router.replace(`/recipes/${recipeIdParam}`);
        return;
      }
      setOriginalRecipe(recipeData);
      // tags
      const { data: tagRows } = await supabase
        .from('recipe_tags')
        .select('tag')
        .eq('recipe_id', (recipeData as any).id);
      const tagList = (tagRows || []).map((r: any) => r.tag);
      setTagsInitial(tagList);
      setFormData({
        title: (recipeData as any).title || '',
        summary: (recipeData as any).summary || '',
        category: (recipeData as any).category || '',
        difficulty: (recipeData as any).difficulty || 'medium',
        cooking_time: String((recipeData as any).cooking_time || ''),
        ingredients: (recipeData as any).ingredients || '',
        instructions: (recipeData as any).instructions || '',
        tags: tagList.join(', '),
        image_url: (recipeData as any).image_url || '',
        is_published: !!(recipeData as any).is_published,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load recipe');
    } finally {
      setLoading(false);
    }
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!originalRecipe) return;
    try {
      setSaving(true);
      const updatePayload = {
        title: formData.title.trim(),
        summary: formData.summary.trim() || null,
        category: formData.category.trim(),
        difficulty: formData.difficulty,
        cooking_time: parseInt(formData.cooking_time) || (originalRecipe as any).cooking_time,
        ingredients: formData.ingredients.trim(),
        instructions: formData.instructions.trim(),
        image_url: formData.image_url.trim() || null,
        is_published: formData.is_published,
      } as any;
      const { error: updateError } = await (supabase.from('recipes') as any)
        .update(updatePayload)
        .eq('id', (originalRecipe as any).id);
      if (updateError) throw updateError;
      // tags diff
      const newTags = formData.tags
        .split(',')
        .map(t => t.trim().toLowerCase())
        .filter(Boolean);
      const toAdd = newTags.filter(t => !tagsInitial.includes(t));
      const toRemove = tagsInitial.filter(t => !newTags.includes(t));
      for (const tag of toAdd) {
        await (supabase.from('recipe_tags') as any).upsert({ recipe_id: (originalRecipe as any).id, tag });
      }
      for (const tag of toRemove) {
        await (supabase.from('recipe_tags') as any).delete().eq('recipe_id', (originalRecipe as any).id).eq('tag', tag);
      }
      setSuccess('Recipe updated');
      setTagsInitial(newTags);
      setTimeout(() => {
        const dest = (originalRecipe as any).slug ? `/recipes/${(originalRecipe as any).slug}` : `/recipes/${(originalRecipe as any).id}`;
        router.push(dest);
        router.refresh();
      }, 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update recipe');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!originalRecipe) return;
    if (!confirm('Delete this recipe permanently?')) return;
    try {
      setSaving(true);
      const { error: delError } = await (supabase.from('recipes') as any)
        .delete()
        .eq('id', (originalRecipe as any).id);
      if (delError) throw delError;
      // cleanup tags/favorites/comments handled by DB cascades if configured; otherwise left orphan-free courtesy of FK constraints
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete recipe');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
          <Navigation />
          <div className="flex items-center justify-center py-24">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-r-transparent"></div>
              <p className="mt-4 text-sm text-gray-600">Loading recipe...</p>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
          <Navigation />
          <div className="mx-auto max-w-xl px-4 py-16">
            <div className="rounded-xl bg-white p-8 shadow">
              <h1 className="text-xl font-bold mb-4">Unable to Edit</h1>
              <p className="text-sm text-gray-600 mb-6">{error}</p>
              <Link href={`/recipes/${recipeIdParam}`} className="rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-2 text-sm font-semibold text-white">Back to Recipe</Link>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (!originalRecipe) return null;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
        <Navigation />
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Edit Recipe</h1>
              <p className="mt-1 text-sm text-gray-600">Update your recipe details below.</p>
            </div>
            <Link href={`/recipes/${recipeIdParam}`} className="text-sm text-gray-600 hover:text-orange-600">Cancel</Link>
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-800">{error}</div>}
              {success && <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-800">{success}</div>}
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                <input id="title" name="title" value={formData.title} onChange={handleChange} required className="w-full rounded-lg border border-gray-200 px-4 py-3" />
              </div>
              <div>
                <label htmlFor="summary" className="block text-sm font-medium text-gray-700 mb-2">Summary</label>
                <textarea id="summary" name="summary" rows={3} value={formData.summary} onChange={handleChange} className="w-full rounded-lg border border-orange-200 bg-white/90 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 resize-none" />
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                  <input id="category" name="category" value={formData.category} onChange={handleChange} required className="w-full rounded-lg border border-gray-200 px-4 py-3" />
                </div>
                <div>
                  <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-2">Difficulty *</label>
                  <select id="difficulty" name="difficulty" value={formData.difficulty} onChange={handleChange} className="w-full rounded-lg border border-gray-200 px-4 py-3">
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="cooking_time" className="block text-sm font-medium text-gray-700 mb-2">Cooking Time (minutes) *</label>
                <input id="cooking_time" name="cooking_time" type="number" min={1} value={formData.cooking_time} onChange={handleChange} required className="w-full rounded-lg border border-gray-200 px-4 py-3" />
              </div>
              <div>
                <label htmlFor="ingredients" className="block text-sm font-medium text-gray-700 mb-2">Ingredients *</label>
                <textarea id="ingredients" name="ingredients" rows={6} value={formData.ingredients} onChange={handleChange} required className="w-full rounded-lg border border-orange-200 bg-white/90 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 resize-none" />
              </div>
              <div>
                <label htmlFor="instructions" className="block text-sm font-medium text-gray-700 mb-2">Instructions *</label>
                <textarea id="instructions" name="instructions" rows={10} value={formData.instructions} onChange={handleChange} required className="w-full rounded-lg border border-orange-200 bg-white/90 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 resize-none" />
              </div>
              <div>
                <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">Tags (comma separated)</label>
                <input id="tags" name="tags" value={formData.tags} onChange={handleChange} className="w-full rounded-lg border border-gray-200 px-4 py-3" />
              </div>
              <div>
                <label htmlFor="image_url" className="block text-sm font-medium text-gray-700 mb-2">Image URL</label>
                <input id="image_url" name="image_url" value={formData.image_url} onChange={handleChange} className="w-full rounded-lg border border-gray-200 px-4 py-3" />
              </div>
              <div className="flex items-center gap-3">
                <input id="is_published" name="is_published" type="checkbox" checked={formData.is_published} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500" />
                <label htmlFor="is_published" className="text-sm text-gray-700">Published (uncheck to keep as draft)</label>
              </div>
              <div className="flex items-center justify-between gap-4 pt-4 border-t border-gray-200">
                <button type="button" onClick={handleDelete} disabled={saving} className="rounded-lg border border-red-200 bg-red-50 px-6 py-3 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50">Delete</button>
                <div className="flex gap-4">
                  <button type="button" onClick={() => router.push(`/recipes/${recipeIdParam}`)} className="rounded-lg border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700">Cancel</button>
                  <button type="submit" disabled={saving} className="rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-semibold text-white shadow disabled:opacity-50">{saving ? 'Saving...' : 'Save Changes'}</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
