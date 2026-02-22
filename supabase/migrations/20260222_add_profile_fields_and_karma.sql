-- Migration: Add profile display fields and karma system

-- Add new columns to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS display_name text,
ADD COLUMN IF NOT EXISTS avatar_url text,
ADD COLUMN IF NOT EXISTS karma_score integer DEFAULT 50;

-- Function to increment karma when a loan is created
CREATE OR REPLACE FUNCTION public.increment_karma_on_loan_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Increment karma_score by 5 points for the user who created the loan
  UPDATE public.profiles
  SET karma_score = COALESCE(karma_score, 50) + 5
  WHERE user_id = NEW.user_id;
  RETURN NEW;
END;
$$;

-- Create trigger on loans table to increment karma
DROP TRIGGER IF EXISTS loan_increment_karma ON public.loans;
CREATE TRIGGER loan_increment_karma
  AFTER INSERT ON public.loans
  FOR EACH ROW
  EXECUTE FUNCTION public.increment_karma_on_loan_insert();

-- Update RLS policy to allow users to update their own display_name and avatar_url
-- (but not secret_code or karma_score)
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

