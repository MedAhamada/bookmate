-- Migration: Rename display_name to first_name and last_name

-- Add new columns
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS first_name text,
ADD COLUMN IF NOT EXISTS last_name text;

-- Migrate existing display_name data to first_name and last_name
UPDATE public.profiles
SET first_name = SPLIT_PART(display_name, ' ', 1),
    last_name = CASE
      WHEN POSITION(' ' IN display_name) > 0 THEN SUBSTRING(display_name, POSITION(' ' IN display_name) + 1)
      ELSE ''
    END
WHERE display_name IS NOT NULL;

-- Drop old display_name column
ALTER TABLE public.profiles
DROP COLUMN IF EXISTS display_name;

