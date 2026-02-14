/**
 * ==========================================
 * BOOKS API FUNCTIONS
 * ==========================================
 */
import { supabase } from '@/lib/supabase';
import { Book } from '@/types/database';


export const findBooks = async () => {
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .order('added_date', { ascending: false });
  return { data, error };
};

export const findBook = async (bookId: string) => {
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .eq('id', bookId)
    .maybeSingle();
  return { data, error };
};

export const createBook = async (bookData: Partial<Book>) => {
  const { data, error } = await supabase
    .from('books')
    .insert({ ...bookData })
    .maybeSingle();
  return { data, error };
};

export const updateBook = async (bookId: string, bookData: Partial<Book>) => {
  const { data, error } = await supabase
    .from('books')
    .update({ ...bookData })
    .eq('id', bookId)
    .maybeSingle();
  return { data, error };
};

export const deleteBook = async (bookId: string) => {
  const { data, error } = await supabase
    .from('books')
    .delete()
    .eq('id', bookId);
  return { data, error };
};

export const findAvailableBooks = async () => {
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .eq('status', 'available')
    .order('title', { ascending: true });
  return { data, error };
};
