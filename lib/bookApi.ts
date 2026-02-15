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
  images: { uri: string; name?: string; type?: string }[]
): Promise<{ data?: SmartImportResult; error?: any }> => {
  try {
    const base = process.env.API_BASE_URL || 'http://192.168.11.116';
    const url = `${base}/book/smart-import`;
    const formData = new FormData();
    formData.append('isbn', isbn);

    images.forEach((img, idx) => {
      // For React Native FormData, each file should be an object with uri, name and type
      formData.append('images', {
        uri: img.uri,
        name: img.name || `photo_${idx}.jpg`,
        type: img.type || 'image/jpeg',
      } as any);
    });

    console.log('formData', formData.get('images'));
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
    console.log('data', data);
    return { data };
  } catch (error) {
    return { error };
  }
};
