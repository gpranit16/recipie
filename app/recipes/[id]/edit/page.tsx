"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';
import { useAuth } from '../../../contexts/AuthContext';
import ProtectedRoute from '../../../components/ProtectedRoute';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Textarea } from '../../../components/ui/textarea';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';

export default function EditRecipePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const recipeIdParam = params.id as string; // slug or id
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  interface EditableRecipe {
    id: string;
    user_id: string;
    title: string;
    summary: string | null;
    category: string;
    difficulty: 'easy' | 'medium' | 'hard';
    cooking_time: number;
    ingredients: string;
    instructions: string;
    tags?: string[];
    image_url: string | null;
    is_published: boolean;
    slug: string | null;
    created_at: string;
  }
  const [originalRecipe, setOriginalRecipe] = useState<EditableRecipe | null>(null);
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
  setOriginalRecipe(recipeData as EditableRecipe);
      // tags
      const { data: tagRows } = await supabase
        .from('recipe_tags')
        .select('tag')
        .eq('recipe_id', (recipeData as any).id);
      const tagList = ((tagRows as { tag: string }[] | null) || []).map(r => r.tag);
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
  cooking_time: parseInt(formData.cooking_time) || (originalRecipe as EditableRecipe).cooking_time,
        ingredients: formData.ingredients.trim(),
        instructions: formData.instructions.trim(),
        image_url: formData.image_url.trim() || null,
        is_published: formData.is_published,
      } as any;
      const { error: updateError } = await (supabase.from('recipes') as any)
        .update(updatePayload)
        .eq('id', (originalRecipe as EditableRecipe).id);
      if (updateError) throw updateError;
      // tags diff
      const newTags = formData.tags
        .split(',')
        .map(t => t.trim().toLowerCase())
        .filter(Boolean);
      const toAdd = newTags.filter(t => !tagsInitial.includes(t));
      const toRemove = tagsInitial.filter(t => !newTags.includes(t));
      for (const tag of toAdd) {
  await (supabase.from('recipe_tags') as any).upsert({ recipe_id: (originalRecipe as EditableRecipe).id, tag });
      }
      for (const tag of toRemove) {
  await (supabase.from('recipe_tags') as any).delete().eq('recipe_id', (originalRecipe as EditableRecipe).id).eq('tag', tag);
      }
      setSuccess('Recipe updated');
      setTagsInitial(newTags);
      setTimeout(() => {
  const dest = (originalRecipe as EditableRecipe).slug ? `/recipes/${(originalRecipe as EditableRecipe).slug}` : `/recipes/${(originalRecipe as EditableRecipe).id}`;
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
        .eq('id', (originalRecipe as EditableRecipe).id);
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
        <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-100 to-rose-100">
          <div className="flex items-center justify-center py-32 px-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
              <div className="inline-block h-9 w-9 animate-spin rounded-full border-4 border-orange-500 border-r-transparent"></div>
              <p className="mt-5 text-sm text-gray-600">Loading recipe...</p>
            </motion.div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-100 to-rose-100">
          <div className="mx-auto max-w-xl px-4 py-20">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="backdrop-blur-md bg-white/60 border-white/40 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-orange-600 to-rose-600">Unable to Edit</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-700">{error}</p>
                  <Button onClick={() => router.push(`/recipes/${recipeIdParam}`)} className="bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-500 hover:to-rose-500">
                    Back to Recipe
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (!originalRecipe) return null;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-100 to-rose-100">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8"
        >
          <div className="mb-10 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-rose-600 to-red-600">Edit Recipe</h1>
              <p className="mt-2 text-sm text-gray-600">Update your recipe details below.</p>
            </div>
            <Button variant="outline" onClick={() => router.push(`/recipes/${recipeIdParam}`)} className="bg-white/60 backdrop-blur hover:bg-white/80">
              Cancel
            </Button>
          </div>
          <Card className="backdrop-blur-md bg-white/60 border-white/40 shadow-xl">
            <CardHeader className="pb-0">
              <CardTitle className="text-lg font-medium text-gray-800">Details</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-8">
                {error && <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-800">{error}</div>}
                {success && <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-800">{success}</div>}
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="title" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Title *</label>
                    <Input id="title" name="title" value={formData.title} onChange={handleChange} required />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="category" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Category *</label>
                    <Input id="category" name="category" value={formData.category} onChange={handleChange} required />
                  </div>
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="difficulty" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Difficulty *</label>
                    <select id="difficulty" name="difficulty" value={formData.difficulty} onChange={handleChange} className="w-full rounded-lg border border-orange-200 bg-white/70 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30">
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="cooking_time" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Cooking Time (minutes) *</label>
                    <Input id="cooking_time" name="cooking_time" type="number" min={1} value={formData.cooking_time} onChange={handleChange} required />
                  </div>
                </div>
                <div className="space-y-2">
                  <label htmlFor="summary" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Summary</label>
                  <Textarea id="summary" name="summary" rows={3} value={formData.summary} onChange={handleChange} className="min-h-[110px]" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="ingredients" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Ingredients *</label>
                  <Textarea id="ingredients" name="ingredients" rows={6} value={formData.ingredients} onChange={handleChange} required className="min-h-[160px] font-mono text-sm" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="instructions" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Instructions *</label>
                  <Textarea id="instructions" name="instructions" rows={10} value={formData.instructions} onChange={handleChange} required className="min-h-[220px] font-mono text-sm" />
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="tags" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Tags</label>
                    <Input id="tags" name="tags" value={formData.tags} onChange={handleChange} />
                    {formData.tags && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {formData.tags.split(',').map(tag => tag.trim()).filter(Boolean).map((tag, i) => (
                          <Badge key={i} className="bg-orange-500/20 text-orange-800">{tag}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="image_url" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Image URL</label>
                    <Input id="image_url" name="image_url" value={formData.image_url} onChange={handleChange} />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input id="is_published" name="is_published" type="checkbox" checked={formData.is_published} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500" />
                  <label htmlFor="is_published" className="text-sm text-gray-700">Published (uncheck to keep as draft)</label>
                </div>
                <CardFooter className="flex flex-col gap-4 pt-6 border-t border-white/40 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex gap-3 order-2 sm:order-1">
                    <Button type="button" onClick={() => router.push(`/recipes/${recipeIdParam}`)} variant="outline" className="bg-white/60 backdrop-blur hover:bg-white/80">Cancel</Button>
                    <Button type="submit" disabled={saving} className="bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-500 hover:to-rose-500 disabled:opacity-50">
                      {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                  <Button type="button" onClick={handleDelete} disabled={saving} variant="destructive" className="order-1 sm:order-2">
                    Delete
                  </Button>
                </CardFooter>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </ProtectedRoute>
  );
}
