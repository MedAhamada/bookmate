-- Migration: add language, condition, copies to books
-- Adds columns to support language, physical condition and number of copies (Option A)

ALTER TABLE IF EXISTS books
  ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'fr' CHECK (language IN ('fr','en','ar')),
  ADD COLUMN IF NOT EXISTS condition text NOT NULL DEFAULT 'good' CHECK (condition IN ('new','very_good','good','poor')),
  ADD COLUMN IF NOT EXISTS copies integer NOT NULL DEFAULT 1 CHECK (copies >= 1);

-- Add indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_books_language ON books(language);
CREATE INDEX IF NOT EXISTS idx_books_condition ON books(condition);

