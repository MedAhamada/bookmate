/**
 * ==========================================
 * BORROWINGS API FUNCTIONS
 * ==========================================
 */

import { supabase } from '@/lib/supabase';
import { Borrowing } from '@/types/database';

/**
 * Fetch all borrowings for the current user
 */
export const findBorrowings = async () => {
  const { data, error } = await supabase
    .from('borrowings')
    .select('*')
    .order('borrow_date', { ascending: false });

  return { data: data as Borrowing[] | null, error };
};

/**
 * Create a new borrowing
 */
export const createBorrowing = async (borrowingData: Partial<Borrowing>) => {
  const { data, error } = await supabase
    .from('borrowings')
    .insert({ ...borrowingData })
    .select()
    .maybeSingle();

  return { data: data as Borrowing | null, error };
};

/**
 * Mark a borrowing as returned
 */
export const returnBorrowing = async (borrowingId: string) => {
  const { data, error } = await supabase
    .from('borrowings')
    .update({
      status: 'returned',
      actual_return_date: new Date().toISOString(),
    })
    .eq('id', borrowingId)
    .select()
    .maybeSingle();

  return { data: data as Borrowing | null, error };
};

/**
 * Delete a borrowing
 */
export const deleteBorrowing = async (borrowingId: string) => {
  const { data, error } = await supabase
    .from('borrowings')
    .delete()
    .eq('id', borrowingId);

  return { data, error };
};

