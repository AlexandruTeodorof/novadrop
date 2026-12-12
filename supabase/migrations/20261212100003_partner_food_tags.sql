ALTER TABLE public.partners
  ADD COLUMN IF NOT EXISTS food_tags text[] NOT NULL DEFAULT '{}';
