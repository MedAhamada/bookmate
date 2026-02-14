/**
 * ==========================================
 * BORROWERS API FUNCTIONS
 * ==========================================
 */

import { supabase } from '@/lib/supabase';
import { Borrower } from '@/types/database';

export const findBorrowers = async () => {
  const { data, error } = await supabase
    .from('borrowers')
    .select('*')
    .order('name', { ascending: true });
  return { data, error };
};

export const createBorrower = async (borrowerData: Partial<Borrower>) => {
  const { data, error } = await supabase
    .from('borrowers')
    .insert({ ...borrowerData })
    .maybeSingle();
  return { data, error };
};
