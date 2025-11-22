// Helper functions for common database operations
import { createClient } from './server';
import type { Database } from '../database.types';
import type {
  Recipe,
  Profile,
  RecipeTag,
  RecipeFavorite,
  RecipeComment,
  RecipeWithProfile,
} from '../../supabase/types';

/**
 * Get the current authenticated user
 */
export async function getCurrentUser() {
  const supabase: any = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

/**
 * Get the current user's profile
 */
export async function getCurrentUserProfile(): Promise<Profile | null> {
  const supabase: any = await createClient();
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error || !data) {
    return null;
  }

  return data as Profile;
}

/**
 * Get all recipes with optional filters
 */
export async function getRecipes(options?: {
  limit?: number;
  offset?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  category?: string;
  userId?: string;
  includeUnpublishedForOwner?: boolean;
  search?: string;
  tags?: string[]; // match any of these tags
  maxCookingTime?: number; // upper bound filter
}) {
  const supabase: any = await createClient();
  const user = await getCurrentUser();

  let query = supabase
    .from('recipes')
    .select('*')
    .order('created_at', { ascending: false });

  // Only show unpublished if explicitly requested and the current user is the owner (handled later per row)
  if (!options?.includeUnpublishedForOwner) {
    query = query.eq('is_published', true);
  }

  if (options?.difficulty) query = query.eq('difficulty', options.difficulty);
  if (options?.category) query = query.eq('category', options.category);
  if (options?.userId) query = query.eq('user_id', options.userId);
  if (options?.search) {
    const term = options.search.trim();
    // OR across multiple text columns
    query = query.or(
      `title.ilike.%${term}%,summary.ilike.%${term}%,ingredients.ilike.%${term}%,category.ilike.%${term}%`
    );
  }
  if (options?.maxCookingTime && options.maxCookingTime > 0) {
    query = query.lte('cooking_time', options.maxCookingTime);
  }
  // Tag filtering (match any provided tag)
  if (options?.tags && options.tags.length) {
    const supabaseTag: any = supabase;
    const normalized = options.tags.map(t => t.trim().toLowerCase()).filter(Boolean);
    if (normalized.length) {
      const { data: tagMatches } = await supabaseTag
        .from('recipe_tags')
        .select('recipe_id')
        .in('tag', normalized);
      const ids = Array.from(new Set((tagMatches || []).map((r: any) => r.recipe_id)));
      if (!ids.length) return [] as Recipe[];
      query = query.in('id', ids);
    }
  }
  if (options?.limit) query = query.limit(options.limit);
  if (options?.offset)
    query = query.range(options.offset, options.offset + (options.limit || 10) - 1);

  const { data, error } = await query;
  if (error) throw error;

  // If includeUnpublishedForOwner is true, re-include user's own drafts
  if (options?.includeUnpublishedForOwner && user) {
    // If not already filtered by userId, we need to fetch user's unpublished separately
    if (!options.userId) {
      const { data: drafts } = await supabase
        .from('recipes')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_published', false);
      const merged: Recipe[] = [...(((data || []) as any) as Recipe[])];
      (drafts as any[])?.forEach(d => {
        if (!merged.find(r => r.id === (d as any).id)) merged.push(d as any as Recipe);
      });
      return merged;
    }
  }
  return (data || []) as Recipe[];
}

/**
 * Get a single recipe by ID
 */
export async function getRecipeById(id: string): Promise<Recipe | null> {
  const supabase: any = await createClient();
  const { data, error } = await supabase
    .from('recipes')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) {
    return null;
  }

  return data as Recipe;
}

/**
 * Get a single published recipe (or owned draft) by slug
 */
export async function getRecipeBySlug(slug: string): Promise<Recipe | null> {
  const supabase: any = await createClient();
  const user = await getCurrentUser();
  // First fetch by slug
  const { data, error } = await supabase
    .from('recipes')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();
  const row: any = data;
  if (error || !row) return null;
  if (!row.is_published && row.user_id !== user?.id) return null;
  return row as Recipe;
}

/**
 * Create a new recipe
 */
