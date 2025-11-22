// TypeScript types matching the Supabase database schema

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface Profile {
  id: string;
  user_name: string;
  full_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Recipe {
  id: string;
  created_at: string;
  user_id: string;
  title: string;
  ingredients: string;
  instructions: string;
  cooking_time: number;
  difficulty: DifficultyLevel;
  category: string;
  summary?: string | null;
  image_url?: string | null;
  slug?: string | null;
  is_published?: boolean;
}

// Database insert types (without auto-generated fields)
export type ProfileInsert = Omit<Profile, 'created_at' | 'updated_at'>;
export type RecipeInsert = Omit<Recipe, 'id' | 'created_at'>;

// Database update types (all fields optional except id)
export type ProfileUpdate = Partial<Omit<Profile, 'id' | 'created_at'>>;
export type RecipeUpdate = Partial<Omit<Recipe, 'id' | 'user_id' | 'created_at'>>;

// Extended types with joined data
export interface RecipeWithProfile extends Recipe {
  profile?: Profile;
  tags?: string[];
  favorites_count?: number;
  comments_count?: number;
}

export interface RecipeTag {
  recipe_id: string;
  tag: string;
  created_at: string;
}

export interface RecipeFavorite {
  user_id: string;
  recipe_id: string;
  created_at: string;
}

export interface RecipeComment {
  id: string;
  recipe_id: string;
  user_id: string;
  content: string;
  created_at: string;
}

