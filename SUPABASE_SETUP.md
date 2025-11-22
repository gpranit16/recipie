# Supabase Setup Guide

## ✅ Step 1: Get Your Supabase Credentials

1. Go to your Supabase project dashboard: https://supabase.com/dashboard
2. Select your project: **recipie-sharing-platform**
3. Click on **Settings** (gear icon) in the left sidebar
4. Click on **API** under Project Settings
5. You'll see two important values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public** key (a long string starting with `eyJ...`)

## ✅ Step 2: Create Environment Variables File

1. In your project root, create a file named `.env.local`
2. Copy the template from `.env.local.example` and fill in your values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

3. Replace the placeholder values with your actual Supabase credentials

## ✅ Step 3: Verify Setup

The following files have been created:

- ✅ `lib/supabase/client.ts` - Client-side Supabase client
- ✅ `lib/supabase/server.ts` - Server-side Supabase client (for Server Components/Actions)
- ✅ `lib/supabase/helpers.ts` - Helper functions for common operations
- ✅ `lib/database.types.ts` - TypeScript types for your database
- ✅ `supabase/types.ts` - Additional TypeScript interfaces

## 📝 Usage Examples

### Client-Side Usage (React Components)

```typescript
'use client';

import { supabase } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

export function RecipeList() {
  const [recipes, setRecipes] = useState([]);

  useEffect(() => {
    async function fetchRecipes() {
      const { data } = await supabase
        .from('recipes')
        .select('*')
        .order('created_at', { ascending: false });
      
      setRecipes(data || []);
    }
    
    fetchRecipes();
  }, []);

  return <div>{/* Render recipes */}</div>;
}
```

### Server-Side Usage (Server Components)

```typescript
import { createClient } from '@/lib/supabase/server';
import { getRecipes } from '@/lib/supabase/helpers';

export default async function RecipesPage() {
  const recipes = await getRecipes({ limit: 10 });
  
  return <div>{/* Render recipes */}</div>;
}
```

### Using Helper Functions

```typescript
import { 
  getRecipes, 
  getRecipeById, 
  createRecipe,
  getCurrentUserProfile 
} from '@/lib/supabase/helpers';

// Get all recipes
const recipes = await getRecipes({ limit: 20, difficulty: 'easy' });

// Get single recipe
const recipe = await getRecipeById('recipe-id-here');

// Create recipe (requires authentication)
const newRecipe = await createRecipe({
  title: 'My Recipe',
  ingredients: 'Flour, eggs, sugar',
  instructions: 'Mix and bake',
  cooking_time: 30,
  difficulty: 'medium',
  category: 'Dessert',
  user_id: 'user-id-here'
});

// Get current user profile
const profile = await getCurrentUserProfile();
```

## 🔐 Authentication

For authentication, you'll use Supabase Auth directly:

```typescript
import { supabase } from '@/lib/supabase/client';

// Sign up
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password123',
});

// Sign in
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password123',
});

// Sign out
await supabase.auth.signOut();

// Get current user
const { data: { user } } = await supabase.auth.getUser();
```

## 🚀 Next Steps

1. ✅ Create `.env.local` with your Supabase credentials
2. ✅ Test the connection by fetching recipes
3. ✅ Build authentication pages (sign up, sign in)
4. ✅ Create recipe CRUD operations
5. ✅ Build the recipe creation form

## 📚 Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript/introduction)
- [Next.js + Supabase Guide](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)