export async function createRecipe(recipe: Partial<Omit<Recipe, 'id' | 'created_at' | 'user_id'>> & { title: string; ingredients: string; instructions: string; cooking_time: number; category: string; difficulty?: 'easy' | 'medium' | 'hard'; }): Promise<Recipe> {
  const supabase: any = await createClient();
  const user = await getCurrentUser();

  if (!user) {
    throw new Error('User must be authenticated to create a recipe');
  }

  const insertPayload: Database['public']['Tables']['recipes']['Insert'] = {
    user_id: user.id,
    title: recipe.title.trim(),
    ingredients: recipe.ingredients.trim(),
    instructions: recipe.instructions.trim(),
    cooking_time: recipe.cooking_time,
    difficulty: recipe.difficulty || 'medium',
    category: recipe.category.trim(),
    summary: (recipe.summary || '').trim() || null,
    image_url: recipe.image_url || null,
    is_published: recipe.is_published !== false, // default true
    slug: recipe.slug || null, // DB trigger will generate if null
  };

  const { data, error } = await supabase
    .from('recipes')
    .insert(insertPayload)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data as Recipe;
}

/**
 * Update a recipe
 */
export async function updateRecipe(
  id: string,
  updates: Partial<Omit<Recipe, 'id' | 'user_id' | 'created_at'>>
): Promise<Recipe> {
  const supabase: any = await createClient();
  const user = await getCurrentUser();

  if (!user) {
    throw new Error('User must be authenticated to update a recipe');
  }

  const cleaned: Database['public']['Tables']['recipes']['Update'] = { ...updates };
  if (cleaned.title) cleaned.title = cleaned.title.trim();
  if (cleaned.category) cleaned.category = cleaned.category.trim();
  if (cleaned.summary !== undefined) cleaned.summary = cleaned.summary?.trim() || null;
  if (cleaned.slug !== undefined) cleaned.slug = cleaned.slug?.trim() || null;

  const { data, error } = await supabase
    .from('recipes')
    .update(cleaned)
    .eq('id', id)
    .eq('user_id', user.id) // Ensure user owns the recipe
    .select()
    .single();

  if (error) {
    throw error;
  }

  if (!data) {
    throw new Error('Recipe not found or you do not have permission to update it');
  }

  return data as Recipe;
}

/**
 * Delete a recipe
 */
export async function deleteRecipe(id: string): Promise<void> {
  const supabase: any = await createClient();
  const user = await getCurrentUser();

  if (!user) {
    throw new Error('User must be authenticated to delete a recipe');
  }

  const { error } = await supabase
    .from('recipes')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id); // Ensure user owns the recipe

  if (error) {
    throw error;
  }
}

/** TAGS **/
export async function getRecipeTags(recipeId: string): Promise<RecipeTag[]> {
  const supabase: any = await createClient();
  const { data, error } = await supabase
    .from('recipe_tags')
    .select('recipe_id, tag, created_at')
    .eq('recipe_id', recipeId)
    .order('tag');
  if (error) throw error;
  return (data || []) as RecipeTag[];
}

export async function addRecipeTag(recipeId: string, tag: string): Promise<void> {
  const supabase: any = await createClient();
  const user = await getCurrentUser();
  if (!user) throw new Error('Auth required');
  // Ensure ownership
  const ownerCheck = await supabase.from('recipes').select('user_id').eq('id', recipeId).single();
  const ownerUserId = (ownerCheck.data as { user_id: string } | null)?.user_id;
  if (ownerCheck.error || ownerUserId !== user.id) throw new Error('Not owner');
  const upsertPayload: Database['public']['Tables']['recipe_tags']['Insert'] = {
    recipe_id: recipeId,
    tag: tag.trim().toLowerCase(),
  };
  const { error } = await supabase
    .from('recipe_tags')
    .upsert(upsertPayload, { onConflict: 'recipe_id,tag' });
  if (error) throw error;
}

export async function removeRecipeTag(recipeId: string, tag: string): Promise<void> {
  const supabase: any = await createClient();
  const user = await getCurrentUser();
  if (!user) throw new Error('Auth required');
  const ownerCheck = await supabase.from('recipes').select('user_id').eq('id', recipeId).single();
  const ownerUserId = (ownerCheck.data as { user_id: string } | null)?.user_id;
  if (ownerCheck.error || ownerUserId !== user.id) throw new Error('Not owner');
  const { error } = await supabase
    .from('recipe_tags')
    .delete()
    .eq('recipe_id', recipeId)
    .eq('tag', tag.trim().toLowerCase());
  if (error) throw error;
}

