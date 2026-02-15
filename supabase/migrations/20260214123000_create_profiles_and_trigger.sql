-- Migration: create profiles table and trigger to generate secret code

-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  secret_code text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Index on secret_code
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_secret_code ON public.profiles(secret_code);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own profile"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Do NOT create a policy allowing UPDATE of secret_code to prevent modification
-- If in future other fields are added, create a policy that allows updating specific fields only.

-- Function to generate a 5-char alphanumeric code (A-Z,0-9)
-- NOTE: removed any SELECT on public.profiles to avoid permission issues under RLS.
CREATE OR REPLACE FUNCTION public.generate_secret_code()
RETURNS text AS $$
DECLARE
  chars text := '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  res text := '';
  i int;
BEGIN
  res := '';
  FOR i IN 1..5 LOOP
    -- Cast the generated index to integer before passing to substr
    res := res || substr(chars, (floor(random() * length(chars)::double precision) + 1)::int, 1);
  END LOOP;
  RETURN res;
END;
$$ LANGUAGE plpgsql VOLATILE;

-- Trigger function to create profile after a new auth user is created
-- Use SECURITY DEFINER so the trigger can insert into public.profiles despite RLS
CREATE OR REPLACE FUNCTION public.create_profile_on_user_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    code text;
BEGIN
  -- Generate and insert a unique secret code; if INSERT fails due to a unique
  -- violation (rare collision), catch it and retry.
  LOOP
code := public.generate_secret_code();
BEGIN
INSERT INTO public.profiles(user_id, secret_code) VALUES (NEW.id, code);
EXIT; -- success
EXCEPTION WHEN unique_violation THEN
      -- collision occurred; loop and try a new code
      NULL;
END;
END LOOP;
RETURN NEW;
END;
$$

-- IMPORTANT: after deploying this, ensure the function owner is a privileged role (e.g. postgres)
-- so that SECURITY DEFINER grants the needed rights. Example (run manually in SQL editor as admin):
-- ALTER FUNCTION public.create_profile_on_user_insert() OWNER TO postgres;

-- Create trigger on auth.users
CREATE TRIGGER create_profile_after_user_insert
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.create_profile_on_user_insert();
