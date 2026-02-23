-- Migration: Create loan_requests table and RPC functions for inter-user loan requests
-- Uses secret_code discovery mechanism from profiles table

-- Create loan_requests table
CREATE TABLE IF NOT EXISTS public.loan_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  message text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_loan_requests_requester_id ON public.loan_requests(requester_id);
CREATE INDEX IF NOT EXISTS idx_loan_requests_owner_id ON public.loan_requests(owner_id);
CREATE INDEX IF NOT EXISTS idx_loan_requests_book_id ON public.loan_requests(book_id);
CREATE INDEX IF NOT EXISTS idx_loan_requests_status ON public.loan_requests(status);

-- Partial unique index: prevent duplicate pending requests for the same book by the same user
CREATE UNIQUE INDEX IF NOT EXISTS idx_loan_requests_unique_pending
  ON public.loan_requests(requester_id, book_id)
  WHERE status = 'pending';

-- Enable RLS
ALTER TABLE public.loan_requests ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Requester can view their own sent requests
CREATE POLICY "Requesters can view own sent requests"
  ON public.loan_requests FOR SELECT
  TO authenticated
  USING (auth.uid() = requester_id);

-- Owner can view requests received for their books
CREATE POLICY "Owners can view received requests"
  ON public.loan_requests FOR SELECT
  TO authenticated
  USING (auth.uid() = owner_id);

-- Requester can create requests
CREATE POLICY "Authenticated users can create loan requests"
  ON public.loan_requests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = requester_id);

-- Owner can update request status (accept/reject)
CREATE POLICY "Owners can update request status"
  ON public.loan_requests FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- Requester can delete their own pending requests (cancel)
CREATE POLICY "Requesters can delete own pending requests"
  ON public.loan_requests FOR DELETE
  TO authenticated
  USING (auth.uid() = requester_id AND status = 'pending');

-- Trigger to update updated_at
CREATE TRIGGER update_loan_requests_updated_at
  BEFORE UPDATE ON public.loan_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- RPC: Find books by secret code
-- Returns available books of the user matching the secret code
-- SECURITY DEFINER to bypass RLS on books and profiles
-- =============================================
CREATE OR REPLACE FUNCTION public.find_books_by_secret_code(p_code text)
RETURNS SETOF public.books
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Find the user_id from the secret code
  SELECT p.user_id INTO v_user_id
  FROM public.profiles p
  WHERE p.secret_code = upper(p_code);

  IF v_user_id IS NULL THEN
    RETURN; -- no rows returned
  END IF;

  -- Return available books of that user
  RETURN QUERY
  SELECT b.*
  FROM public.books b
  WHERE b.user_id = v_user_id
    AND b.status = 'available'
  ORDER BY b.title;
END;
$$;

-- =============================================
-- RPC: Find profile by secret code
-- Returns basic profile info for the user matching the secret code
-- SECURITY DEFINER to bypass RLS on profiles
-- =============================================
CREATE OR REPLACE FUNCTION public.find_profile_by_secret_code(p_code text)
RETURNS TABLE(user_id uuid, first_name text, last_name text, avatar_url text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN QUERY
  SELECT p.user_id, p.first_name, p.last_name, p.avatar_url
  FROM public.profiles p
  WHERE p.secret_code = upper(p_code);
END;
$$;

