'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '@/lib/supabase/client';
import ProtectedRoute from '../../components/ProtectedRoute';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';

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
      } as any;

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
          await (supabase.from('recipe_tags') as any).upsert({ recipe_id: recipeRow.id, tag });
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
      <div className="relative min-h-screen bg-gradient-to-br from-amber-50 via-orange-100 to-rose-100">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8"
        >
          <div className="mb-10">
            <Link
              href="/dashboard"
              className="group inline-flex items-center text-sm text-gray-600 hover:text-orange-700 transition-colors mb-5"
            >
              <svg className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </Link>
            <h1 className="text-4xl font-semibold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-rose-600 to-red-600">
              Create New Recipe
            </h1>
            <p className="mt-3 text-sm text-gray-600 max-w-prose">
              Share your culinary creation with the community. Keep it clear, inviting, and descriptive so others can recreate it perfectly.
            </p>
          </div>
          <Card className="backdrop-blur-md bg-white/60 border-white/40 shadow-xl">
            <CardHeader className="pb-0">
              <CardTitle className="text-xl font-medium text-gray-800">Recipe Details</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-8">
                {error && (
                  <div className="rounded-lg bg-red-50 border border-red-200 p-4">
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="title" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Title *</label>
                    <Input id="title" name="title" type="text" required value={formData.title} onChange={handleChange} placeholder="Creamy Mushroom Risotto" />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="category" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Category *</label>
                    <Input id="category" name="category" type="text" required value={formData.category} onChange={handleChange} placeholder="Italian, Dessert, Vegetarian" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label htmlFor="summary" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Short Summary</label>
                  <Textarea id="summary" name="summary" rows={3} value={formData.summary} onChange={handleChange} placeholder="A quick enticing description..." className="min-h-[110px]" />
                  <p className="mt-1 text-xs text-gray-500">Helps users scan recipes quickly.</p>
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="difficulty" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Difficulty *</label>
                    <select id="difficulty" name="difficulty" required value={formData.difficulty} onChange={handleChange} className="w-full rounded-lg border border-orange-200 bg-white/70 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30">
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="cooking_time" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Cooking Time (minutes) *</label>
                    <Input id="cooking_time" name="cooking_time" type="number" min={1} required value={formData.cooking_time} onChange={handleChange} placeholder="30" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label htmlFor="ingredients" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Ingredients *</label>
                  <Textarea id="ingredients" name="ingredients" required rows={6} value={formData.ingredients} onChange={handleChange} placeholder={`List each ingredient on a new line or separated by commas\n2 cups flour\n3 eggs\n1 cup sugar`} className="min-h-[160px] font-mono text-sm" />
                  <p className="mt-1 text-xs text-gray-500">List ingredients one per line or separated by commas.</p>
                </div>
                <div className="space-y-2">
                  <label htmlFor="instructions" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Instructions *</label>
                  <Textarea id="instructions" name="instructions" required rows={10} value={formData.instructions} onChange={handleChange} placeholder={`Step 1: ...\nStep 2: ...\nStep 3: ...`} className="min-h-[220px] font-mono text-sm" />
                  <p className="mt-1 text-xs text-gray-500">Write detailed step-by-step instructions.</p>
                </div>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="tags" className="block text-xs font-semibold tracking-wide uppercase text-orange-700">Tags</label>
                    <Input id="tags" name="tags" type="text" value={formData.tags} onChange={handleChange} placeholder="vegan, gluten-free, quick" />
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
                    <Input id="image_url" name="image_url" type="text" value={formData.image_url} onChange={handleChange} placeholder="https://..." />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input id="is_published" name="is_published" type="checkbox" checked={formData.is_published} onChange={e => setFormData(prev => ({ ...prev, is_published: e.target.checked }))} className="h-4 w-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500" />
                  <label htmlFor="is_published" className="text-sm text-gray-700">Publish immediately (uncheck to save as draft)</label>
                </div>
                <CardFooter className="flex items-center justify-end gap-4 pt-6 border-t border-white/40">
                  <Link href="/dashboard" className="rounded-lg border border-orange-200 bg-white/60 backdrop-blur px-6 py-3 text-sm font-medium text-orange-800 hover:bg-white/80 transition-colors">Cancel</Link>
                  <Button type="submit" disabled={loading} className="h-11 px-8 font-medium bg-gradient-to-r from-orange-600 to-rose-600 hover:from-orange-500 hover:to-rose-500 disabled:opacity-50">
                    {loading ? 'Creating Recipe...' : 'Create Recipe'}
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
