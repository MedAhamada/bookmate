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

export const findAvailableBooks = async () => {
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .eq('status', 'available')
    .order('added_date', { ascending: false });
  return { data, error };
}

export type SmartImportResult = {
  found: boolean;
  result?: {
    title: string;
    authors: string;
    description?: string;
    genre?: string;
    price?: string;
    language?: string;
  };
  error?: {
    status: number;
    statusText: string;
    message: string;
  };
};

export const smartImport = async (
  isbn: string,
  files: {
    frontCover?: { uri: string; name?: string; type?: string } | null;
    backCover?: { uri: string; name?: string; type?: string } | null;
  }
): Promise<{ data?: SmartImportResult; error?: any }> => {
  try {
    const base = process.env.API_BASE_URL || 'http://192.168.11.116';
    const url = `${base}/book/smart-import`;
    const formData = new FormData();
    formData.append('isbn', isbn);

    // front cover
    if (files.frontCover) {
      formData.append('front_cover_image', {
        uri: files.frontCover.uri,
        name: files.frontCover.name || 'front_cover.jpg',
        type: files.frontCover.type || 'image/jpeg',
      } as any);
    }

    // back cover
    if (files.backCover) {
      formData.append('back_cover_image', {
        uri: files.backCover.uri,
        name: files.backCover.name || 'back_cover.jpg',
        type: files.backCover.type || 'image/jpeg',
      } as any);
    }

    const res = await fetch(url, {
      method: 'POST',
      body: formData,
      // don't set Content-Type; let fetch/bridge set the multipart boundary
    });

    if (!res.ok) {
      const text = await res.text();
      return { error: new Error(`Import failed: ${res.status} ${text}`) };
    }

    const data = await res.json();
    if (!data.found) {
      return { error: new Error(`Book not found in OCR results: ${data.error?.message || 'Unknown error'}`) };
    }

    return { data };
  } catch (error) {
    return { error };
  }
};
