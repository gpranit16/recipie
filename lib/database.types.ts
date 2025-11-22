// Database types generated from Supabase
// You can generate these automatically using: npx supabase gen types typescript --project-id YOUR_PROJECT_ID

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          user_name: string;
          full_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          user_name: string;
          full_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_name?: string;
          full_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            columns: ["id"];
            referencedRelation: "users";
            referencedColumns: ["id"];
          }
        ];
      };
      recipes: {
        Row: {
          id: string;
          created_at: string;
          user_id: string;
          title: string;
          ingredients: string;
          instructions: string;
          cooking_time: number;
          difficulty: 'easy' | 'medium' | 'hard';
          category: string;
          summary: string | null;
          image_url: string | null;
          slug: string | null;
          is_published: boolean;
        };
        Insert: {
          id?: string;
          created_at?: string;
          user_id: string;
          title: string;
          ingredients: string;
          instructions: string;
          cooking_time: number;
          difficulty?: 'easy' | 'medium' | 'hard';
          category: string;
          summary?: string | null;
          image_url?: string | null;
          slug?: string | null;
          is_published?: boolean;
        };
        Update: {
          id?: string;
          created_at?: string;
          user_id?: string;
          title?: string;
          ingredients?: string;
          instructions?: string;
          cooking_time?: number;
          difficulty?: 'easy' | 'medium' | 'hard';
          category?: string;
          summary?: string | null;
          image_url?: string | null;
          slug?: string | null;
          is_published?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: 'recipes_user_id_fkey';
            columns: ["user_id"];
            referencedRelation: 'users';
            referencedColumns: ["id"];
          }
        ];
      };
      recipe_tags: {
        Row: {
          recipe_id: string;
          tag: string;
          created_at: string;
        };
        Insert: {
          recipe_id: string;
          tag: string;
          created_at?: string;
        };
        Update: {
          recipe_id?: string;
          tag?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'recipe_tags_recipe_id_fkey';
            columns: ["recipe_id"];
            referencedRelation: 'recipes';
            referencedColumns: ["id"];
          }
        ];
      };
      recipe_favorites: {
        Row: {
          user_id: string;
          recipe_id: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          recipe_id: string;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          recipe_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'recipe_favorites_user_id_fkey';
            columns: ["user_id"];
            referencedRelation: 'users';
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: 'recipe_favorites_recipe_id_fkey';
            columns: ["recipe_id"];
            referencedRelation: 'recipes';
            referencedColumns: ["id"];
          }
        ];
      };
      recipe_comments: {
        Row: {
          id: string;
          recipe_id: string;
          user_id: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          recipe_id: string;
          user_id: string;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          recipe_id?: string;
          user_id?: string;
          content?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'recipe_comments_recipe_id_fkey';
            columns: ["recipe_id"];
            referencedRelation: 'recipes';
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: 'recipe_comments_user_id_fkey';
            columns: ["user_id"];
            referencedRelation: 'users';
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      difficulty_level: 'easy' | 'medium' | 'hard';
    };
  };
};

