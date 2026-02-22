/**
 * ==========================================
 * BOOKS API FUNCTIONS
 * ==========================================
 */
import { supabase } from '@/lib/supabase';
import { Book, BookLanguage } from '@/types/database';

/**
 * Normalized book info returned by ISBN lookup
 */
export interface BookInfo {
  title: string;
  authors: string;
  description?: string;
  cover?: string;
  genre?: string;
  language?: BookLanguage;
  publisher?: string;
  publishedDate?: string;
  pageCount?: number;
  source: 'google' | 'openlibrary';
}

/**
 * Fetch book information from Google Books API
 */
export const fetchBookFromGoogleBooks = async (isbn: string): Promise<BookInfo | null> => {
  try {
    const response = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`
    );
    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      return null;
    }

    const selfLink = data.items[0].selfLink;
    if (selfLink) {
      // Fetch the full volume info to get all details (some fields are only in the full volume response)
      const volumeResponse = await fetch(selfLink);
      const volumeData = await volumeResponse.json();
      if (volumeData.volumeInfo) {
        const volumeInfo = volumeData.volumeInfo;
        const dataVolumeInfo = data.items[0].volumeInfo;
        data.items[0].volumeInfo = {...dataVolumeInfo, ...volumeInfo};
      }
    }


    const volumeInfo = data.items[0].volumeInfo;


    // Map Google Books language code to our BookLanguage type
    const mapLanguage = (langCode?: string): BookLanguage | undefined => {
      if (!langCode) return undefined;
      const code = langCode.toLowerCase();
      if (code === 'fr') return 'fr';
      if (code === 'en') return 'en';
      if (code === 'ar') return 'ar';
      return undefined;
    };

    return {
      title: volumeInfo.subtitle ? `${volumeInfo.title}: ${volumeInfo.subtitle}` : volumeInfo.title || '',
      authors: volumeInfo.authors?.join(', ') || '',
      description: volumeInfo.description,
      cover: volumeInfo.imageLinks?.thumbnail?.replace('http://', 'https://')
        || volumeInfo.imageLinks?.smallThumbnail?.replace('http://', 'https://'),
      genre: volumeInfo.categories?.join(', '),
      language: mapLanguage(volumeInfo.language),
      publisher: volumeInfo.publisher,
      publishedDate: volumeInfo.publishedDate,
      pageCount: volumeInfo.pageCount,
      source: 'google',
    };
  } catch (error) {
    console.error('Error fetching from Google Books:', error);
    return null;
  }
};

/**
 * Fetch book information from Open Library API
 */
export const fetchBookFromOpenLibrary = async (isbn: string): Promise<BookInfo | null> => {
  try {
    const response = await fetch(
      `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`
    );
    const data = await response.json();
    const bookKey = `ISBN:${isbn}`;

    if (!data[bookKey]) {
      return null;
    }

    const book = data[bookKey];

    return {
      title: book.title || '',
      authors: book.authors?.map((a: any) => a.name).join(', ') || '',
      description: book.notes || book.excerpts?.[0]?.text,
      cover: book.cover?.large || book.cover?.medium || book.cover?.small,
      genre: book.subjects?.slice(0, 3).map((s: any) => s.name).join(', '),
      publisher: book.publishers?.[0]?.name,
      publishedDate: book.publish_date,
      pageCount: book.number_of_pages,
      source: 'openlibrary',
    };
  } catch (error) {
    console.error('Error fetching from Open Library:', error);
    return null;
  }
};

/**
 * Fetch book by ISBN - tries Google Books first, then Open Library as fallback
 */
export const fetchBookByISBN = async (isbn: string): Promise<BookInfo | null> => {
  const openLibraryResult = await fetchBookFromOpenLibrary(isbn);

  const googleResult = await fetchBookFromGoogleBooks(isbn);

  if (!googleResult) {
    return openLibraryResult;
  }
  if (!openLibraryResult) {
    return googleResult;
  }

  const result: BookInfo = {
    title: openLibraryResult.title || googleResult.title,
    authors: openLibraryResult.authors || googleResult.authors,
    description: openLibraryResult.description || googleResult.description,
    cover: googleResult.cover || openLibraryResult.cover, // prefer Google cover if available
    genre: openLibraryResult.genre || googleResult.genre,
    publisher: openLibraryResult.publisher || googleResult.publisher,
    publishedDate: openLibraryResult.publishedDate || googleResult.publishedDate,
    pageCount: openLibraryResult.pageCount || googleResult.pageCount,
    source: 'google', // we can choose which source to prioritize for the "source" field
  }

  return result;
};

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
    front_cover_image?: string;
    back_cover_image?: string;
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

export const deleteBook = async (bookId: string) => {
  const { data, error } = await supabase.from('books').delete().eq('id', bookId);
  return { data, error };
};
