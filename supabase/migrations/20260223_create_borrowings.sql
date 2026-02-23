-- Migration: Create borrowings table for tracking books borrowed from others
-- This is a separate table from loans (which tracks books lent TO others)

CREATE TABLE IF NOT EXISTS public.borrowings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  book_title text NOT NULL,
  book_author text,
  lender_name text NOT NULL,
  borrow_date timestamptz NOT NULL DEFAULT now(),
  expected_return_date date NOT NULL,
  actual_return_date timestamptz,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'returned')),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_borrowings_user_id ON public.borrowings(user_id);
CREATE INDEX IF NOT EXISTS idx_borrowings_status ON public.borrowings(status);

-- Enable RLS
ALTER TABLE public.borrowings ENABLE ROW LEVEL SECURITY;

-- RLS Policies: standard CRUD for own data only

CREATE POLICY "Users can view own borrowings"
  ON public.borrowings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own borrowings"
  ON public.borrowings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own borrowings"
  ON public.borrowings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own borrowings"
  ON public.borrowings FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Trigger to update updated_at
CREATE TRIGGER update_borrowings_updated_at
  BEFORE UPDATE ON public.borrowings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