/** FAVORITES **/
export async function toggleFavorite(recipeId: string): Promise<{ favored: boolean; count: number }> {
  const supabase: any = await createClient();
  const user = await getCurrentUser();
  if (!user) throw new Error('Auth required');
  // Check existing
  const { data: existing } = await supabase
    .from('recipe_favorites')
    .select('user_id')
    .eq('user_id', user.id)
    .eq('recipe_id', recipeId)
    .maybeSingle();
  let favored: boolean;
  if (existing) {
    const { error } = await supabase
      .from('recipe_favorites')
      .delete()
      .eq('user_id', user.id)
      .eq('recipe_id', recipeId);
    if (error) throw error;
    favored = false;
  } else {
    const insertPayload: Database['public']['Tables']['recipe_favorites']['Insert'] = {
      user_id: user.id,
      recipe_id: recipeId,
    };
    const { error } = await supabase
      .from('recipe_favorites')
      .insert(insertPayload);
    if (error) throw error;
    favored = true;
  }
  const { count } = await supabase
    .from('recipe_favorites')
    .select('*', { count: 'exact', head: true })
    .eq('recipe_id', recipeId);
  return { favored, count };
}

export async function getFavoriteCount(recipeId: string): Promise<number> {
  const supabase: any = await createClient();
  const { count, error } = await supabase
    .from('recipe_favorites')
    .select('recipe_id', { count: 'exact', head: true })
    .eq('recipe_id', recipeId);
  if (error) throw error;
  return count || 0;
}

/** COMMENTS **/
export async function getRecipeComments(recipeId: string, limit = 50): Promise<RecipeComment[]> {
  const supabase: any = await createClient();
  const { data, error } = await supabase
    .from('recipe_comments')
    .select('*')
    .eq('recipe_id', recipeId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data || []) as RecipeComment[];
}

export async function addRecipeComment(recipeId: string, content: string): Promise<RecipeComment> {
  const supabase = await createClient();
  const user = await getCurrentUser();
  if (!user) throw new Error('Auth required');
  const insertPayload: Database['public']['Tables']['recipe_comments']['Insert'] = {
    recipe_id: recipeId,
    user_id: user.id,
    content: content.trim(),
  };
  const { data, error } = await (supabase.from('recipe_comments') as any)
    .insert(insertPayload as any)
    .select()
    .single();
  if (error) throw error;
  return data as RecipeComment;
}

export async function deleteRecipeComment(commentId: string): Promise<void> {
  const supabase = await createClient();
  const user = await getCurrentUser();
  if (!user) throw new Error('Auth required');
  const { error } = await supabase
    .from('recipe_comments')
    .delete()
    .eq('id', commentId)
    .eq('user_id', user.id);
  if (error) throw error;
}

/** Aggregated recipe with meta (tags, counts) **/
export async function getRecipeWithMeta(id: string): Promise<RecipeWithProfile | null> {
  const supabase = await createClient();
  const { data: recipe, error } = await (supabase.from('recipes') as any).select('*').eq('id', id).single();
  if (error || !recipe) return null;
  const recipeData: any = recipe;
  const [tags, favCount, comments] = await Promise.all([
    getRecipeTags(id),
    getFavoriteCount(id),
    getRecipeComments(id, 5), // fetch top 5 recent comments
  ]);
  // Get profile
  const { data: profile } = await (supabase.from('profiles') as any)
    .from('profiles')
    .select('id, user_name, full_name')
    .eq('id', recipeData.user_id)
    .maybeSingle();
  return {
    ...(recipe as Recipe),
  profile: (profile as any as Profile) || undefined,
    tags: tags.map(t => t.tag),
    favorites_count: favCount,
    comments_count: comments.length,
  } as RecipeWithProfile;
}

/**
 * Create or update user profile
 */
export async function upsertProfile(profile: {
  id: string;
  user_name: string;
  full_name?: string | null;
}): Promise<Profile> {
  const supabase = await createClient();
  const insertPayload: Database['public']['Tables']['profiles']['Insert'] = {
    id: profile.id,
    user_name: profile.user_name,
    full_name: profile.full_name ?? null,
  };
  const { data, error } = await (supabase.from('profiles') as any)
    .upsert(insertPayload as any, { onConflict: 'id' })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data as Profile;
}

