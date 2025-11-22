-- Migration: Recipe enhancements (images, summary, slug, publication state, tags, favorites, comments)
-- Safe to run multiple times (IF NOT EXISTS guards)

-- 1. Extend recipes table
ALTER TABLE public.recipes
  ADD COLUMN IF NOT EXISTS summary TEXT,
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS slug TEXT,
  ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT TRUE;

-- Unique index for slug (only when slug not null)
CREATE UNIQUE INDEX IF NOT EXISTS idx_recipes_slug ON public.recipes(slug) WHERE slug IS NOT NULL;

-- Helpful indexes
CREATE INDEX IF NOT EXISTS idx_recipes_user_id ON public.recipes(user_id);
CREATE INDEX IF NOT EXISTS idx_recipes_created_at ON public.recipes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_recipes_is_published ON public.recipes(is_published);
CREATE INDEX IF NOT EXISTS idx_recipes_category ON public.recipes(category);

-- 2. Tags table (simple key/value, de-duplicated per recipe)
CREATE TABLE IF NOT EXISTS public.recipe_tags (
  recipe_id UUID REFERENCES public.recipes(id) ON DELETE CASCADE,
  tag TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (recipe_id, tag)
);
CREATE INDEX IF NOT EXISTS idx_recipe_tags_tag ON public.recipe_tags(tag);

-- 3. Favorites (user likes)
CREATE TABLE IF NOT EXISTS public.recipe_favorites (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  recipe_id UUID REFERENCES public.recipes(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, recipe_id)
);
CREATE INDEX IF NOT EXISTS idx_recipe_favorites_recipe ON public.recipe_favorites(recipe_id);

-- 4. Comments
CREATE TABLE IF NOT EXISTS public.recipe_comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  recipe_id UUID NOT NULL REFERENCES public.recipes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_recipe_comments_recipe ON public.recipe_comments(recipe_id);
CREATE INDEX IF NOT EXISTS idx_recipe_comments_user ON public.recipe_comments(user_id);

-- 5. Row Level Security adjustments
ALTER TABLE public.recipe_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipe_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipe_comments ENABLE ROW LEVEL SECURITY;
-- Ensure recipes RLS already enabled previously

-- Recipes select: published OR owner
CREATE POLICY IF NOT EXISTS "Recipes are viewable if published or owner" ON public.recipes FOR SELECT
  USING ( is_published OR auth.uid() = user_id );

-- Recipes insert/update/delete stay the same (owner only) - recreate with IF NOT EXISTS guards
CREATE POLICY IF NOT EXISTS "Users can create their own recipes" ON public.recipes FOR INSERT
  WITH CHECK ( auth.uid() = user_id );
CREATE POLICY IF NOT EXISTS "Users can update their own recipes" ON public.recipes FOR UPDATE
  USING ( auth.uid() = user_id ) WITH CHECK ( auth.uid() = user_id );
CREATE POLICY IF NOT EXISTS "Users can delete their own recipes" ON public.recipes FOR DELETE
  USING ( auth.uid() = user_id );

-- Tags policies
CREATE POLICY IF NOT EXISTS "Tags viewable with published recipe or owner" ON public.recipe_tags FOR SELECT
  USING ( EXISTS (SELECT 1 FROM public.recipes r WHERE r.id = recipe_tags.recipe_id AND (r.is_published OR auth.uid() = r.user_id)) );
CREATE POLICY IF NOT EXISTS "Owner can manage tags" ON public.recipe_tags FOR ALL
  USING ( EXISTS (SELECT 1 FROM public.recipes r WHERE r.id = recipe_tags.recipe_id AND auth.uid() = r.user_id) )
  WITH CHECK ( EXISTS (SELECT 1 FROM public.recipes r WHERE r.id = recipe_tags.recipe_id AND auth.uid() = r.user_id) );

-- Favorites policies (user controls their own favorites; can view favorites of published recipes)
CREATE POLICY IF NOT EXISTS "Favorites viewable if recipe published or owner" ON public.recipe_favorites FOR SELECT
  USING ( EXISTS (SELECT 1 FROM public.recipes r WHERE r.id = recipe_favorites.recipe_id AND (r.is_published OR auth.uid() = r.user_id)) );
CREATE POLICY IF NOT EXISTS "User can manage own favorites" ON public.recipe_favorites FOR ALL
  USING ( auth.uid() = user_id ) WITH CHECK ( auth.uid() = user_id );

-- Comments policies (view if recipe published or owner; create/manage own comments)
CREATE POLICY IF NOT EXISTS "Comments viewable if recipe published or owner" ON public.recipe_comments FOR SELECT
  USING ( EXISTS (SELECT 1 FROM public.recipes r WHERE r.id = recipe_comments.recipe_id AND (r.is_published OR auth.uid() = r.user_id)) );
CREATE POLICY IF NOT EXISTS "User can manage own comments" ON public.recipe_comments FOR ALL
  USING ( auth.uid() = user_id ) WITH CHECK ( auth.uid() = user_id );

-- 6. Optional: slug auto-generation trigger (only if not provided)
CREATE OR REPLACE FUNCTION public.generate_recipe_slug() RETURNS TRIGGER AS $$
DECLARE
  base TEXT;
  candidate TEXT;
  counter INT := 1;
BEGIN
  IF NEW.slug IS NOT NULL THEN
    RETURN NEW; -- user provided slug
  END IF;
  base := regexp_replace(lower(NEW.title), '[^a-z0-9]+', '-', 'g');
  base := regexp_replace(base, '-{2,}', '-', 'g');
  base := trim(both '-' from base);
  candidate := base;
  WHILE EXISTS (SELECT 1 FROM public.recipes r WHERE r.slug = candidate) LOOP
    counter := counter + 1;
    candidate := base || '-' || counter;
  END LOOP;
  NEW.slug := candidate;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS recipes_generate_slug ON public.recipes;
CREATE TRIGGER recipes_generate_slug BEFORE INSERT ON public.recipes
  FOR EACH ROW EXECUTE FUNCTION public.generate_recipe_slug();

-- End migration