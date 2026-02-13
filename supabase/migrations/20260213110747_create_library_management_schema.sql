/*
  # Library Management System Schema

  ## Overview
  This migration creates the complete database schema for a personal library management application
  with loan tracking capabilities.

  ## New Tables

  ### 1. `books`
  Stores information about books in the user's personal library.
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid, foreign key) - Owner of the book
  - `title` (text) - Book title
  - `authors` (text) - Book authors (comma-separated or JSON)
  - `isbn` (text, optional) - International Standard Book Number
  - `genre` (text, optional) - Book genre/category
  - `cover_image_url` (text, optional) - URL to book cover image
  - `description` (text, optional) - Book description
  - `status` (text) - Current status: 'available' or 'borrowed'
  - `added_date` (timestamptz) - When the book was added to library
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record update timestamp

  ### 2. `borrowers`
  Stores information about people who can borrow books.
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid, foreign key) - Library owner
  - `name` (text) - Borrower's full name
  - `email` (text, optional) - Contact email
  - `phone` (text, optional) - Contact phone number
  - `created_at` (timestamptz) - Record creation timestamp

  ### 3. `loans`
  Tracks book loans and returns.
  - `id` (uuid, primary key) - Unique identifier
  - `book_id` (uuid, foreign key) - Reference to books table
  - `borrower_id` (uuid, foreign key) - Reference to borrowers table
  - `user_id` (uuid, foreign key) - Library owner
  - `loan_date` (timestamptz) - When the book was loaned
  - `expected_return_date` (date) - Expected return date
  - `actual_return_date` (timestamptz, nullable) - Actual return date
  - `status` (text) - Loan status: 'active', 'returned', 'overdue'
  - `notes` (text, optional) - Additional notes
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record update timestamp

  ## Security

  All tables have Row Level Security (RLS) enabled with policies ensuring:
  - Users can only access their own data
  - Authenticated users required for all operations
  - Ownership checks on all operations

  ## Important Notes

  1. **Data Safety**: All policies are restrictive by default
  2. **Authentication**: All operations require authenticated users
  3. **Ownership**: Users can only manage their own books, borrowers, and loans
*/

-- Create books table
CREATE TABLE IF NOT EXISTS books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  authors text NOT NULL,
  isbn text,
  genre text,
  cover_image_url text,
  description text,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'borrowed')),
  added_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create index on user_id for faster queries
CREATE INDEX IF NOT EXISTS idx_books_user_id ON books(user_id);
CREATE INDEX IF NOT EXISTS idx_books_status ON books(status);
CREATE INDEX IF NOT EXISTS idx_books_isbn ON books(isbn);

-- Enable RLS on books
ALTER TABLE books ENABLE ROW LEVEL SECURITY;

-- Books policies
CREATE POLICY "Users can view own books"
  ON books FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own books"
  ON books FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own books"
  ON books FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own books"
  ON books FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create borrowers table
CREATE TABLE IF NOT EXISTS borrowers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text,
  phone text,
  created_at timestamptz DEFAULT now()
);

-- Create index on user_id
CREATE INDEX IF NOT EXISTS idx_borrowers_user_id ON borrowers(user_id);

-- Enable RLS on borrowers
ALTER TABLE borrowers ENABLE ROW LEVEL SECURITY;

-- Borrowers policies
CREATE POLICY "Users can view own borrowers"
  ON borrowers FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own borrowers"
  ON borrowers FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own borrowers"
  ON borrowers FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own borrowers"
  ON borrowers FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create loans table
CREATE TABLE IF NOT EXISTS loans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  borrower_id uuid NOT NULL REFERENCES borrowers(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  loan_date timestamptz NOT NULL DEFAULT now(),
  expected_return_date date NOT NULL,
  actual_return_date timestamptz,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'returned', 'overdue')),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_loans_user_id ON loans(user_id);
CREATE INDEX IF NOT EXISTS idx_loans_book_id ON loans(book_id);
CREATE INDEX IF NOT EXISTS idx_loans_borrower_id ON loans(borrower_id);
CREATE INDEX IF NOT EXISTS idx_loans_status ON loans(status);

-- Enable RLS on loans
ALTER TABLE loans ENABLE ROW LEVEL SECURITY;

-- Loans policies
CREATE POLICY "Users can view own loans"
  ON loans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own loans"
  ON loans FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own loans"
  ON loans FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own loans"
  ON loans FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_books_updated_at
  BEFORE UPDATE ON books
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_loans_updated_at
  BEFORE UPDATE ON loans
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();