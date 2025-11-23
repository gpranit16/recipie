"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';
import type { Recipe, Profile, RecipeComment } from '@/supabase/types';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { useAuth } from '../../contexts/AuthContext';

export default function RecipeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const recipeId = params.id as string;
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [profile, setProfile] = useState<Pick<Profile,'user_name'|'full_name'>|null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [favCount, setFavCount] = useState(0);
  const [favored, setFavored] = useState(false);
  interface CommentWithProfile extends RecipeComment { profile: Pick<Profile,'user_name'|'full_name'> | null }
  const [comments, setComments] = useState<CommentWithProfile[]>([]);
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
        recipeData = res.data;
        if (res.error) {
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
        .eq('id', (recipeData as Recipe).user_id)
        .maybeSingle();
      setProfile(profileData || null);

      // Tags
  const { data: tagRows } = await supabase.from('recipe_tags').select('tag').eq('recipe_id', (recipeData as Recipe).id);
  setTags(((tagRows as { tag: string }[] | null) || []).map(r => r.tag));

      // Favorites count
      const { count } = await supabase
        .from('recipe_favorites')
        .select('*', { count: 'exact', head: true })
  .eq('recipe_id', (recipeData as Recipe).id);
      setFavCount(count || 0);

      // Whether current user favored
      if (user) {
        const { data: existing } = await supabase
          .from('recipe_favorites')
          .select('user_id')
          .eq('recipe_id', (recipeData as Recipe).id)
          .eq('user_id', user.id)
          .maybeSingle();
        setFavored(!!existing);
      }

      // Comments (recent)
      const { data: commentRows } = await supabase
        .from('recipe_comments')
        .select('*')
        .eq('recipe_id', (recipeData as Recipe).id)
        .order('created_at', { ascending: false })
        .limit(50);
  const commentsData = (commentRows as RecipeComment[] | null) || [];
      // Fetch commenter profiles in batch
  const userIds = Array.from(new Set(commentsData.map(c => c.user_id))).filter(Boolean);
      const profilesMap: Record<string, Pick<Profile,'user_name'|'full_name'>> = {};
      if (userIds.length) {
  const { data: profRows } = await supabase.from('profiles').select('id, user_name, full_name').in('id', userIds);
  ((profRows as { id: string; user_name: string; full_name: string | null }[] | null) || []).forEach(p => { profilesMap[p.id] = { user_name: p.user_name, full_name: p.full_name }; });
      }
  setComments(commentsData.map(c => ({ ...c, profile: profilesMap[c.user_id] || null })));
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
  const temp: CommentWithProfile = { id: `temp-${Date.now()}`, recipe_id: recipe.id, user_id: user.id, content, created_at: new Date().toISOString(), profile: { user_name: (user.email || 'You'), full_name: null } };
  setComments(prev => [temp, ...prev]);
    setNewComment('');
    try {
  // Temporary cast due to Supabase type inference issue (returns never) - revisit after full Database type alignment
  const { data, error } = await (supabase.from('recipe_comments') as any).insert({ recipe_id: recipe.id, user_id: user.id, content }).select().single();
      if (error) throw error;
      // replace temp with real
  setComments(prev => prev.map(c => (c.id === temp.id ? { ...(data as RecipeComment), profile: { user_name: (user.email || 'You'), full_name: null } } : c)) as CommentWithProfile[]);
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
      <div className="relative min-h-screen bg-gradient-to-br from-[#FFF9F3] via-[#FEF6EB] to-[#FFF2E0]">
        <div className="flex items-center justify-center py-28">
          <motion.div initial={{ opacity:0, scale:.9 }} animate={{ opacity:1, scale:1 }} className="rounded-3xl border border-white/40 bg-white/60 backdrop-blur-md p-10 shadow-sm">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-r-transparent" />
            <p className="text-sm text-gray-600">Loading recipe...</p>
          </motion.div>
        </div>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="relative min-h-screen bg-gradient-to-br from-[#FFF9F3] via-[#FEF6EB] to-[#FFF2E0]">
        <div className="mx-auto max-w-4xl px-4 py-24 sm:px-6 lg:px-8">
          <motion.div initial={{ y:40, opacity:0 }} animate={{ y:0, opacity:1 }} className="mx-auto max-w-lg text-center">
            <Card className="bg-white/60 backdrop-blur-xl">
              <CardContent className="p-8">
                <h1 className="text-2xl font-bold text-gray-800 mb-4">Recipe Not Found</h1>
                <p className="text-sm text-gray-600 mb-6">{error || 'The recipe you are looking for does not exist.'}</p>
                <Link href="/dashboard">
                  <Button size="md" variant="primary">Back to Dashboard</Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  const authorName = profile?.user_name || profile?.full_name || 'Unknown';

  const isOwner = !!(user && recipe && recipe.user_id === user.id);

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#FFF9F3] via-[#FEF6EB] to-[#FFF2E0]">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center text-sm text-gray-600 hover:text-orange-600">
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Back to Dashboard
          </Link>
        </motion.div>
        {/* HERO BANNER */}
        <motion.div initial={{ opacity:0, y:32 }} animate={{ opacity:1, y:0 }} transition={{ duration:.7, ease:'easeOut' }} className="relative mb-12 overflow-hidden rounded-3xl border border-white/40 bg-white/50 backdrop-blur-xl shadow-lg">
          <div className="absolute inset-0">
            {recipe.image_url ? (
              <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage:`url(${recipe.image_url})` }} />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-orange-200 via-amber-100 to-rose-100" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/20 to-transparent mix-blend-multiply" />
          </div>
          <div className="relative z-10 p-8 md:p-12">
            <div className="flex flex-wrap items-center gap-3 mb-5 text-xs">
              <Badge className={getDifficultyColor(recipe.difficulty) + ' !text-xs capitalize'}>{recipe.difficulty}</Badge>
              <Badge className="bg-orange-100 text-orange-700">{recipe.category}</Badge>
              <Badge className="bg-white/40 backdrop-blur text-gray-700 border-gray-200">
                <svg className="mr-1 h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {recipe.cooking_time} min
              </Badge>
              {tags.slice(0,4).map(t => <Badge key={t} className="bg-white/40 backdrop-blur text-orange-700">{t}</Badge>)}
              {tags.length > 4 && <Badge className="bg-white/40 text-gray-600">+{tags.length-4}</Badge>}
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white drop-shadow-lg mb-5">{recipe.title}</h1>
            {recipe.summary && <p className="max-w-2xl text-sm md:text-base text-white/90 leading-relaxed mb-8">{recipe.summary}</p>}
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-600 text-sm font-bold text-white shadow-lg ring-2 ring-white/50">{authorName.charAt(0).toUpperCase()}</div>
              <div>
                <p className="text-sm font-medium text-white/90">{authorName}</p>
                <p className="text-xs text-white/70">{new Date(recipe.created_at).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})}</p>
              </div>
              <div className="ml-auto flex items-center gap-3">
                <Button onClick={toggleFavorite} variant={favored ? 'destructive' : 'primary'} size="sm" className="gap-1">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill={favored? 'currentColor':'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
                  {favored ? 'Saved' : 'Save'}
                  <span className="ml-1 rounded-full bg-white/30 px-2 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur">{favCount}</span>
                </Button>
                {isOwner && (
                  <>
                    <Button size="sm" variant="outline" onClick={() => router.push(`/recipes/${recipeId}/edit`)} className="bg-white/30 backdrop-blur text-white border-white/40 hover:bg-white/50">Edit</Button>
                    <Button size="sm" variant="destructive" onClick={async () => { if(!confirm('Delete this recipe permanently?')) return; try{ const { error } = await supabase.from('recipes').delete().eq('id',recipe.id); if(error) throw error; router.push('/dashboard'); router.refresh(); } catch { alert('Failed to delete recipe'); } }}>Delete</Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-3">
          <motion.div initial={{ opacity:0, y:40 }} animate={{ opacity:1, y:0 }} transition={{ delay:.1 }} className="md:col-span-2 space-y-8">
            <Card className="bg-white/60 backdrop-blur-xl">
              <CardHeader className="pb-2"><CardTitle className="text-2xl font-semibold text-gray-800">Ingredients</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-700">
                  {recipe.ingredients.split('\n').map((ingredient, idx) => (
                    <li key={idx} className="flex items-start"><span className="mr-2 text-orange-500">•</span><span>{ingredient.trim()}</span></li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card className="bg-white/60 backdrop-blur-xl">
              <CardHeader className="pb-2"><CardTitle className="text-2xl font-semibold text-gray-800">Instructions</CardTitle></CardHeader>
              <CardContent>
                <ol className="space-y-4 text-sm text-gray-700">
                  {recipe.instructions.split('\n').map((step, idx) => { const s = step.trim(); if(!s) return null; return (
                    <li key={idx} className="flex items-start"><span className="mr-4 flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-orange-600 font-semibold flex-shrink-0">{idx+1}</span><span className="flex-1">{s}</span></li>
                  ); })}
                </ol>
              </CardContent>
            </Card>
            <Card className="bg-white/60 backdrop-blur-xl">
              <CardHeader className="pb-2"><CardTitle className="text-xl font-semibold text-gray-800">Comments</CardTitle></CardHeader>
              <CardContent>
                {user ? (
                  <div className="mb-5">
                    <textarea value={newComment} onChange={e=>setNewComment(e.target.value)} rows={3} placeholder="Share your thoughts or tips..." className="w-full rounded-2xl border border-orange-200 bg-white/70 backdrop-blur px-4 py-3 text-sm text-gray-900 placeholder-gray-500 shadow-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-400/30 outline-none" />
                    <div className="mt-2 flex justify-between items-center">
                      <span className="text-[10px] text-gray-500">Markdown not supported.</span>
                      <Button size="sm" variant="primary" disabled={!newComment.trim()} onClick={submitComment} className="gap-1">
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19l9 2-9-18-9 18 9-2z" /></svg>
                        Post
                      </Button>
                    </div>
                  </div>
                ) : (<p className="text-xs text-gray-500 mb-4">Sign in to add a comment.</p>)}
                <ul className="space-y-4">
                  {comments.map(c => (
                    <li key={c.id} className="rounded-2xl border border-white/40 bg-white/70 backdrop-blur px-4 py-3 shadow-sm">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-gray-700">{c.profile?.user_name || c.profile?.full_name || 'User'}</span>
                        <span className="text-[10px] text-gray-400">{new Date(c.created_at).toLocaleString()}</span>
                      </div>
                      <p className="text-sm text-gray-700 whitespace-pre-line">{c.content}</p>
                    </li>
                  ))}
                  {comments.length === 0 && <li className="text-xs text-gray-500">No comments yet.</li>}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div initial={{ opacity:0, y:40 }} animate={{ opacity:1, y:0 }} transition={{ delay:.15 }} className="space-y-8">
            <Card className="bg-white/60 backdrop-blur-xl">
              <CardHeader className="pb-2"><CardTitle className="text-xl font-semibold text-gray-800">All Tags</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {tags.length ? tags.map(t => <Badge key={t} className="bg-orange-100 text-orange-700">{t}</Badge>) : <span className="text-xs text-gray-500">No tags</span>}
                </div>
              </CardContent>
              {!user && <CardFooter className="pt-0"><p className="w-full text-center text-[10px] text-gray-500">Sign in to favorite.</p></CardFooter>}
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

